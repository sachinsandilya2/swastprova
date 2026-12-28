import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import { auth, db } from "../firebase";

const LiveSupportCall = () => {
  const [currentUser, setCurrentUser] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [callingSession, setCallingSession] = useState(null);
  const [reportSuccess, setReportSuccess] = useState(false);
  const [callError, setCallError] = useState("");

  // Chat History Modal State
  const [historyAppt, setHistoryAppt] = useState(null);
  const [historyMessages, setHistoryMessages] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  const callUnsubRef = useRef(null);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        navigate("/login");
        return;
      }
      setCurrentUser(user);
      await fetchUserAppointments(user);
    });

    return () => {
      unsub();
      if (callUnsubRef.current) callUnsubRef.current();
    };
  }, [navigate]);

  const fetchUserAppointments = async (user) => {
    setLoading(true);
    try {
      const custQuery = query(
        collection(db, "appointments"),
        where("customerId", "==", user.uid)
      );
      const provQuery = query(
        collection(db, "appointments"),
        where("providerEmail", "==", (user.email || "").toLowerCase())
      );

      const [custSnap, provSnap] = await Promise.all([
        getDocs(custQuery),
        getDocs(provQuery),
      ]);

      const merged = new Map();
      custSnap.forEach((d) =>
        merged.set(d.id, { id: d.id, userRoleInCall: "customer", ...d.data() })
      );
      provSnap.forEach((d) =>
        merged.set(d.id, { id: d.id, userRoleInCall: "provider", ...d.data() })
      );

      setAppointments(Array.from(merged.values()));
    } catch (err) {
      console.error("Failed to load appointments:", err);
    } finally {
      setLoading(false);
    }
  };

  // Redirect directly to /call-room with Video/Audio + Live Firestore Chat
  const goToCallRoom = (appt) => {
    if (!appt?.id) return;
    const safeRoomId = appt.roomId || `room_${appt.id}`;
    setCallingSession(null);
    const mode = appt.callMode || "video";
    navigate(
      `/call-room?roomId=${encodeURIComponent(safeRoomId)}&mode=${encodeURIComponent(
        mode
      )}&apptId=${encodeURIComponent(appt.id)}`
    );
  };

  // If provider clicks Accept on CallBell and lands on /my-sessions?roomId=...
  useEffect(() => {
    const urlRoomId = searchParams.get("roomId");
    if (!urlRoomId || appointments.length === 0) return;

    const matched = appointments.find(
      (a) => (a.roomId || `room_${a.id}`) === urlRoomId
    );
    if (matched) {
      goToCallRoom(matched);
    }
  }, [searchParams, appointments]);

  // Handle Join / Call button click
  const handleJoinSession = async (appt) => {
    if (!currentUser || !appt?.id) return;

    // Provider enters CallRoom immediately
    if (appt.userRoleInCall === "provider") {
      goToCallRoom(appt);
      return;
    }

    // Patient rings provider's CallBell first
    try {
      setCallError("");
      setReportSuccess(false);
      setCallingSession(appt);

      const apptRef = doc(db, "appointments", appt.id);
      await updateDoc(apptRef, {
        callStatus: "ringing",
        callerName: appt.customerName || currentUser.displayName || "Patient",
      });

      if (callUnsubRef.current) callUnsubRef.current();

      callUnsubRef.current = onSnapshot(apptRef, (snap) => {
        if (!snap.exists()) return;
        const data = snap.data();

        if (data.callStatus === "accepted") {
          if (callUnsubRef.current) callUnsubRef.current();
          goToCallRoom(appt);
        } else if (data.callStatus === "declined") {
          if (callUnsubRef.current) callUnsubRef.current();
          setCallingSession(null);
          setCallError(
            `${appt.providerName} is busy right now. Please try again shortly.`
          );
        }
      });
    } catch (err) {
      console.error("Failed to ring provider:", err);
      setCallingSession(null);
      setCallError("Could not ring the specialist. Please try again.");
    }
  };

  const handleCancelCalling = async () => {
    if (callUnsubRef.current) {
      callUnsubRef.current();
      callUnsubRef.current = null;
    }
    if (callingSession?.id) {
      try {
        await updateDoc(doc(db, "appointments", callingSession.id), {
          callStatus: "idle",
        });
      } catch (err) {
        console.error("Cancel call error:", err);
      }
    }
    setCallingSession(null);
  };

  // Open Chat History Modal from Firestore
  const openChatHistory = async (appt) => {
    if (!appt?.id) return;
    const safeRoomId = appt.roomId || `room_${appt.id}`;
    setHistoryAppt(appt);
    setHistoryMessages([]);
    setHistoryLoading(true);
    try {
      const q = query(
        collection(db, "callRooms", safeRoomId, "messages"),
        orderBy("createdAt", "asc")
      );
      const snap = await getDocs(q);
      setHistoryMessages(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    } catch (err) {
      console.error("Failed to load chat history:", err);
    } finally {
      setHistoryLoading(false);
    }
  };

  const handleReportMismatch = async (appt) => {
    if (!currentUser || !appt) return;
    try {
      await addDoc(collection(db, "safetyReports"), {
        appointmentId: appt.id,
        roomId: appt.roomId || `room_${appt.id}`,
        reportedBy: currentUser.uid,
        reason: "Gender mismatch or inappropriate conduct during booked call",
        createdAt: serverTimestamp(),
      });
      await updateDoc(doc(db, "appointments", appt.id), {
        status: "flagged",
        callStatus: "idle",
      });
      setReportSuccess(true);
      fetchUserAppointments(currentUser);
    } catch (err) {
      console.error("Report error:", err);
    }
  };

  // Remove session from Firestore and UI
  const handleRemoveSession = async (appt) => {
    if (!appt?.id) return;
    const confirmed = window.confirm(
      "Kya aap is session ko apni list se remove karna chahte hain?"
    );
    if (!confirmed) return;

    try {
      await deleteDoc(doc(db, "appointments", appt.id));
      setAppointments((prev) => prev.filter((item) => item.id !== appt.id));
    } catch (err) {
      console.error("Failed to remove session:", err);
      setCallError("Session remove nahi ho saka. Dubara koshish karein.");
    }
  };

  return (
    <div className="sp-sess-page">
      <div className="sp-sess-container">
        <div className="sp-sess-header">
          <span className="sp-sess-badge">Appointment-Verified Access</span>
          <h1>My Booked Support Sessions</h1>
          <p>
            Join your live Video/Voice Call Room or review your saved chat history
            anytime.
          </p>
        </div>

        {callError && <div className="sp-sess-error">{callError}</div>}

        {reportSuccess && (
          <div className="sp-sess-alert">
            Safety report submitted and session flagged.
          </div>
        )}

        {callingSession ? (
          <div className="sp-sess-calling">
            <div className="sp-ring-pulse">📞</div>
            <h3>Calling {callingSession.providerName}...</h3>
            <p>
              Waiting for the specialist to answer your{" "}
              {callingSession.callMode === "video" ? "video" : "voice"} call.
            </p>
            <div className="sp-calling-actions">
              <button
                type="button"
                className="sp-sess-joinbtn"
                onClick={() => goToCallRoom(callingSession)}
              >
                Open Call Room Directly
              </button>
              <button
                type="button"
                className="sp-sess-cancelbtn"
                onClick={handleCancelCalling}
              >
                Cancel Call
              </button>
            </div>
          </div>
        ) : loading ? (
          <div className="sp-sess-empty">Loading your appointments...</div>
        ) : appointments.length === 0 ? (
          <div className="sp-sess-empty">
            <h3>No Booked Appointments Yet</h3>
            <p>
              Book an appointment with a mentor or psychologist first to unlock
              your call room and chat history.
            </p>
            <Link to="/mentors" className="sp-sess-bookbtn">
              Browse Mentors &amp; Book Session
            </Link>
          </div>
        ) : (
          <div className="sp-sess-list">
            {appointments.map((appt) => (
              <div key={appt.id} className="sp-sess-card">
                <div className="sp-sess-info">
                  <div className="sp-sess-tags">
                    <span className="tag-green">
                      {appt.callMode === "video" ? "Video Call" : "Voice Call"}
                    </span>
                    <span className="tag-neutral">
                      {appt.customerGender?.toUpperCase() || "VERIFIED"} Matched
                    </span>
                    <span className="tag-status">{appt.status}</span>
                  </div>
                  <h3>
                    {appt.userRoleInCall === "provider"
                      ? `Client: ${appt.customerName}`
                      : `${appt.providerName} (${appt.providerRole})`}
                  </h3>
                  <p>
                    <strong>Date:</strong> {appt.date} &nbsp;|&nbsp;{" "}
                    <strong>Time:</strong> {appt.time}
                  </p>
                </div>

                <div className="sp-sess-actions">
                  <button
                    type="button"
                    className="sp-sess-historybtn"
                    onClick={() => openChatHistory(appt)}
                  >
                    Chat History
                  </button>

                  {appt.status === "confirmed" ? (
                    <button
                      type="button"
                      className="sp-sess-joinbtn"
                      onClick={() => handleJoinSession(appt)}
                    >
                      {appt.userRoleInCall === "provider"
                        ? `Join ${appt.callMode === "video" ? "Video" : "Voice"} Call`
                        : `Call ${appt.callMode === "video" ? "(Video)" : "(Voice)"}`}
                    </button>
                  ) : (
                    <span className="sp-sess-locked">Session Closed</span>
                  )}

                  <button
                    type="button"
                    className="sp-sess-report-sm"
                    onClick={() => handleReportMismatch(appt)}
                  >
                    Report
                  </button>

                  <button
                    type="button"
                    className="sp-sess-removebtn"
                    onClick={() => handleRemoveSession(appt)}
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* CHAT HISTORY MODAL */}
      {historyAppt && (
        <div className="sp-hist-backdrop" onClick={() => setHistoryAppt(null)}>
          <div className="sp-hist-modal" onClick={(e) => e.stopPropagation()}>
            <div className="sp-hist-header">
              <div>
                <h3>
                  Chat History —{" "}
                  {historyAppt.userRoleInCall === "provider"
                    ? historyAppt.customerName
                    : historyAppt.providerName}
                </h3>
                <small>
                  {historyAppt.date} • {historyAppt.time}
                </small>
              </div>
              <button
                type="button"
                className="sp-hist-close"
                onClick={() => setHistoryAppt(null)}
              >
                ✕
              </button>
            </div>

            <div className="sp-hist-body">
              {historyLoading ? (
                <p className="sp-hist-empty">Loading chat messages...</p>
              ) : historyMessages.length === 0 ? (
                <p className="sp-hist-empty">
                  Is session me abhi tak koi chat message nahi hai.
                </p>
              ) : (
                historyMessages.map((m) => (
                  <div
                    key={m.id}
                    className={`sp-hist-msg ${
                      m.senderId === currentUser?.uid ? "mine" : ""
                    }`}
                  >
                    <small>{m.senderName || "Member"}</small>
                    <div>{m.text}</div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      <style>{`
        .sp-sess-page {
          min-height: calc(100vh - 70px);
          background: #faf9f6;
          padding: 36px 18px 60px;
          color: #1c2523;
        }
        .sp-sess-container {
          max-width: 880px;
          margin: 0 auto;
        }
        .sp-sess-header {
          text-align: center;
          margin-bottom: 28px;
        }
        .sp-sess-badge {
          display: inline-block;
          padding: 5px 14px;
          border-radius: 999px;
          background: #e6efe9;
          color: #183f39;
          font-size: 0.8rem;
          font-weight: 700;
          margin-bottom: 10px;
        }
        .sp-sess-header h1 {
          font-family: Georgia, serif;
          font-size: 1.95rem;
          color: #183f39;
          margin: 0 0 8px;
        }
        .sp-sess-header p {
          color: #4e5d59;
          font-size: 0.95rem;
        }
        .sp-sess-empty,
        .sp-sess-calling {
          background: #ffffff;
          border: 1px solid #e3e0d8;
          border-radius: 14px;
          padding: 40px 24px;
          text-align: center;
        }
        .sp-ring-pulse {
          font-size: 2.8rem;
          margin-bottom: 12px;
        }
        .sp-calling-actions {
          display: flex;
          justify-content: center;
          gap: 12px;
          flex-wrap: wrap;
          margin-top: 16px;
        }
        .sp-sess-cancelbtn {
          padding: 11px 22px;
          border: none;
          border-radius: 8px;
          background: #dc2626;
          color: #ffffff;
          font-weight: 700;
          cursor: pointer;
        }
        .sp-sess-bookbtn {
          display: inline-block;
          padding: 12px 24px;
          border-radius: 8px;
          background: #183f39;
          color: #ffffff;
          text-decoration: none;
          font-weight: 700;
        }
        .sp-sess-list {
          display: flex;
          flex-direction: column;
          gap: 14px;
        }
        .sp-sess-card {
          background: #ffffff;
          border: 1px solid #e3e0d8;
          border-radius: 14px;
          padding: 20px 22px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          flex-wrap: wrap;
        }
        .sp-sess-tags {
          display: flex;
          gap: 8px;
          margin-bottom: 8px;
          flex-wrap: wrap;
        }
        .sp-sess-tags span {
          font-size: 0.74rem;
          font-weight: 700;
          padding: 3px 10px;
          border-radius: 999px;
        }
        .tag-green { background: #e6efe9; color: #183f39; }
        .tag-neutral { background: #f1f5f9; color: #334155; }
        .tag-status { background: #dcfce7; color: #166534; text-transform: uppercase; }
        .sp-sess-info h3 { margin: 0 0 6px; font-size: 1.08rem; color: #183f39; }
        .sp-sess-info p { margin: 0; font-size: 0.9rem; color: #4e5d59; }
        .sp-sess-actions {
          display: flex;
          align-items: center;
          gap: 8px;
          flex-wrap: wrap;
        }
        .sp-sess-joinbtn {
          padding: 10px 18px;
          border: none;
          border-radius: 8px;
          background: #183f39;
          color: #ffffff;
          font-weight: 700;
          cursor: pointer;
        }
        .sp-sess-historybtn {
          padding: 10px 14px;
          border: 1px solid #cbd5cf;
          border-radius: 8px;
          background: #ffffff;
          color: #183f39;
          font-weight: 700;
          cursor: pointer;
        }
        .sp-sess-report-sm {
          padding: 10px 12px;
          border: 1px solid #fecaca;
          border-radius: 8px;
          background: #fef2f2;
          color: #b91c1c;
          font-weight: 600;
          cursor: pointer;
        }
        .sp-sess-removebtn {
          padding: 10px 12px;
          border: 1px solid #d1d5db;
          border-radius: 8px;
          background: #f9fafb;
          color: #4b5563;
          font-weight: 600;
          cursor: pointer;
        }
        .sp-sess-removebtn:hover {
          background: #fee2e2;
          border-color: #fca5a5;
          color: #b91c1c;
        }
        .sp-sess-locked {
          font-size: 0.85rem;
          font-weight: 700;
          color: #b91c1c;
        }
        .sp-sess-alert {
          padding: 12px 16px;
          border-radius: 8px;
          background: #dcfce7;
          color: #166534;
          margin-bottom: 16px;
          font-weight: 600;
        }
        .sp-sess-error {
          padding: 12px 16px;
          border-radius: 8px;
          background: #fef2f2;
          border: 1px solid #fecaca;
          color: #b91c1c;
          margin-bottom: 16px;
          font-weight: 600;
        }
        .sp-hist-backdrop {
          position: fixed;
          inset: 0;
          background: rgba(0, 0, 0, 0.45);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 16px;
          z-index: 2000;
        }
        .sp-hist-modal {
          width: 100%;
          max-width: 520px;
          max-height: 80vh;
          background: #faf9f6;
          border-radius: 14px;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          box-shadow: 0 20px 50px rgba(0, 0, 0, 0.2);
        }
        .sp-hist-header {
          background: #183f39;
          color: #ffffff;
          padding: 14px 18px;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }
        .sp-hist-header h3 { margin: 0; font-size: 1rem; }
        .sp-hist-header small { opacity: 0.85; font-size: 0.78rem; }
        .sp-hist-close {
          background: transparent;
          border: none;
          color: #ffffff;
          font-size: 1.2rem;
          cursor: pointer;
        }
        .sp-hist-body {
          padding: 16px;
          overflow-y: auto;
          display: flex;
          flex-direction: column;
          gap: 10px;
          min-height: 220px;
        }
        .sp-hist-empty {
          text-align: center;
          color: #5c6e69;
          margin: auto 0;
        }
        .sp-hist-msg {
          max-width: 82%;
          background: #e6efe9;
          color: #1c2523;
          padding: 8px 12px;
          border-radius: 10px;
          align-self: flex-start;
        }
        .sp-hist-msg.mine {
          background: #183f39;
          color: #ffffff;
          align-self: flex-end;
        }
        .sp-hist-msg small {
          display: block;
          font-size: 0.7rem;
          opacity: 0.8;
          margin-bottom: 2px;
        }
      `}</style>
    </div>
  );
};

export default LiveSupportCall;

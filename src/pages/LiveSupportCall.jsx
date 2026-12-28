import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import {
  addDoc,
  collection,
  doc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import { ZegoUIKitPrebuilt } from "@zegocloud/zego-uikit-prebuilt";
import { auth, db } from "../firebase";

// Loaded securely from your .env file
const ZEGO_APP_ID = Number(import.meta.env.VITE_ZEGO_APP_ID);
const ZEGO_SERVER_SECRET = import.meta.env.VITE_ZEGO_SERVER_SECRET || "";

const LiveSupportCall = () => {
  const [currentUser, setCurrentUser] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeSession, setActiveSession] = useState(null);
  const [callingSession, setCallingSession] = useState(null); // ringing state for patient
  const [reportSuccess, setReportSuccess] = useState(false);
  const [callError, setCallError] = useState("");

  const callContainerRef = useRef(null);
  const zpInstanceRef = useRef(null);
  const callUnsubRef = useRef(null);
  const activeSessionRef = useRef(null);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  useEffect(() => {
    activeSessionRef.current = activeSession;
  }, [activeSession]);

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
      if (callUnsubRef.current) {
        callUnsubRef.current();
      }
      if (zpInstanceRef.current) {
        zpInstanceRef.current.destroy();
      }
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

  // Start ZegoCloud room directly
  const startZegoCall = (appt) => {
    if (!currentUser || !appt?.roomId) return;

    if (!ZEGO_APP_ID || !ZEGO_SERVER_SECRET) {
      setCallError(
        "ZegoCloud keys missing in .env file. Please add VITE_ZEGO_APP_ID and VITE_ZEGO_SERVER_SECRET and restart the server."
      );
      return;
    }

    setCallError("");
    setCallingSession(null);
    setReportSuccess(false);
    setActiveSession(appt);

    const displayName =
      appt.userRoleInCall === "provider"
        ? appt.providerName
        : appt.customerName || "Swastprova Member";

    setTimeout(() => {
      if (!callContainerRef.current) return;

      const kitToken = ZegoUIKitPrebuilt.generateKitTokenForTest(
        ZEGO_APP_ID,
        ZEGO_SERVER_SECRET,
        appt.roomId,
        currentUser.uid,
        displayName
      );

      const zp = ZegoUIKitPrebuilt.create(kitToken);
      zpInstanceRef.current = zp;

      zp.joinRoom({
        container: callContainerRef.current,
        scenario: {
          mode: ZegoUIKitPrebuilt.OneONoneCall,
        },
        turnOnMicrophoneWhenJoining: true,
        turnOnCameraWhenJoining: appt.callMode === "video",
        showMyCameraToggleButton: appt.callMode === "video",
        showScreenSharingButton: false,
        showTextChat: true,
        onLeaveRoom: () => {
          leaveCall();
        },
      });
    }, 100);
  };

  // When provider accepts from CallBell and navigates to /my-sessions?roomId=...
  useEffect(() => {
    const urlRoomId = searchParams.get("roomId");
    if (!urlRoomId || appointments.length === 0 || activeSession) return;

    const matched = appointments.find((a) => a.roomId === urlRoomId);
    if (matched) {
      startZegoCall(matched);
    }
  }, [searchParams, appointments, activeSession]);

  // Handle Join / Call button click
  const handleJoinSession = async (appt) => {
    if (!currentUser || !appt.roomId) return;

    if (!ZEGO_APP_ID || !ZEGO_SERVER_SECRET) {
      setCallError(
        "ZegoCloud keys missing in .env file. Please add VITE_ZEGO_APP_ID and VITE_ZEGO_SERVER_SECRET and restart the server."
      );
      return;
    }

    // If provider joins directly from My Sessions, enter room immediately
    if (appt.userRoleInCall === "provider") {
      startZegoCall(appt);
      return;
    }

    // If customer/patient clicks, ring the doctor's CallBell first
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
          startZegoCall(appt);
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

  const leaveCall = async () => {
    if (callUnsubRef.current) {
      callUnsubRef.current();
      callUnsubRef.current = null;
    }
    const currentAppt = activeSessionRef.current;
    if (currentAppt?.id) {
      try {
        await updateDoc(doc(db, "appointments", currentAppt.id), {
          callStatus: "idle",
        });
      } catch (err) {
        console.error("Reset call status error:", err);
      }
    }
    if (zpInstanceRef.current) {
      zpInstanceRef.current.destroy();
      zpInstanceRef.current = null;
    }
    setActiveSession(null);
  };

  const handleReportMismatch = async () => {
    if (!currentUser || !activeSession) return;
    try {
      await addDoc(collection(db, "safetyReports"), {
        appointmentId: activeSession.id,
        roomId: activeSession.roomId,
        reportedBy: currentUser.uid,
        reason: "Gender mismatch or inappropriate conduct during booked call",
        createdAt: serverTimestamp(),
      });
      await updateDoc(doc(db, "appointments", activeSession.id), {
        status: "flagged",
        callStatus: "idle",
      });
    } catch (err) {
      console.error("Report error:", err);
    }
    leaveCall();
    setReportSuccess(true);
    fetchUserAppointments(currentUser);
  };

  return (
    <div className="sp-sess-page">
      <div className="sp-sess-container">
        <div className="sp-sess-header">
          <span className="sp-sess-badge">Appointment-Verified Access</span>
          <h1>My Booked Support Sessions</h1>
          <p>
            Private Voice and Video call rooms unlock only after a confirmed
            appointment booking.
          </p>
        </div>

        {callError && <div className="sp-sess-error">{callError}</div>}

        {reportSuccess && (
          <div className="sp-sess-alert">
            Safety report submitted and session disconnected.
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
            <button
              type="button"
              className="sp-sess-cancelbtn"
              onClick={handleCancelCalling}
            >
              Cancel Call
            </button>
          </div>
        ) : activeSession ? (
          <div className="sp-sess-callbox">
            <div className="sp-sess-topbar">
              <div>
                <strong>
                  Session with{" "}
                  {activeSession.userRoleInCall === "provider"
                    ? activeSession.customerName
                    : activeSession.providerName}
                </strong>
                <span>
                  {activeSession.date} at {activeSession.time} •{" "}
                  {activeSession.callMode?.toUpperCase()} CALL
                </span>
              </div>
              <button
                type="button"
                className="sp-sess-report"
                onClick={handleReportMismatch}
              >
                Report &amp; End Call
              </button>
            </div>
            <div ref={callContainerRef} className="sp-sess-zego" />
          </div>
        ) : loading ? (
          <div className="sp-sess-empty">Loading your appointments...</div>
        ) : appointments.length === 0 ? (
          <div className="sp-sess-empty">
            <h3>No Booked Appointments Yet</h3>
            <p>
              Direct random calls are disabled for safety. Book an appointment
              with a same-gender mentor or specialist first to unlock your call
              room.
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
                      {appt.customerGender?.toUpperCase()} Matched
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
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <style>{`
        .sp-sess-page {
          min-height: calc(100vh - 70px);
          background: #faf9f6;
          padding: 36px 18px 60px;
          color: #1c2523;
        }
        .sp-sess-container {
          max-width: 860px;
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
          font-family: "Fraunces", Georgia, serif;
          font-size: 2rem;
          color: #183f39;
          margin: 0 0 8px;
        }
        .sp-sess-header p {
          color: #4e5d59;
          font-size: 0.95rem;
        }
        .sp-sess-empty {
          background: #ffffff;
          border: 1px solid #e3e0d8;
          border-radius: 18px;
          padding: 40px 24px;
          text-align: center;
        }
        .sp-sess-empty h3 {
          color: #183f39;
          margin-bottom: 8px;
        }
        .sp-sess-empty p {
          color: #5c6e69;
          max-width: 480px;
          margin: 0 auto 20px;
        }
        .sp-sess-calling {
          background: #ffffff;
          border: 1px solid #e3e0d8;
          border-radius: 18px;
          padding: 48px 24px;
          text-align: center;
        }
        .sp-ring-pulse {
          font-size: 3rem;
          margin-bottom: 12px;
        }
        .sp-sess-calling h3 {
          color: #183f39;
          margin: 0 0 8px;
        }
        .sp-sess-calling p {
          color: #5c6e69;
          margin: 0 0 22px;
        }
        .sp-sess-cancelbtn {
          padding: 11px 22px;
          border: none;
          border-radius: 10px;
          background: #dc2626;
          color: #ffffff;
          font-weight: 700;
          cursor: pointer;
        }
        .sp-sess-bookbtn {
          display: inline-block;
          padding: 12px 24px;
          border-radius: 10px;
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
          border-radius: 16px;
          padding: 20px 24px;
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
          font-size: 0.75rem;
          font-weight: 700;
          padding: 3px 10px;
          border-radius: 999px;
        }
        .tag-green {
          background: #e6efe9;
          color: #183f39;
        }
        .tag-neutral {
          background: #f1f5f9;
          color: #334155;
        }
        .tag-status {
          background: #dcfce7;
          color: #166534;
          text-transform: uppercase;
        }
        .sp-sess-info h3 {
          margin: 0 0 6px;
          font-size: 1.1rem;
          color: #183f39;
        }
        .sp-sess-info p {
          margin: 0;
          font-size: 0.9rem;
          color: #4e5d59;
        }
        .sp-sess-joinbtn {
          padding: 12px 20px;
          border: none;
          border-radius: 10px;
          background: #183f39;
          color: #ffffff;
          font-weight: 700;
          cursor: pointer;
        }
        .sp-sess-joinbtn:hover {
          background: #24574f;
        }
        .sp-sess-locked {
          font-size: 0.85rem;
          font-weight: 700;
          color: #b91c1c;
        }
        .sp-sess-callbox {
          background: #ffffff;
          border: 1px solid #e3e0d8;
          border-radius: 16px;
          overflow: hidden;
        }
        .sp-sess-topbar {
          padding: 14px 18px;
          background: #183f39;
          color: #ffffff;
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 10px;
        }
        .sp-sess-topbar strong {
          display: block;
        }
        .sp-sess-topbar span {
          font-size: 0.8rem;
          opacity: 0.85;
        }
        .sp-sess-report {
          padding: 8px 14px;
          border: none;
          border-radius: 8px;
          background: #dc2626;
          color: #ffffff;
          font-weight: 700;
          cursor: pointer;
        }
        .sp-sess-zego {
          width: 100%;
          height: 520px;
        }
        .sp-sess-alert {
          padding: 12px 16px;
          border-radius: 10px;
          background: #dcfce7;
          color: #166534;
          margin-bottom: 16px;
          font-weight: 600;
        }
        .sp-sess-error {
          padding: 12px 16px;
          border-radius: 10px;
          background: #fef2f2;
          border: 1px solid #fecaca;
          color: #b91c1c;
          margin-bottom: 16px;
          font-weight: 600;
        }
      `}</style>
    </div>
  );
};

export default LiveSupportCall;

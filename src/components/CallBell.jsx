import React, { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  collection,
  query,
  where,
  onSnapshot,
  doc,
  updateDoc,
} from "firebase/firestore";
import { db } from "../firebase";

export default function CallBell({ providerEmail }) {
  const [incomingCall, setIncomingCall] = useState(null);
  const [openPopup, setOpenPopup] = useState(false);
  const audioRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!providerEmail) return;

    const q = query(
      collection(db, "appointments"),
      where("providerEmail", "==", providerEmail.toLowerCase().trim()),
      where("callStatus", "==", "ringing")
    );

    const unsub = onSnapshot(q, (snapshot) => {
      if (!snapshot.empty) {
        const callDoc = snapshot.docs[0];
        const callData = { id: callDoc.id, ...callDoc.data() };
        setIncomingCall(callData);
        setOpenPopup(true);

        if (audioRef.current) {
          audioRef.current.play().catch(() => {});
        }
      } else {
        setIncomingCall(null);
        setOpenPopup(false);
        if (audioRef.current) {
          audioRef.current.pause();
          audioRef.current.currentTime = 0;
        }
      }
    });

    return () => unsub();
  }, [providerEmail]);

  const handleAccept = async () => {
    if (!incomingCall) return;
    try {
      await updateDoc(doc(db, "appointments", incomingCall.id), {
        callStatus: "accepted",
      });
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }
      setOpenPopup(false);
      const safeRoomId = incomingCall.roomId || `room_${incomingCall.id}`;
      const mode = incomingCall.callMode || "video";
      navigate(
        `/call-room?roomId=${encodeURIComponent(safeRoomId)}&mode=${encodeURIComponent(
          mode
        )}&apptId=${encodeURIComponent(incomingCall.id)}`
      );
    } catch (err) {
      console.error("Accept call error:", err);
    }
  };

  const handleDecline = async () => {
    if (!incomingCall) return;
    try {
      await updateDoc(doc(db, "appointments", incomingCall.id), {
        callStatus: "declined",
      });
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }
      setOpenPopup(false);
      setIncomingCall(null);
    } catch (err) {
      console.error("Decline call error:", err);
    }
  };

  return (
    <div style={{ position: "relative", display: "inline-block" }}>
      <audio ref={audioRef} src="/ringtone.mp3" loop preload="auto" />

      <button
        type="button"
        onClick={() => incomingCall && setOpenPopup((prev) => !prev)}
        style={{
          position: "relative",
          background: "transparent",
          border: "none",
          cursor: "pointer",
          fontSize: "22px",
        }}
        title={incomingCall ? "Incoming Call!" : "No incoming calls"}
      >
        🔔
        {incomingCall && (
          <span
            style={{
              position: "absolute",
              top: "-4px",
              right: "-6px",
              background: "#e11d48",
              color: "#fff",
              borderRadius: "999px",
              fontSize: "11px",
              fontWeight: "bold",
              padding: "1px 5px",
            }}
          >
            1
          </span>
        )}
      </button>

      {openPopup && incomingCall && (
        <div
          style={{
            position: "absolute",
            right: 0,
            top: "36px",
            width: "260px",
            background: "#fff",
            border: "1px solid #d1d5db",
            borderRadius: "10px",
            boxShadow: "0 10px 25px rgba(0,0,0,0.15)",
            padding: "14px",
            zIndex: 9999,
          }}
        >
          <p style={{ margin: "0 0 6px", fontWeight: "bold", color: "#111827" }}>
            📞 Incoming Call
          </p>
          <p style={{ margin: "0 0 12px", fontSize: "14px", color: "#374151" }}>
            <strong>
              {incomingCall.customerName || incomingCall.callerName || "Patient"}
            </strong>{" "}
            is calling you.
          </p>
          <div style={{ display: "flex", gap: "8px" }}>
            <button
              type="button"
              onClick={handleAccept}
              style={{
                flex: 1,
                background: "#16a34a",
                color: "#fff",
                border: "none",
                borderRadius: "6px",
                padding: "8px",
                fontWeight: "600",
                cursor: "pointer",
              }}
            >
              Accept
            </button>
            <button
              type="button"
              onClick={handleDecline}
              style={{
                flex: 1,
                background: "#dc2626",
                color: "#fff",
                border: "none",
                borderRadius: "6px",
                padding: "8px",
                fontWeight: "600",
                cursor: "pointer",
              }}
            >
              Decline
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

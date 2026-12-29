import { useEffect, useState } from "react";
import { collection, limit, onSnapshot, orderBy, query } from "firebase/firestore";
import { db } from "../firebase";

export default function BroadcastListener() {
  const [latest, setLatest] = useState(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const q = query(
      collection(db, "broadcastNotifications"),
      orderBy("createdAt", "desc"),
      limit(1)
    );

    const unsub = onSnapshot(
      q,
      (snap) => {
        if (snap.empty) return;
        const docSnap = snap.docs[0];
        const lastSeenId = localStorage.getItem("lastBroadcastId");

        if (docSnap.id !== lastSeenId) {
          setLatest({ id: docSnap.id, ...docSnap.data() });
          setVisible(true);
        }
      },
      (err) => {
        console.error("Broadcast listener error:", err);
      }
    );

    return () => unsub();
  }, []);

  const handleDismiss = () => {
    if (latest?.id) {
      localStorage.setItem("lastBroadcastId", latest.id);
    }
    setVisible(false);
  };

  if (!visible || !latest) return null;

  return (
    <div
      style={{
        position: "fixed",
        bottom: "20px",
        right: "20px",
        maxWidth: "340px",
        background: "#183f39",
        color: "#ffffff",
        padding: "16px 18px",
        borderRadius: "12px",
        boxShadow: "0 12px 30px rgba(0,0,0,0.25)",
        zIndex: 9999,
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "start",
          gap: "10px",
        }}
      >
        <strong style={{ fontSize: "15px" }}>{latest.title}</strong>
        <button
          type="button"
          onClick={handleDismiss}
          style={{
            background: "transparent",
            border: "none",
            color: "#ffffff",
            fontSize: "16px",
            cursor: "pointer",
            lineHeight: 1,
          }}
        >
          ✕
        </button>
      </div>
      <p style={{ margin: "6px 0 0", fontSize: "14px", opacity: 0.92 }}>
        {latest.message}
      </p>
    </div>
  );
}

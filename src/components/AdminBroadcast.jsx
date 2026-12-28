import { useState } from "react";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { db } from "../firebase";

export default function AdminBroadcast() {
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState("");

  const handleSend = async (e) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) return;

    setSending(true);
    setStatus("");
    try {
      await addDoc(collection(db, "broadcastNotifications"), {
        title: title.trim(),
        message: message.trim(),
        createdAt: serverTimestamp(),
      });
      setTitle("");
      setMessage("");
      setStatus("Notification sabhi users ko bhej diya gaya!");
    } catch (err) {
      console.error("Broadcast error:", err);
      setStatus("Bhejne me error aaya. Firestore rules check karein.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div style={{
      background: "#ffffff",
      border: "1px solid #e3e0d8",
      borderRadius: "14px",
      padding: "20px",
      marginBottom: "24px",
      maxWidth: "600px"
    }}>
      <h3 style={{ margin: "0 0 12px", color: "#183f39" }}>
        Send Notification to All Users
      </h3>
      <form onSubmit={handleSend} style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
        <input
          type="text"
          placeholder="Title (e.g. Mental Health Check-in)"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          style={{ padding: "10px", borderRadius: "8px", border: "1px solid #cbd5cf" }}
        />
        <textarea
          rows={3}
          placeholder="Message jo sabhi users ko dikhega..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          required
          style={{ padding: "10px", borderRadius: "8px", border: "1px solid #cbd5cf" }}
        />
        <button
          type="submit"
          disabled={sending}
          style={{
            padding: "11px",
            borderRadius: "8px",
            border: "none",
            background: "#183f39",
            color: "#fff",
            fontWeight: "700",
            cursor: "pointer"
          }}
        >
          {sending ? "Sending..." : "Send to All Users"}
        </button>
      </form>
      {status && <p style={{ marginTop: "10px", color: "#166534", fontWeight: "600" }}>{status}</p>}
    </div>
  );
}

import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import {
  addDoc,
  collection,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from "firebase/firestore";
import { ZegoUIKitPrebuilt } from "@zegocloud/zego-uikit-prebuilt";
import { auth, db } from "../firebase";

const ZEGO_APP_ID = Number(import.meta.env.VITE_ZEGO_APP_ID);
const ZEGO_SERVER_SECRET = import.meta.env.VITE_ZEGO_SERVER_SECRET || "";

const CallRoom = () => {
  const [searchParams] = useSearchParams();
  const roomId = searchParams.get("roomId") || "";
  const callMode = searchParams.get("mode") || "video";
  const apptId = searchParams.get("apptId") || "";

  const [currentUser, setCurrentUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [error, setError] = useState("");

  const containerRef = useRef(null);
  const zpRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      if (!user) {
        navigate("/login");
        return;
      }
      setCurrentUser(user);
    });
    return () => unsub();
  }, [navigate]);

  // Start ZegoCloud Video / Audio Call
  useEffect(() => {
    if (!currentUser || !roomId) return;
    if (!ZEGO_APP_ID || !ZEGO_SERVER_SECRET) {
      setError("ZegoCloud keys missing in .env (VITE_ZEGO_APP_ID / VITE_ZEGO_SERVER_SECRET).");
      return;
    }

    const displayName =
      currentUser.displayName || currentUser.email?.split("@")[0] || "Member";

    const kitToken = ZegoUIKitPrebuilt.generateKitTokenForTest(
      ZEGO_APP_ID,
      ZEGO_SERVER_SECRET,
      roomId,
      currentUser.uid,
      displayName
    );

    const zp = ZegoUIKitPrebuilt.create(kitToken);
    zpRef.current = zp;

    zp.joinRoom({
      container: containerRef.current,
      scenario: { mode: ZegoUIKitPrebuilt.OneONoneCall },
      turnOnMicrophoneWhenJoining: true,
      turnOnCameraWhenJoining: callMode === "video",
      showMyCameraToggleButton: callMode === "video",
      showTextChat: false, // Using our own working Firestore chat on the right
      onLeaveRoom: async () => {
        if (apptId) {
          await updateDoc(doc(db, "appointments", apptId), {
            callStatus: "idle",
          }).catch(() => {});
        }
        navigate("/my-sessions");
      },
    });

    return () => {
      if (zpRef.current) {
        zpRef.current.destroy();
        zpRef.current = null;
      }
    };
  }, [currentUser, roomId, callMode, apptId, navigate]);

  // Real-time Firestore Chat inside the call
  useEffect(() => {
    if (!roomId) return;
    const q = query(
      collection(db, "callRooms", roomId, "messages"),
      orderBy("createdAt", "asc")
    );
    const unsub = onSnapshot(q, (snap) => {
      setMessages(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });
    return () => unsub();
  }, [roomId]);

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!text.trim() || !currentUser || !roomId) return;
    const msg = text.trim();
    setText("");
    await addDoc(collection(db, "callRooms", roomId, "messages"), {
      text: msg,
      senderId: currentUser.uid,
      senderName: currentUser.displayName || currentUser.email?.split("@")[0] || "User",
      createdAt: serverTimestamp(),
    });
  };

  if (!roomId) {
    return (
      <div style={{ padding: "40px", textAlign: "center" }}>
        <h2>Invalid Call Room</h2>
        <button onClick={() => navigate("/my-sessions")}>Go Back to My Sessions</button>
      </div>
    );
  }

  return (
    <div className="sp-callroom-wrap">
      <div className="sp-callroom-video">
        {error ? (
          <div style={{ color: "#fff", padding: "24px" }}>{error}</div>
        ) : (
          <div ref={containerRef} style={{ width: "100%", height: "100%" }} />
        )}
      </div>

      <div className="sp-callroom-chat">
        <div className="sp-chat-head">Live Session Chat</div>
        <div className="sp-chat-body">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`sp-chat-msg ${m.senderId === currentUser?.uid ? "mine" : ""}`}
            >
              <small>{m.senderName}</small>
              <div>{m.text}</div>
            </div>
          ))}
        </div>
        <form onSubmit={sendMessage} className="sp-chat-form">
          <input
            type="text"
            placeholder="Message likhein..."
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <button type="submit">Send</button>
        </form>
      </div>

      <style>{`
        .sp-callroom-wrap {
          display: grid;
          grid-template-columns: 1fr 340px;
          height: calc(100vh - 68px);
          background: #111827;
        }
        .sp-callroom-video {
          width: 100%;
          height: 100%;
          overflow: hidden;
        }
        .sp-callroom-chat {
          display: flex;
          flex-direction: column;
          background: #faf9f6;
          border-left: 1px solid #d1d5db;
          height: 100%;
        }
        .sp-chat-head {
          padding: 14px 16px;
          background: #183f39;
          color: #fff;
          font-weight: 700;
        }
        .sp-chat-body {
          flex: 1;
          overflow-y: auto;
          padding: 12px;
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .sp-chat-msg {
          max-width: 85%;
          background: #e6efe9;
          color: #1c2523;
          padding: 8px 12px;
          border-radius: 10px;
          align-self: flex-start;
        }
        .sp-chat-msg.mine {
          background: #183f39;
          color: #fff;
          align-self: flex-end;
        }
        .sp-chat-msg small {
          display: block;
          font-size: 0.7rem;
          opacity: 0.8;
          margin-bottom: 2px;
        }
        .sp-chat-form {
          display: flex;
          padding: 10px;
          gap: 8px;
          border-top: 1px solid #e3e0d8;
          background: #fff;
        }
        .sp-chat-form input {
          flex: 1;
          padding: 9px 12px;
          border: 1px solid #cbd5cf;
          border-radius: 8px;
        }
        .sp-chat-form button {
          padding: 9px 16px;
          border: none;
          border-radius: 8px;
          background: #183f39;
          color: #fff;
          font-weight: 700;
          cursor: pointer;
        }
        @media (max-width: 820px) {
          .sp-callroom-wrap {
            grid-template-columns: 1fr;
            grid-template-rows: 55% 45%;
          }
        }
      `}</style>
    </div>
  );
};

export default CallRoom;

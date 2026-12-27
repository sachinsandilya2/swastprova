import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from "firebase/firestore";
import { auth, db } from "../firebase";

const API_URL =
  import.meta.env.VITE_API_URL || "https://swastprova-2.onrender.com";

export default function LiveChat() {
  const navigate = useNavigate();
  const messagesEndRef = useRef(null);

  // User & Profile Context
  const [user, setUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);

  // Chat Sessions (Sidebar History)
  const [sessions, setSessions] = useState([]);
  const [activeSessionId, setActiveSessionId] = useState(null);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Active Conversation
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);

  // Auto-scroll to latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  // 1. Listen to Firebase Auth & Load User Profile
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);

      if (currentUser) {
        try {
          const userDocRef = doc(db, "users", currentUser.uid);
          const userSnap = await getDoc(userDocRef);
          if (userSnap.exists()) {
            setUserProfile(userSnap.data());
          } else {
            setUserProfile({
              displayName: currentUser.displayName || "",
              email: currentUser.email || "",
            });
          }
        } catch (err) {
          console.error("User profile fetch error:", err);
        }
      } else {
        setUserProfile(null);
        setSessions([]);
        setActiveSessionId(null);
        setHistoryLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  // 2. Real-time Sync of Saved Chat History from Firestore
  useEffect(() => {
    if (!user) return;

    setHistoryLoading(true);
    const chatsRef = collection(db, "users", user.uid, "aiChats");
    const q = query(chatsRef, orderBy("updatedAt", "desc"));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const list = snapshot.docs.map((d) => ({
          id: d.id,
          ...d.data(),
        }));
        setSessions(list);
        setHistoryLoading(false);
      },
      (err) => {
        console.error("Chat history sync error:", err);
        setHistoryLoading(false);
      }
    );

    return () => unsubscribe();
  }, [user]);

  // Start a fresh conversation
  const handleNewChat = () => {
    setActiveSessionId(null);
    setMessages([]);
    setSidebarOpen(false);
  };

  // Load an existing saved chat so user can continue from where they left off
  const handleSelectSession = (session) => {
    setActiveSessionId(session.id);
    setMessages(Array.isArray(session.messages) ? session.messages : []);
    setSidebarOpen(false);
  };

  // Delete a saved chat session from Firestore
  const handleDeleteSession = async (e, sessionId) => {
    e.stopPropagation();
    if (!user) return;

    const confirmed = window.confirm(
      "Delete this saved conversation permanently?"
    );
    if (!confirmed) return;

    try {
      await deleteDoc(doc(db, "users", user.uid, "aiChats", sessionId));
      if (activeSessionId === sessionId) {
        setActiveSessionId(null);
        setMessages([]);
      }
    } catch (err) {
      console.error("Failed to delete chat:", err);
      alert("Could not delete conversation. Please try again.");
    }
  };

  // Build user context + prior conversation turns so AI continues seamlessly
  const buildContextPayload = (currentHistory, latestUserText) => {
    const userName =
      userProfile?.displayName ||
      userProfile?.name ||
      user?.displayName ||
      "";

    const cleanHistory = currentHistory
      .filter((m) => m.type === "user" || m.type === "ai")
      .slice(-12) // Keep last 12 turns for context continuity
      .map((m) => ({
        role: m.type === "user" ? "user" : "model",
        parts: [{ text: m.text }],
      }));

    // If first turn or user profile exists, attach subtle context so AI knows who it's talking to
    const contextualMessage =
      userName && cleanHistory.length === 0
        ? `[User Context: Name is ${userName}. Continue naturally with empathetic support.]\n${latestUserText}`
        : latestUserText;

    return {
      message: contextualMessage,
      history: cleanHistory,
      userContext: user
        ? {
            uid: user.uid,
            name: userName,
            email: user.email || "",
          }
        : null,
    };
  };

  // Send message to AI & persist conversation in Firestore
  const sendMessage = async () => {
    if (!message.trim() || loading) return;

    const userText = message.trim();
    const userMsgObj = {
      text: userText,
      sender: userProfile?.displayName || user?.displayName || "You",
      type: "user",
      timestamp: new Date().toISOString(),
    };

    const updatedWithUser = [...messages, userMsgObj];
    setMessages(updatedWithUser);
    setMessage("");
    setLoading(true);

    try {
      const payload = buildContextPayload(messages, userText);

      // Try /api/ai/chat first, fallback to /chat so both old and new backends work
      let response = await fetch(`${API_URL}/api/ai/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (response.status === 404) {
        response = await fetch(`${API_URL}/chat`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      }

      const rawText = await response.text();
      let data;

      try {
        data = JSON.parse(rawText);
      } catch {
        throw new Error(
          `Invalid server response: ${rawText.substring(0, 160)}`
        );
      }

      if (!response.ok || !data?.success || !data?.reply) {
        throw new Error(data?.message || "AI service is temporarily unavailable.");
      }

      const aiMsgObj = {
        text: data.reply,
        sender: "Swastprova AI",
        type: "ai",
        timestamp: new Date().toISOString(),
      };

      const finalConversation = [...updatedWithUser, aiMsgObj];
      setMessages(finalConversation);

      // Save or update conversation in Firestore if user is logged in
      if (user) {
        const chatsRef = collection(db, "users", user.uid, "aiChats");
        const chatTitle =
          userText.length > 42 ? `${userText.slice(0, 42)}...` : userText;

        if (activeSessionId) {
          await updateDoc(doc(db, "users", user.uid, "aiChats", activeSessionId), {
            messages: finalConversation,
            updatedAt: serverTimestamp(),
          });
        } else {
          const newDoc = await addDoc(chatsRef, {
            title: chatTitle,
            messages: finalConversation,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          setActiveSessionId(newDoc.id);
        }
      }
    } catch (error) {
      console.error("Chat error:", error);
      setMessages((prev) => [
        ...prev,
        {
          text:
            error?.message || "Failed to connect with Swastprova AI.",
          sender: "System",
          type: "error",
          timestamp: new Date().toISOString(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const displayUserName =
    userProfile?.displayName ||
    userProfile?.name ||
    user?.displayName ||
    user?.email?.split("@")[0] ||
    "Guest";

  return (
    <div className="sp-chat-page">
      <div className="sp-chat-shell">
        {/* ================= MOBILE HISTORY TOGGLE BAR ================= */}
        <div className="sp-mobile-bar">
          <button
            type="button"
            className="sp-history-toggle"
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            {sidebarOpen ? "Close History ✕" : `Saved Chats (${sessions.length})`}
          </button>

          <button
            type="button"
            className="sp-new-chat-mini"
            onClick={handleNewChat}
          >
            + New Chat
          </button>
        </div>

        {/* ================= LEFT SIDEBAR: SAVED HISTORY ================= */}
        <aside className={`sp-chat-sidebar ${sidebarOpen ? "open" : ""}`}>
          <div className="sp-sidebar-top">
            <button
              type="button"
              className="sp-new-chat-btn"
              onClick={handleNewChat}
            >
              + New Conversation
            </button>
          </div>

          <div className="sp-user-badge">
            <span className="sp-user-dot"></span>
            <div>
              <strong>{displayUserName}</strong>
              <small>
                {user
                  ? "History synced to your account"
                  : "Log in to save chat history"}
              </small>
            </div>
          </div>

          <div className="sp-history-header">
            <span>SAVED CONVERSATIONS</span>
            <span>{sessions.length}</span>
          </div>

          <div className="sp-history-list">
            {!user ? (
              <div className="sp-history-empty">
                <p>
                  Sign in so Swastprova AI can remember your previous chats and
                  continue where you left off.
                </p>
                <button
                  type="button"
                  className="sp-login-prompt-btn"
                  onClick={() => navigate("/login")}
                >
                  Log in to Save History →
                </button>
              </div>
            ) : historyLoading ? (
              <p className="sp-history-muted">Loading saved chats...</p>
            ) : sessions.length === 0 ? (
              <p className="sp-history-muted">
                No saved chats yet. Start typing below — your conversation will
                save automatically.
              </p>
            ) : (
              sessions.map((session) => {
                const isSelected = session.id === activeSessionId;
                return (
                  <div
                    key={session.id}
                    className={`sp-history-item ${isSelected ? "active" : ""}`}
                    onClick={() => handleSelectSession(session)}
                  >
                    <div className="sp-history-item-text">
                      <strong>{session.title || "Untitled Chat"}</strong>
                      <small>
                        {Array.isArray(session.messages)
                          ? `${session.messages.length} messages`
                          : "Saved session"}
                      </small>
                    </div>

                    <button
                      type="button"
                      className="sp-delete-chat-btn"
                      onClick={(e) => handleDeleteSession(e, session.id)}
                      title="Delete conversation"
                      aria-label="Delete conversation"
                    >
                      Delete
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </aside>

        {/* ================= MAIN CHAT WORKSPACE ================= */}
        <main className="sp-chat-main">
          <header className="sp-chat-header">
            <div>
              <span className="sp-chat-eyebrow">LIFE COMPASS AI</span>
              <h1>Swastprova Companion</h1>
              <p>
                {activeSessionId
                  ? "Continuing your saved conversation — AI remembers your context."
                  : `Hello ${displayUserName}, share what's on your mind today.`}
              </p>
            </div>

            {activeSessionId && (
              <span className="sp-saved-pill">Saved in History</span>
            )}
          </header>

          {/* MESSAGES AREA */}
          <div className="sp-messages-area">
            {messages.length === 0 && (
              <div className="sp-welcome-box">
                <h2>A calm space to think clearly</h2>
                <p>
                  Talk through overthinking, academic stress, loneliness, or
                  daily decisions. Your conversation continues seamlessly from
                  where you leave off.
                </p>

                <div className="sp-starter-prompts">
                  {[
                    "I am feeling overwhelmed with studies and overthinking.",
                    "Help me organize my thoughts and calm down right now.",
                    "I feel lonely and don't know who to talk to.",
                  ].map((promptText, idx) => (
                    <button
                      key={idx}
                      type="button"
                      className="sp-starter-chip"
                      onClick={() => setMessage(promptText)}
                    >
                      "{promptText}"
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((msg, index) => (
              <div
                key={index}
                className={`sp-msg-row ${
                  msg.type === "user" ? "user" : "assistant"
                }`}
              >
                <div
                  className={`sp-msg-bubble ${
                    msg.type === "user"
                      ? "bubble-user"
                      : msg.type === "error"
                      ? "bubble-error"
                      : "bubble-ai"
                  }`}
                >
                  <span className="sp-msg-sender">{msg.sender}</span>
                  <div className="sp-msg-content">{msg.text}</div>
                </div>
              </div>
            ))}

            {loading && (
              <div className="sp-msg-row assistant">
                <div className="sp-msg-bubble bubble-ai">
                  <span className="sp-msg-sender">Swastprova AI</span>
                  <div className="sp-thinking-dots">
                    Thinking thoughtfully...
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* INPUT BAR */}
          <div className="sp-input-bar">
            <input
              type="text"
              placeholder="Write your thoughts here..."
              value={message}
              disabled={loading}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  sendMessage();
                }
              }}
            />

            <button
              type="button"
              onClick={sendMessage}
              disabled={loading || !message.trim()}
            >
              {loading ? "Sending..." : "Send →"}
            </button>
          </div>

          <p className="sp-chat-disclaimer">
            Swastprova AI offers supportive guidance and is not a substitute for
            medical or psychiatric diagnosis. In urgent distress, call
            Tele-MANAS (14416).
          </p>
        </main>
      </div>

      <style>{`
        .sp-chat-page {
          min-height: calc(100vh - 70px);
          background-color: #faf9f6;
          padding: 24px 4%;
          color: #1c2523;
        }

        .sp-chat-shell {
          max-width: 1200px;
          margin: 0 auto;
          display: grid;
          grid-template-columns: 300px 1fr;
          gap: 22px;
          align-items: stretch;
        }

        .sp-mobile-bar {
          display: none;
        }

        /* SIDEBAR */
        .sp-chat-sidebar {
          background-color: #ffffff;
          border: 1px solid #e3e0d8;
          border-radius: 16px;
          padding: 18px;
          display: flex;
          flex-direction: column;
          height: 680px;
        }

        .sp-new-chat-btn {
          width: 100%;
          padding: 12px 16px;
          border-radius: 10px;
          border: none;
          background-color: #183f39;
          color: #ffffff;
          font-size: 0.92rem;
          font-weight: 600;
          cursor: pointer;
        }

        .sp-new-chat-btn:hover {
          background-color: #24574f;
        }

        .sp-user-badge {
          margin-top: 14px;
          padding: 11px 12px;
          border-radius: 10px;
          background-color: #f3f1ec;
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .sp-user-dot {
          width: 8px;
          height: 8px;
          min-width: 8px;
          border-radius: 50%;
          background-color: #183f39;
        }

        .sp-user-badge strong {
          display: block;
          font-size: 0.88rem;
          color: #1c2523;
        }

        .sp-user-badge small {
          display: block;
          font-size: 0.76rem;
          color: #5c6e69;
        }

        .sp-history-header {
          margin-top: 18px;
          margin-bottom: 10px;
          padding-bottom: 8px;
          border-bottom: 1px solid #eeece6;
          display: flex;
          justify-content: space-between;
          font-size: 0.72rem;
          font-weight: 700;
          letter-spacing: 0.08em;
          color: #5c6e69;
        }

        .sp-history-list {
          flex: 1;
          overflow-y: auto;
          display: flex;
          flex-direction: column;
          gap: 8px;
          padding-right: 2px;
        }

        .sp-history-empty {
          padding: 14px;
          border-radius: 10px;
          background-color: #faf9f6;
          border: 1px solid #eae7df;
        }

        .sp-history-empty p {
          font-size: 0.84rem;
          line-height: 1.55;
          color: #4e5d59;
          margin-bottom: 12px;
        }

        .sp-login-prompt-btn {
          width: 100%;
          padding: 9px 12px;
          border-radius: 8px;
          border: 1px solid #183f39;
          background-color: #ffffff;
          color: #183f39;
          font-size: 0.82rem;
          font-weight: 600;
          cursor: pointer;
        }

        .sp-history-muted {
          font-size: 0.84rem;
          color: #5c6e69;
          line-height: 1.5;
          padding: 8px 4px;
        }

        .sp-history-item {
          padding: 11px 12px;
          border-radius: 10px;
          border: 1px solid #eae7df;
          background-color: #faf9f6;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .sp-history-item:hover,
        .sp-history-item.active {
          background-color: #e6efe9;
          border-color: #183f39;
        }

        .sp-history-item-text {
          min-width: 0;
          flex: 1;
        }

        .sp-history-item-text strong {
          display: block;
          font-size: 0.85rem;
          color: #1c2523;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .sp-history-item-text small {
          font-size: 0.74rem;
          color: #5c6e69;
        }

        .sp-delete-chat-btn {
          padding: 5px 9px;
          border-radius: 6px;
          border: 1px solid #f3c6c6;
          background-color: #fff5f5;
          color: #b91c1c;
          font-size: 0.74rem;
          font-weight: 600;
          cursor: pointer;
          flex-shrink: 0;
        }

        .sp-delete-chat-btn:hover {
          background-color: #fee2e2;
        }

        /* MAIN CHAT PANEL */
        .sp-chat-main {
          background-color: #ffffff;
          border: 1px solid #e3e0d8;
          border-radius: 16px;
          padding: 22px 24px;
          display: flex;
          flex-direction: column;
          height: 680px;
        }

        .sp-chat-header {
          padding-bottom: 16px;
          border-bottom: 1px solid #eeece6;
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 12px;
        }

        .sp-chat-eyebrow {
          display: block;
          font-size: 0.72rem;
          font-weight: 700;
          letter-spacing: 0.08em;
          color: #183f39;
          margin-bottom: 4px;
        }

        .sp-chat-header h1 {
          font-family: "Fraunces", Georgia, serif;
          font-size: 1.55rem;
          color: #1c2523;
          margin-bottom: 4px;
        }

        .sp-chat-header p {
          font-size: 0.88rem;
          color: #5c6e69;
        }

        .sp-saved-pill {
          padding: 5px 11px;
          border-radius: 999px;
          background-color: #e6efe9;
          color: #183f39;
          font-size: 0.76rem;
          font-weight: 600;
          white-space: nowrap;
        }

        .sp-messages-area {
          flex: 1;
          overflow-y: auto;
          padding: 18px 4px;
          display: flex;
          flex-direction: column;
          gap: 14px;
        }

        .sp-welcome-box {
          margin: auto;
          max-width: 540px;
          text-align: center;
          padding: 20px;
        }

        .sp-welcome-box h2 {
          font-family: "Fraunces", Georgia, serif;
          font-size: 1.45rem;
          color: #1c2523;
          margin-bottom: 8px;
        }

        .sp-welcome-box p {
          font-size: 0.94rem;
          line-height: 1.65;
          color: #4e5d59;
          margin-bottom: 20px;
        }

        .sp-starter-prompts {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .sp-starter-chip {
          padding: 11px 14px;
          border-radius: 10px;
          border: 1px solid #d5ddd8;
          background-color: #faf9f6;
          color: #183f39;
          font-size: 0.86rem;
          text-align: left;
          cursor: pointer;
        }

        .sp-starter-chip:hover {
          background-color: #e6efe9;
          border-color: #183f39;
        }

        .sp-msg-row {
          display: flex;
          width: 100%;
        }

        .sp-msg-row.user {
          justify-content: flex-end;
        }

        .sp-msg-row.assistant {
          justify-content: flex-start;
        }

        .sp-msg-bubble {
          max-width: 78%;
          padding: 13px 16px;
          border-radius: 14px;
          word-break: break-word;
        }

        .bubble-user {
          background-color: #183f39;
          color: #ffffff;
        }

        .bubble-ai {
          background-color: #f3f1ec;
          border: 1px solid #e3e0d8;
          color: #1c2523;
        }

        .bubble-error {
          background-color: #fef2f2;
          border: 1px solid #fecaca;
          color: #991b1b;
        }

        .sp-msg-sender {
          display: block;
          font-size: 0.76rem;
          font-weight: 700;
          margin-bottom: 4px;
          opacity: 0.8;
        }

        .sp-msg-content {
          font-size: 0.94rem;
          line-height: 1.65;
          white-space: pre-wrap;
        }

        .sp-thinking-dots {
          font-size: 0.9rem;
          font-style: italic;
          color: #5c6e69;
        }

        /* INPUT BAR */
        .sp-input-bar {
          display: flex;
          gap: 10px;
          padding-top: 14px;
          border-top: 1px solid #eeece6;
        }

        .sp-input-bar input {
          flex: 1;
          min-width: 0;
          padding: 13px 16px;
          border-radius: 10px;
          border: 1px solid #cbd5cf;
          background-color: #faf9f6;
          font-size: 0.95rem;
          color: #1c2523;
          outline: none;
        }

        .sp-input-bar input:focus {
          border-color: #183f39;
          background-color: #ffffff;
        }

        .sp-input-bar button {
          padding: 13px 22px;
          border-radius: 10px;
          border: none;
          background-color: #183f39;
          color: #ffffff;
          font-size: 0.94rem;
          font-weight: 600;
          cursor: pointer;
          white-space: nowrap;
        }

        .sp-input-bar button:disabled {
          opacity: 0.55;
          cursor: not-allowed;
        }

        .sp-chat-disclaimer {
          text-align: center;
          font-size: 0.76rem;
          color: #6b7a76;
          margin-top: 10px;
        }

        /* RESPONSIVE MOBILE & TABLET */
        @media (max-width: 900px) {
          .sp-chat-shell {
            grid-template-columns: 1fr;
          }

          .sp-mobile-bar {
            display: flex;
            gap: 10px;
          }

          .sp-history-toggle {
            flex: 1;
            padding: 11px 14px;
            border-radius: 10px;
            border: 1px solid #d5ddd8;
            background-color: #ffffff;
            color: #183f39;
            font-weight: 600;
            font-size: 0.88rem;
            cursor: pointer;
          }

          .sp-new-chat-mini {
            padding: 11px 14px;
            border-radius: 10px;
            border: none;
            background-color: #183f39;
            color: #ffffff;
            font-weight: 600;
            font-size: 0.88rem;
            cursor: pointer;
          }

          .sp-chat-sidebar {
            display: none;
            height: auto;
            max-height: 360px;
          }

          .sp-chat-sidebar.open {
            display: flex;
          }

          .sp-chat-main {
            height: 75vh;
            min-height: 500px;
            padding: 16px;
          }

          .sp-msg-bubble {
            max-width: 88%;
          }
        }
      `}</style>
    </div>
  );
}
import { useState } from "react";
import { useNavigate } from "react-router-dom";

const INITIAL_POSTS = [
  {
    id: 1,
    user: "Rahul",
    tag: "Milestone",
    time: "2 hours ago",
    message:
      "Today I completed my 7-day mental wellness challenge. Taking 15 minutes every morning away from my phone made a noticeable difference.",
    supports: 14,
    supported: false,
  },
  {
    id: 2,
    user: "Priya",
    tag: "Mindfulness",
    time: "5 hours ago",
    message:
      "Short breathing exercises before exam revision have really helped me reduce stress and stay focused.",
    supports: 21,
    supported: false,
  },
  {
    id: 3,
    user: "Aman",
    tag: "Mentorship",
    time: "1 day ago",
    message:
      "Looking for study and career guidance mentors who have transitioned into software engineering from a non-metro college.",
    supports: 9,
    supported: false,
  },
];

const CATEGORIES = ["All", "Milestone", "Mindfulness", "Mentorship", "Support"];

const Community = () => {
  const navigate = useNavigate();

  const [posts, setPosts] = useState(INITIAL_POSTS);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [authorName, setAuthorName] = useState("");
  const [postTag, setPostTag] = useState("Support");
  const [newMessage, setNewMessage] = useState("");
  const [feedback, setFeedback] = useState("");

  const handlePublish = (e) => {
    e.preventDefault();
    const cleanText = newMessage.trim();
    if (!cleanText) return;

    const newEntry = {
      id: Date.now(),
      user: authorName.trim() || "Anonymous Member",
      tag: postTag,
      time: "Just now",
      message: cleanText,
      supports: 1,
      supported: true,
    };

    setPosts((prev) => [newEntry, ...prev]);
    setNewMessage("");
    setFeedback("Your reflection has been shared with the community.");
    setTimeout(() => setFeedback(""), 3000);
  };

  const toggleSupport = (id) => {
    setPosts((prev) =>
      prev.map((post) =>
        post.id === id
          ? {
              ...post,
              supported: !post.supported,
              supports: post.supported ? post.supports - 1 : post.supports + 1,
            }
          : post
      )
    );
  };

  const visiblePosts =
    selectedCategory === "All"
      ? posts
      : posts.filter((p) => p.tag === selectedCategory);

  return (
    <div className="sp-comm-page">
      <div className="sp-container">
        {/* ================= HEADER ================= */}
        <header className="sp-comm-header">
          <div>
            <span className="sp-pill">PEER CIRCLE</span>
            <h1>Swastprova Community</h1>
            <p>
              A calm, respectful space to share small wins, ask for mentorship
              direction, and remind each other that no one walks alone.
            </p>
          </div>

          <button
            type="button"
            className="sp-btn-secondary"
            onClick={() => navigate("/mentors")}
          >
            Find a Mentor →
          </button>
        </header>

        {/* ================= MAIN SPLIT LAYOUT ================= */}
        <div className="sp-comm-grid">
          {/* LEFT: COMMUNITY FEED */}
          <main className="sp-feed-col">
            {/* FILTER TABS */}
            <div className="sp-filter-bar" role="tablist">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={selectedCategory === cat}
                  className={`sp-filter-chip ${
                    selectedCategory === cat ? "active" : ""
                  }`}
                  onClick={() => setSelectedCategory(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* POSTS LIST */}
            <div className="sp-posts-list">
              {visiblePosts.map((post) => {
                const initial = (post.user || "M").charAt(0).toUpperCase();

                return (
                  <article key={post.id} className="sp-post-card">
                    <div className="sp-post-top">
                      <div className="sp-post-author">
                        <span className="sp-avatar">{initial}</span>
                        <div>
                          <strong>{post.user}</strong>
                          <small>{post.time}</small>
                        </div>
                      </div>

                      <span className="sp-post-tag">{post.tag}</span>
                    </div>

                    <p className="sp-post-body">{post.message}</p>

                    <div className="sp-post-footer">
                      <button
                        type="button"
                        className={`sp-support-btn ${
                          post.supported ? "active" : ""
                        }`}
                        onClick={() => toggleSupport(post.id)}
                      >
                        {post.supported ? "✓ Supported" : "Send Support"} (
                        {post.supports})
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </main>

          {/* RIGHT: SHARE YOUR THOUGHTS */}
          <aside className="sp-composer-card">
            <span className="sp-kicker">CONTRIBUTE</span>
            <h2>Share Your Thoughts</h2>
            <p className="sp-composer-sub">
              Post a milestone, reflection, or question. Leave your name blank
              to post anonymously.
            </p>

            <form onSubmit={handlePublish} className="sp-composer-form">
              <div className="sp-field">
                <label htmlFor="comm-name">Display Name (Optional)</label>
                <input
                  id="comm-name"
                  type="text"
                  placeholder="e.g. Rahul or leave blank for Anonymous"
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                />
              </div>

              <div className="sp-field">
                <label htmlFor="comm-topic">Topic</label>
                <select
                  id="comm-topic"
                  value={postTag}
                  onChange={(e) => setPostTag(e.target.value)}
                >
                  <option value="Support">Support</option>
                  <option value="Milestone">Milestone</option>
                  <option value="Mindfulness">Mindfulness</option>
                  <option value="Mentorship">Mentorship</option>
                </select>
              </div>

              <div className="sp-field">
                <label htmlFor="comm-msg">Your Reflection</label>
                <textarea
                  id="comm-msg"
                  rows={4}
                  placeholder="Write something encouraging or ask for guidance..."
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  required
                />
              </div>

              {feedback && (
                <div className="sp-feedback" role="status">
                  {feedback}
                </div>
              )}

              <button type="submit" className="sp-btn-primary">
                Share Post →
              </button>
            </form>

            <div className="sp-guideline-note">
              <strong>Community Guidelines:</strong> Keep discussions kind,
              constructive, and respectful. Do not share personal phone numbers
              or sensitive medical details publicly.
            </div>
          </aside>
        </div>
      </div>

      <style>{`
        .sp-comm-page {
          min-height: calc(100vh - 70px);
          background-color: #faf9f6;
          color: #1c2523;
          padding: 44px 20px 76px;
        }

        .sp-container {
          max-width: 1100px;
          margin: 0 auto;
        }

        /* BUTTONS */
        .sp-btn-primary {
          width: 100%;
          padding: 13px 20px;
          border-radius: 10px;
          border: 1.5px solid #183f39;
          background-color: #183f39;
          color: #ffffff;
          font-size: 0.94rem;
          font-weight: 600;
          cursor: pointer;
        }

        .sp-btn-primary:hover {
          background-color: #24574f;
        }

        .sp-btn-secondary {
          padding: 11px 18px;
          border-radius: 10px;
          border: 1px solid #cbd5cf;
          background-color: #ffffff;
          color: #183f39;
          font-size: 0.9rem;
          font-weight: 600;
          cursor: pointer;
          white-space: nowrap;
        }

        .sp-btn-secondary:hover {
          border-color: #183f39;
          background-color: #f4f7f5;
        }

        /* HEADER */
        .sp-comm-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 20px;
          margin-bottom: 32px;
        }

        .sp-pill,
        .sp-kicker {
          display: inline-block;
          font-size: 0.74rem;
          font-weight: 700;
          letter-spacing: 0.08em;
          color: #183f39;
          text-transform: uppercase;
        }

        .sp-pill {
          padding: 5px 13px;
          border-radius: 999px;
          background-color: #e6efe9;
          margin-bottom: 12px;
        }

        .sp-comm-header h1 {
          font-family: "Fraunces", Georgia, serif;
          font-size: clamp(2rem, 4vw, 2.85rem);
          margin-bottom: 8px;
        }

        .sp-comm-header p {
          max-width: 620px;
          font-size: 0.98rem;
          line-height: 1.65;
          color: #4e5d59;
        }

        /* GRID */
        .sp-comm-grid {
          display: grid;
          grid-template-columns: 1.25fr 0.85fr;
          gap: 24px;
          align-items: start;
        }

        /* FILTER BAR */
        .sp-filter-bar {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin-bottom: 18px;
        }

        .sp-filter-chip {
          padding: 8px 15px;
          border-radius: 999px;
          border: 1px solid #cbd5cf;
          background-color: #ffffff;
          color: #4e5d59;
          font-size: 0.85rem;
          font-weight: 600;
          cursor: pointer;
        }

        .sp-filter-chip.active,
        .sp-filter-chip:hover {
          background-color: #183f39;
          border-color: #183f39;
          color: #ffffff;
        }

        /* POSTS */
        .sp-posts-list {
          display: flex;
          flex-direction: column;
          gap: 14px;
        }

        .sp-post-card {
          background-color: #ffffff;
          border: 1px solid #e3e0d8;
          border-radius: 16px;
          padding: 22px 24px;
        }

        .sp-post-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          margin-bottom: 12px;
        }

        .sp-post-author {
          display: flex;
          align-items: center;
          gap: 11px;
        }

        .sp-avatar {
          width: 38px;
          height: 38px;
          border-radius: 10px;
          background-color: #183f39;
          color: #ffffff;
          font-family: "Fraunces", Georgia, serif;
          font-weight: 600;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .sp-post-author strong {
          display: block;
          font-size: 0.96rem;
          color: #1c2523;
        }

        .sp-post-author small {
          font-size: 0.78rem;
          color: #5c6e69;
        }

        .sp-post-tag {
          padding: 4px 10px;
          border-radius: 999px;
          background-color: #e6efe9;
          color: #183f39;
          font-size: 0.75rem;
          font-weight: 700;
        }

        .sp-post-body {
          font-size: 0.95rem;
          line-height: 1.65;
          color: #364542;
          margin-bottom: 14px;
        }

        .sp-post-footer {
          padding-top: 12px;
          border-top: 1px solid #f1efe9;
        }

        .sp-support-btn {
          padding: 7px 13px;
          border-radius: 8px;
          border: 1px solid #d5ddd8;
          background-color: #faf9f6;
          color: #183f39;
          font-size: 0.82rem;
          font-weight: 600;
          cursor: pointer;
        }

        .sp-support-btn.active {
          background-color: #e6efe9;
          border-color: #183f39;
        }

        /* COMPOSER */
        .sp-composer-card {
          background-color: #ffffff;
          border: 1px solid #e3e0d8;
          border-radius: 16px;
          padding: 26px 28px;
        }

        .sp-composer-card h2 {
          font-family: "Fraunces", Georgia, serif;
          font-size: 1.4rem;
          margin: 4px 0 6px;
        }

        .sp-composer-sub {
          font-size: 0.88rem;
          line-height: 1.55;
          color: #5c6e69;
          margin-bottom: 18px;
        }

        .sp-composer-form {
          display: flex;
          flex-direction: column;
          gap: 14px;
        }

        .sp-field {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .sp-field label {
          font-size: 0.84rem;
          font-weight: 600;
          color: #1c2523;
        }

        .sp-field input,
        .sp-field select,
        .sp-field textarea {
          width: 100%;
          padding: 11px 13px;
          border-radius: 10px;
          border: 1px solid #cbd5cf;
          background-color: #faf9f6;
          font-size: 0.94rem;
          color: #1c2523;
          outline: none;
          font-family: inherit;
        }

        .sp-field input:focus,
        .sp-field select:focus,
        .sp-field textarea:focus {
          border-color: #183f39;
          background-color: #ffffff;
        }

        .sp-field textarea {
          resize: vertical;
          min-height: 105px;
        }

        .sp-feedback {
          padding: 10px 12px;
          border-radius: 9px;
          background-color: #e6efe9;
          color: #183f39;
          font-size: 0.85rem;
          font-weight: 600;
        }

        .sp-guideline-note {
          margin-top: 18px;
          padding: 12px 14px;
          border-radius: 10px;
          background-color: #f3f1ec;
          font-size: 0.8rem;
          line-height: 1.55;
          color: #4e5d59;
        }

        @media (max-width: 860px) {
          .sp-comm-grid {
            grid-template-columns: 1fr;
          }

          .sp-comm-header {
            flex-direction: column;
          }
        }

        @media (max-width: 500px) {
          .sp-post-card,
          .sp-composer-card {
            padding: 20px 18px;
          }
        }
      `}</style>
    </div>
  );
};

export default Community;
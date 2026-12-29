import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import { collection, getDocs, query, where } from "firebase/firestore";
import { auth, db } from "../firebase";

export default function Mentors() {
  const navigate = useNavigate();

  const [mentors, setMentors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [expandedId, setExpandedId] = useState(null);
  const [isProvider, setIsProvider] = useState(false);

  useEffect(() => {
    const fetchMentors = async () => {
      try {
        const q = query(
          collection(db, "providers"),
          where("role", "==", "mentor"),
          where("status", "==", "approved")
        );

        const snapshot = await getDocs(q);

        const data = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));

        setMentors(data);
      } catch (error) {
        console.error("Error loading mentors:", error);
      } finally {
        setLoading(false);
      }
    };

    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      try {
        const localUser = JSON.parse(
          localStorage.getItem("swastprovaUser") || "null"
        );
        const userEmail = (
          firebaseUser?.email ||
          localUser?.email ||
          ""
        )
          .toLowerCase()
          .trim();

        if (!userEmail) {
          fetchMentors();
          return;
        }

        const pq = query(
          collection(db, "providers"),
          where("email", "==", userEmail)
        );
        const pSnap = await getDocs(pq);

        if (!pSnap.empty) {
          const provData = pSnap.docs[0].data();
          setIsProvider(true);

          // Agar user khud Mentor hai, to list na dikha kar seedha uske profile par bhej do
          if (provData.role === "mentor") {
            navigate("/provider-profile", { replace: true });
            return;
          }
        }

        fetchMentors();
      } catch (error) {
        console.error("Error checking provider status:", error);
        fetchMentors();
      }
    });

    return () => unsub();
  }, [navigate]);

  const filteredMentors = useMemo(() => {
    const q = search.toLowerCase().trim();
    if (!q) return mentors;

    return mentors.filter(
      (m) =>
        (m.name || "").toLowerCase().includes(q) ||
        (m.specialization || "").toLowerCase().includes(q) ||
        (m.bio || "").toLowerCase().includes(q)
    );
  }, [mentors, search]);

  const handleBookSession = (mentor) => {
    navigate("/book-session", {
      state: {
        providerId: mentor.id,
        providerName: mentor.name,
        providerEmail: mentor.email,
        providerRole: "mentor",
        sessionFee: mentor.fee || "500",
      },
    });
  };

  return (
    <div className="sp-mentors-page">
      {/* ================= HERO HEADER ================= */}
      <section className="sp-mentors-hero">
        <div className="sp-container sp-hero-row">
          <div className="sp-hero-copy">
            <span className="sp-pill">PEER &amp; CAREER DIRECTION</span>
            <h1>Find Mentors</h1>
            <p>
              Connect with experienced seniors and mentors who understand
              academic pressure, career confusion, and personal growth.
            </p>
          </div>

          <div className="sp-hero-cta">
            {isProvider ? (
              <button
                type="button"
                className="sp-btn-secondary"
                onClick={() => navigate("/provider-profile")}
              >
                My Profile →
              </button>
            ) : (
              <button
                type="button"
                className="sp-btn-secondary"
                onClick={() => navigate("/mentor-register")}
              >
                Register as Mentor →
              </button>
            )}
          </div>
        </div>
      </section>

      {/* ================= DIRECTORY SECTION ================= */}
      <section className="sp-mentors-body">
        <div className="sp-container">
          {/* SEARCH BAR (SHOWN WHEN MENTORS EXIST) */}
          {!loading && mentors.length > 0 && (
            <div className="sp-search-bar-wrap">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search mentors by name or specialization (e.g. Career, Tech, Academics)..."
                className="sp-search-input"
              />
              {search && (
                <button
                  type="button"
                  className="sp-clear-search"
                  onClick={() => setSearch("")}
                >
                  Clear
                </button>
              )}
            </div>
          )}

          {/* LOADING STATE */}
          {loading && (
            <div className="sp-status-card">
              <p>Loading verified mentors...</p>
            </div>
          )}

          {/* EMPTY STATE */}
          {!loading && mentors.length === 0 && (
            <div className="sp-status-card">
              <h3>No approved mentors available yet.</h3>
              <p>
                Approved mentors will appear here once verified by the
                Swastprova team.
              </p>
              {isProvider ? (
                <button
                  type="button"
                  className="sp-btn-primary"
                  onClick={() => navigate("/provider-profile")}
                >
                  View My Profile →
                </button>
              ) : (
                <button
                  type="button"
                  className="sp-btn-primary"
                  onClick={() => navigate("/mentor-register")}
                >
                  Apply to Become a Mentor →
                </button>
              )}
            </div>
          )}

          {/* NO SEARCH MATCH */}
          {!loading && mentors.length > 0 && filteredMentors.length === 0 && (
            <div className="sp-status-card">
              <h3>No mentors match "{search}"</h3>
              <p>Try searching with a different keyword or view all mentors.</p>
              <button
                type="button"
                className="sp-btn-secondary"
                onClick={() => setSearch("")}
              >
                Show All Mentors
              </button>
            </div>
          )}

          {/* LINE-BY-LINE MENTORS LIST */}
          {!loading && filteredMentors.length > 0 && (
            <div className="sp-mentor-list">
              {filteredMentors.map((mentor) => {
                const isOpen = expandedId === mentor.id;
                const initials = (mentor.name || "M")
                  .split(" ")
                  .map((n) => n[0])
                  .join("")
                  .slice(0, 2)
                  .toUpperCase();

                return (
                  <article
                    key={mentor.id}
                    className={`sp-mentor-row ${isOpen ? "open" : ""}`}
                  >
                    <div className="sp-mentor-main">
                      <div className="sp-mentor-identity">
                        <div className="sp-avatar">{initials}</div>

                        <div className="sp-mentor-info">
                          <div className="sp-mentor-badges">
                            <span className="sp-verified-tag">
                              ✓ Verified Mentor
                            </span>
                            {mentor.experience && (
                              <span className="sp-exp-tag">
                                {mentor.experience} Experience
                              </span>
                            )}
                          </div>

                          <h3>{mentor.name}</h3>

                          <p className="sp-spec">
                            <strong>Specialization:</strong>{" "}
                            {mentor.specialization || "General Guidance"}
                          </p>
                        </div>
                      </div>

                      <div className="sp-mentor-actions">
                        <div className="sp-fee-box">
                          <small>Session Fee</small>
                          <strong>₹{mentor.fee || "500"}</strong>
                        </div>

                        <button
                          type="button"
                          className="sp-btn-primary"
                          onClick={() => handleBookSession(mentor)}
                        >
                          Book Session →
                        </button>

                        {mentor.bio && (
                          <button
                            type="button"
                            className="sp-btn-seemore"
                            onClick={() =>
                              setExpandedId((prev) =>
                                prev === mentor.id ? null : mentor.id
                              )
                            }
                          >
                            {isOpen ? "Show less −" : "See more +"}
                          </button>
                        )}
                      </div>
                    </div>

                    {isOpen && mentor.bio && (
                      <div className="sp-mentor-bio-drawer">
                        <strong>About {mentor.name}</strong>
                        <p>{mentor.bio}</p>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <style>{`
        .sp-mentors-page {
          min-height: calc(100vh - 70px);
          background-color: #faf9f6;
          color: #1c2523;
        }

        .sp-container {
          width: 90%;
          max-width: 1120px;
          margin: 0 auto;
        }

        /* BUTTONS */
        .sp-btn-primary {
          padding: 12px 20px;
          border-radius: 10px;
          border: 1.5px solid #183f39;
          background-color: #183f39;
          color: #ffffff;
          font-size: 0.92rem;
          font-weight: 600;
          cursor: pointer;
          white-space: nowrap;
        }

        .sp-btn-primary:hover {
          background-color: #24574f;
        }

        .sp-btn-secondary {
          padding: 12px 20px;
          border-radius: 10px;
          border: 1.5px solid #183f39;
          background-color: #ffffff;
          color: #183f39;
          font-size: 0.92rem;
          font-weight: 600;
          cursor: pointer;
          white-space: nowrap;
        }

        .sp-btn-secondary:hover {
          background-color: #e6efe9;
        }

        .sp-btn-seemore {
          padding: 11px 16px;
          border-radius: 10px;
          border: 1px solid #d5ddd8;
          background-color: #faf9f6;
          color: #183f39;
          font-size: 0.88rem;
          font-weight: 600;
          cursor: pointer;
          white-space: nowrap;
        }

        .sp-btn-seemore:hover {
          background-color: #e6efe9;
          border-color: #183f39;
        }

        /* HERO */
        .sp-mentors-hero {
          padding: 52px 0;
          background-color: #faf9f6;
          border-bottom: 1px solid #e3e0d8;
        }

        .sp-hero-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 24px;
        }

        .sp-pill {
          display: inline-block;
          padding: 5px 13px;
          border-radius: 999px;
          background-color: #e6efe9;
          color: #183f39;
          font-size: 0.74rem;
          font-weight: 700;
          letter-spacing: 0.08em;
          margin-bottom: 12px;
        }

        .sp-hero-copy h1 {
          font-family: "Fraunces", Georgia, serif;
          font-size: clamp(2rem, 4vw, 3rem);
          color: #1c2523;
          margin-bottom: 10px;
        }

        .sp-hero-copy p {
          max-width: 580px;
          font-size: 1rem;
          line-height: 1.65;
          color: #4e5d59;
        }

        /* BODY */
        .sp-mentors-body {
          padding: 48px 0 72px;
          background-color: #f3f1ec;
          min-height: 60vh;
        }

        .sp-search-bar-wrap {
          display: flex;
          gap: 10px;
          margin-bottom: 24px;
        }

        .sp-search-input {
          flex: 1;
          padding: 13px 16px;
          border-radius: 10px;
          border: 1px solid #cbd5cf;
          background-color: #ffffff;
          font-size: 0.95rem;
          color: #1c2523;
          outline: none;
        }

        .sp-search-input:focus {
          border-color: #183f39;
        }

        .sp-clear-search {
          padding: 0 16px;
          border-radius: 10px;
          border: 1px solid #cbd5cf;
          background-color: #ffffff;
          color: #4e5d59;
          font-weight: 600;
          cursor: pointer;
        }

        .sp-status-card {
          background-color: #ffffff;
          border: 1px solid #e3e0d8;
          border-radius: 16px;
          padding: 44px 24px;
          text-align: center;
        }

        .sp-status-card h3 {
          font-family: "Fraunces", Georgia, serif;
          font-size: 1.4rem;
          margin-bottom: 8px;
        }

        .sp-status-card p {
          color: #5c6e69;
          margin-bottom: 20px;
        }

        /* MENTOR ROWS */
        .sp-mentor-list {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .sp-mentor-row {
          background-color: #ffffff;
          border: 1px solid #e3e0d8;
          border-radius: 16px;
          padding: 24px 28px;
          transition: border-color 0.2s ease, box-shadow 0.2s ease;
        }

        .sp-mentor-row:hover,
        .sp-mentor-row.open {
          border-color: #183f39;
          box-shadow: 0 8px 24px rgba(24, 63, 57, 0.06);
        }

        .sp-mentor-main {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 24px;
        }

        .sp-mentor-identity {
          display: flex;
          align-items: center;
          gap: 18px;
          min-width: 0;
        }

        .sp-avatar {
          width: 54px;
          height: 54px;
          min-width: 54px;
          border-radius: 14px;
          background-color: #183f39;
          color: #ffffff;
          font-family: "Fraunces", Georgia, serif;
          font-size: 1.2rem;
          font-weight: 600;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .sp-mentor-badges {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin-bottom: 6px;
        }

        .sp-verified-tag {
          font-size: 0.74rem;
          font-weight: 700;
          padding: 2px 9px;
          border-radius: 999px;
          background-color: #e6efe9;
          color: #183f39;
        }

        .sp-exp-tag {
          font-size: 0.74rem;
          font-weight: 600;
          padding: 2px 9px;
          border-radius: 999px;
          background-color: #f3f1ec;
          color: #4e5d59;
        }

        .sp-mentor-info h3 {
          font-family: "Fraunces", Georgia, serif;
          font-size: 1.32rem;
          color: #1c2523;
          margin-bottom: 4px;
        }

        .sp-spec {
          font-size: 0.92rem;
          color: #4e5d59;
        }

        .sp-mentor-actions {
          display: flex;
          align-items: center;
          gap: 12px;
          flex-shrink: 0;
        }

        .sp-fee-box {
          text-align: right;
          padding-right: 8px;
          border-right: 1px solid #eeece6;
        }

        .sp-fee-box small {
          display: block;
          font-size: 0.72rem;
          color: #5c6e69;
        }

        .sp-fee-box strong {
          font-size: 1.05rem;
          color: #183f39;
        }

        .sp-mentor-bio-drawer {
          margin-top: 18px;
          padding: 16px 18px;
          border-radius: 10px;
          background-color: #faf9f6;
          border: 1px solid #eae7df;
        }

        .sp-mentor-bio-drawer strong {
          display: block;
          font-size: 0.85rem;
          color: #183f39;
          margin-bottom: 6px;
        }

        .sp-mentor-bio-drawer p {
          font-size: 0.92rem;
          line-height: 1.65;
          color: #364542;
        }

        /* RESPONSIVE */
        @media (max-width: 860px) {
          .sp-mentor-main {
            flex-direction: column;
            align-items: flex-start;
          }

          .sp-mentor-actions {
            width: 100%;
            flex-wrap: wrap;
          }

          .sp-fee-box {
            text-align: left;
          }
        }

        @media (max-width: 600px) {
          .sp-container {
            width: calc(100% - 28px);
          }

          .sp-mentor-row {
            padding: 20px 18px;
          }

          .sp-hero-cta,
          .sp-hero-cta button {
            width: 100%;
          }
        }
      `}</style>
    </div>
  );
}

import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import { collection, getDocs, query, where } from "firebase/firestore";
import { auth, db } from "../firebase";

const Psychologists = () => {
  const navigate = useNavigate();

  const [psychologists, setPsychologists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [expandedId, setExpandedId] = useState(null);
  const [isProvider, setIsProvider] = useState(false);

  useEffect(() => {
    const fetchPsychologists = async () => {
      try {
        const q = query(
          collection(db, "providers"),
          where("role", "==", "psychologist"),
          where("status", "==", "approved")
        );

        const snapshot = await getDocs(q);

        const data = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));

        setPsychologists(data);
      } catch (error) {
        console.error("Error loading psychologists:", error);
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
          fetchPsychologists();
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

          // Agar user khud Psychologist hai, to list na dikha kar seedha uske profile par bhej do
          if (provData.role === "psychologist") {
            navigate("/provider-profile", { replace: true });
            return;
          }
        }

        fetchPsychologists();
      } catch (error) {
        console.error("Error checking provider status:", error);
        fetchPsychologists();
      }
    });

    return () => unsub();
  }, [navigate]);

  const filteredPsychologists = useMemo(() => {
    const q = search.toLowerCase().trim();
    if (!q) return psychologists;

    return psychologists.filter(
      (p) =>
        (p.name || "").toLowerCase().includes(q) ||
        (p.specialization || "").toLowerCase().includes(q) ||
        (p.qualification || "").toLowerCase().includes(q) ||
        (p.bio || "").toLowerCase().includes(q)
    );
  }, [psychologists, search]);

  // Book Session (Preserved exact navigation state)
  const handleBookSession = (psychologist) => {
    navigate("/book-session", {
      state: {
        providerId: psychologist.id,
        providerName: psychologist.name,
        providerEmail: psychologist.email,
        providerRole: "psychologist",
        sessionFee: psychologist.fee || "500",
      },
    });
  };

  return (
    <div className="sp-psych-page">
      {/* ================= HERO HEADER ================= */}
      <section className="sp-psych-hero">
        <div className="sp-container sp-hero-row">
          <div className="sp-hero-copy">
            <span className="sp-pill">CLINICAL &amp; EMOTIONAL CARE</span>
            <h1>Find Psychologists</h1>
            <p>
              Connect with qualified psychologists and mental health
              professionals for confidential, stigma-free 1-on-1 sessions.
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
                onClick={() => navigate("/psychologist-register")}
              >
                Register as Psychologist →
              </button>
            )}
          </div>
        </div>
      </section>

      {/* ================= DIRECTORY SECTION ================= */}
      <section className="sp-psych-body">
        <div className="sp-container">
          {/* SEARCH BAR (SHOWN WHEN PSYCHOLOGISTS EXIST) */}
          {!loading && psychologists.length > 0 && (
            <div className="sp-search-bar-wrap">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name, qualification, or specialization (e.g. Anxiety, Trauma, Counselling)..."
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
              <p>Loading verified psychologists...</p>
            </div>
          )}

          {/* EMPTY STATE */}
          {!loading && psychologists.length === 0 && (
            <div className="sp-status-card">
              <h3>No approved psychologists available yet.</h3>
              <p>
                Approved psychologists will appear here once their credentials
                are verified by the Swastprova team.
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
                  onClick={() => navigate("/psychologist-register")}
                >
                  Apply as a Psychologist →
                </button>
              )}
            </div>
          )}

          {/* NO SEARCH MATCH */}
          {!loading &&
            psychologists.length > 0 &&
            filteredPsychologists.length === 0 && (
              <div className="sp-status-card">
                <h3>No psychologists match "{search}"</h3>
                <p>
                  Try searching with a different keyword or view all
                  psychologists.
                </p>
                <button
                  type="button"
                  className="sp-btn-secondary"
                  onClick={() => setSearch("")}
                >
                  Show All Psychologists
                </button>
              </div>
            )}

          {/* LINE-BY-LINE PSYCHOLOGISTS LIST */}
          {!loading && filteredPsychologists.length > 0 && (
            <div className="sp-psych-list">
              {filteredPsychologists.map((psychologist) => {
                const isOpen = expandedId === psychologist.id;
                const initials = (psychologist.name || "P")
                  .replace(/^Dr\.?\s+/i, "")
                  .split(" ")
                  .map((n) => n[0])
                  .join("")
                  .slice(0, 2)
                  .toUpperCase();

                return (
                  <article
                    key={psychologist.id}
                    className={`sp-psych-row ${isOpen ? "open" : ""}`}
                  >
                    <div className="sp-psych-main">
                      <div className="sp-psych-identity">
                        <div className="sp-avatar">{initials}</div>

                        <div className="sp-psych-info">
                          <div className="sp-psych-badges">
                            <span className="sp-verified-tag">
                              ✓ Verified Psychologist
                            </span>
                            {psychologist.qualification && (
                              <span className="sp-qual-tag">
                                {psychologist.qualification}
                              </span>
                            )}
                            {psychologist.experience && (
                              <span className="sp-exp-tag">
                                {psychologist.experience} Experience
                              </span>
                            )}
                          </div>

                          <h3>{psychologist.name}</h3>

                          <p className="sp-spec">
                            <strong>Specialization:</strong>{" "}
                            {psychologist.specialization ||
                              "General Counselling"}
                          </p>
                        </div>
                      </div>

                      <div className="sp-psych-actions">
                        <div className="sp-fee-box">
                          <small>Session Fee</small>
                          <strong>₹{psychologist.fee || "500"}</strong>
                        </div>

                        <button
                          type="button"
                          className="sp-btn-primary"
                          onClick={() => handleBookSession(psychologist)}
                        >
                          Book Session →
                        </button>

                        {psychologist.bio && (
                          <button
                            type="button"
                            className="sp-btn-seemore"
                            onClick={() =>
                              setExpandedId((prev) =>
                                prev === psychologist.id
                                  ? null
                                  : psychologist.id
                              )
                            }
                          >
                            {isOpen ? "Show less −" : "See more +"}
                          </button>
                        )}
                      </div>
                    </div>

                    {isOpen && psychologist.bio && (
                      <div className="sp-psych-bio-drawer">
                        <strong>About {psychologist.name}</strong>
                        <p>{psychologist.bio}</p>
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
        .sp-psych-page {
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
        .sp-psych-hero {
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
        .sp-psych-body {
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

        /* PSYCHOLOGIST ROWS */
        .sp-psych-list {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .sp-psych-row {
          background-color: #ffffff;
          border: 1px solid #e3e0d8;
          border-radius: 16px;
          padding: 24px 28px;
          transition: border-color 0.2s ease, box-shadow 0.2s ease;
        }

        .sp-psych-row:hover,
        .sp-psych-row.open {
          border-color: #183f39;
          box-shadow: 0 8px 24px rgba(24, 63, 57, 0.06);
        }

        .sp-psych-main {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 24px;
        }

        .sp-psych-identity {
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

        .sp-psych-badges {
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

        .sp-qual-tag {
          font-size: 0.74rem;
          font-weight: 700;
          padding: 2px 9px;
          border-radius: 999px;
          background-color: #eef4f1;
          color: #24574f;
        }

        .sp-exp-tag {
          font-size: 0.74rem;
          font-weight: 600;
          padding: 2px 9px;
          border-radius: 999px;
          background-color: #f3f1ec;
          color: #4e5d59;
        }

        .sp-psych-info h3 {
          font-family: "Fraunces", Georgia, serif;
          font-size: 1.32rem;
          color: #1c2523;
          margin-bottom: 4px;
        }

        .sp-spec {
          font-size: 0.92rem;
          color: #4e5d59;
        }

        .sp-psych-actions {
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

        .sp-psych-bio-drawer {
          margin-top: 18px;
          padding: 16px 18px;
          border-radius: 10px;
          background-color: #faf9f6;
          border: 1px solid #eae7df;
        }

        .sp-psych-bio-drawer strong {
          display: block;
          font-size: 0.85rem;
          color: #183f39;
          margin-bottom: 6px;
        }

        .sp-psych-bio-drawer p {
          font-size: 0.92rem;
          line-height: 1.65;
          color: #364542;
        }

        /* RESPONSIVE */
        @media (max-width: 860px) {
          .sp-psych-main {
            flex-direction: column;
            align-items: flex-start;
          }

          .sp-psych-actions {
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

          .sp-psych-row {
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
};

export default Psychologists;

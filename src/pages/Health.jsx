import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

const SERVICES = [
  {
    id: "compass-ai",
    number: "01",
    title: "Life Compass AI",
    desc: "AI-powered reflection, guidance and personal support.",
    moreInfo:
      "Have a calm, private conversation anytime you feel overwhelmed, overthinking, or stuck. Get structured reflection and practical next steps in simple language.",
    path: "/LiveChat",
    tag: "AI",
  },
  {
    id: "mental-health",
    number: "02",
    title: "Mental Health",
    desc: "Learn about stress, emotions and mental well-being.",
    moreInfo:
      "Understand everyday emotional challenges, burnout signals, anxiety patterns, and healthy coping habits tailored for students and young adults.",
    path: "/mental-health",
    tag: "Wellness",
  },
  {
    id: "psychologists",
    number: "03",
    title: "Psychologists",
    desc: "Explore professional mental health support.",
    moreInfo:
      "Browse verified clinical psychologists, check their focus areas, and book confidential 1-on-1 sessions without stigma.",
    path: "/psychologists",
    tag: "Experts",
  },
  {
    id: "mentorship",
    number: "04",
    title: "Mentorship",
    desc: "Get guidance from experienced mentors.",
    moreInfo:
      "Connect with relatable seniors and career mentors who can help you navigate academic pressure, self-doubt, and life direction.",
    path: "/mentors",
    tag: "Growth",
  },
  {
    id: "progress",
    number: "05",
    title: "Progress",
    desc: "Track your personal development journey, distress trends and follow-up monitoring.",
    moreInfo:
      "Keep a clear view of your well-being check-ins over time so you can notice positive habits and early stress triggers.",
    path: "/progress",
    tag: "Track",
  },
  {
    id: "victim-dashboard",
    number: "06",
    title: "Victim Case Dashboard",
    desc: "Monitor distress level, case status, safety indicators, trends and recommended support actions.",
    moreInfo:
      "A dedicated PS-94 monitoring workspace to track ongoing support cases, safety status, and timely follow-up actions.",
    path: "/victim-case-dashboard",
    tag: "PS-94",
  },
  {
    id: "distress-prediction",
    number: "07",
    title: "Distress Prediction",
    desc: "View previous assessments, distress trends and early-warning escalation indicators.",
    moreInfo:
      "Analyzes historical check-in patterns to highlight rising distress early so human mentors or experts can step in proactively.",
    path: "/distress-prediction",
    tag: "AI Monitoring",
  },
  {
    id: "articles",
    number: "08",
    title: "Articles",
    desc: "Discover useful knowledge for everyday life.",
    moreInfo:
      "Read short, practical articles on focus, sleep hygiene, emotional resilience, and handling exam or relationship stress.",
    path: "/articles",
    tag: "Learn",
  },
  {
    id: "community",
    number: "09",
    title: "Community",
    desc: "Connect, share and learn with others.",
    moreInfo:
      "A supportive peer space where students share experiences and realize they are not alone in what they are going through.",
    path: "/community",
    tag: "Connect",
  },
  {
    id: "voice-assessment",
    number: "10",
    title: "Voice Assessment",
    desc: "Record your voice to screen stress, distress indicators and emotional patterns.",
    moreInfo:
      "Speak naturally for a short duration to receive a non-diagnostic screening summary of vocal stress and emotional cues.",
    path: "/voice-assessment",
    tag: "Voice AI",
  },
  {
    id: "protection-support",
    number: "11",
    title: "Protection Support",
    desc: "Access victim and witness protection, legal assistance, relocation and safety support.",
    moreInfo:
      "Confidential guidance and resources for individuals facing safety threats, harassment, or requiring legal and institutional protection.",
    path: "/protection-support",
    tag: "Safety",
  },
  {
    id: "emergency-support",
    number: "12",
    title: "Emergency Support",
    desc: "Immediate crisis support, emergency contacts and professional help.",
    moreInfo:
      "Instant access to verified 24/7 national crisis helplines (including Tele-MANAS 14416) and urgent intervention contacts.",
    path: "/emergency-support",
    tag: "Emergency",
  },
  {
    id: "contact",
    number: "13",
    title: "Contact",
    desc: "Have a question? Reach out to our team.",
    moreInfo:
      "Need help using Swastprova or want to partner with us? Send a message directly to the Swastprova support team.",
    path: "/contact",
    tag: "Support",
  },
];

export default function Health() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [expandedId, setExpandedId] = useState(null);

  const toggleExpand = (id) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  const filteredServices = useMemo(() => {
    const query = search.toLowerCase().trim();

    if (!query) return SERVICES;

    return SERVICES.filter((item) => {
      return (
        item.title.toLowerCase().includes(query) ||
        item.desc.toLowerCase().includes(query) ||
        item.tag.toLowerCase().includes(query)
      );
    });
  }, [search]);

  return (
    <div className="sp-health-page">
      {/* ================= HERO SECTION ================= */}
      <section className="sp-health-hero">
        <div className="sp-container">
          <div className="sp-pill">
            <span className="sp-pill-dot"></span>
            Swastprova Wellness Platform
          </div>

          <h1>
            Health <span className="sp-brand-accent">&amp; Mentorship</span>
          </h1>

          <p className="sp-health-subtitle">
            Everything you need for better mental wellness, health awareness and
            personal growth.
          </p>

          <div className="sp-hero-btns">
            <button
              className="sp-btn-primary"
              onClick={() => navigate("/LiveChat")}
            >
              Start with AI →
            </button>

            <button
              className="sp-btn-secondary"
              onClick={() => navigate("/mental-health")}
            >
              Explore Wellness
            </button>
          </div>

          {/* QUICK PILLARS STRIP */}
          <div className="sp-pillars-strip">
            <div className="sp-pillar-item">
              <span className="sp-pillar-num">01</span>
              <div>
                <strong>Mental Wellness</strong>
                <small>Understand yourself</small>
              </div>
            </div>

            <div className="sp-pillar-item">
              <span className="sp-pillar-num">02</span>
              <div>
                <strong>Voice Screening</strong>
                <small>Check distress indicators</small>
              </div>
            </div>

            <div className="sp-pillar-item">
              <span className="sp-pillar-num">03</span>
              <div>
                <strong>Safety Support</strong>
                <small>Protection &amp; assistance</small>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= SEARCH & SERVICES DIRECTORY ================= */}
      <section className="sp-directory-section">
        <div className="sp-container">
          <div className="sp-directory-header">
            <div>
              <span className="sp-eyebrow">EXPLORE SERVICES</span>
              <h2>Your wellness journey, all in one place.</h2>
              <p>
                Choose a service below or search quickly by topic. Click{" "}
                <strong>See more</strong> on any row for full details.
              </p>
            </div>

            {/* SEARCH BOX */}
            <div className="sp-search-wrap">
              <label htmlFor="health-search" className="sp-search-label">
                Find a service quickly
              </label>

              <div className="sp-search-box">
                <input
                  id="health-search"
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search Voice, Protection, Dashboard, Prediction..."
                />
                {search && (
                  <button
                    type="button"
                    className="sp-clear-btn"
                    onClick={() => setSearch("")}
                    aria-label="Clear search"
                  >
                    ✕
                  </button>
                )}
              </div>

              <div className="sp-quick-chips">
                <span>Quick:</span>
                {[
                  "Voice",
                  "Protection",
                  "Dashboard",
                  "Prediction",
                  "Progress",
                  "Psychologists",
                ].map((item) => (
                  <button
                    key={item}
                    type="button"
                    className={`sp-chip ${
                      search.toLowerCase() === item.toLowerCase() ? "active" : ""
                    }`}
                    onClick={() => setSearch(item)}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {search.trim() && (
            <div className="sp-result-banner">
              Showing <strong>{filteredServices.length}</strong> service
              {filteredServices.length !== 1 ? "s" : ""} for{" "}
              <span>"{search}"</span>
              <button type="button" onClick={() => setSearch("")}>
                Reset
              </button>
            </div>
          )}

          {filteredServices.length === 0 ? (
            <div className="sp-empty-state">
              <h3>No matching service found</h3>
              <p>
                Try searching for Voice, Protection, Progress, Psychologists,
                Dashboard, or Prediction.
              </p>
              <button
                type="button"
                className="sp-btn-primary"
                onClick={() => setSearch("")}
              >
                Show All Services
              </button>
            </div>
          ) : (
            <div className="sp-service-list">
              {filteredServices.map((item) => {
                const isOpen = expandedId === item.id;
                const badgeClass =
                  item.tag === "PS-94"
                    ? "badge-amber"
                    : item.tag === "AI Monitoring" || item.tag === "Voice AI"
                    ? "badge-teal"
                    : item.tag === "Emergency" || item.tag === "Safety"
                    ? "badge-alert"
                    : "badge-default";

                return (
                  <article
                    key={item.id}
                    className={`sp-service-item ${isOpen ? "open" : ""}`}
                  >
                    <div className="sp-service-row">
                      <div className="sp-service-info">
                        <div className="sp-service-meta">
                          <span className="sp-service-num">{item.number}</span>
                          <span className={`sp-service-badge ${badgeClass}`}>
                            {item.tag}
                          </span>
                        </div>
                        <h3>{item.title}</h3>
                        <p>{item.desc}</p>
                      </div>

                      <div className="sp-service-actions">
                        <button
                          type="button"
                          className="sp-btn-primary"
                          onClick={() => navigate(item.path)}
                        >
                          Explore →
                        </button>

                        <button
                          type="button"
                          className="sp-btn-seemore"
                          onClick={() => toggleExpand(item.id)}
                          aria-expanded={isOpen}
                        >
                          {isOpen ? "Show less −" : "See more +"}
                        </button>
                      </div>
                    </div>

                    {isOpen && (
                      <div className="sp-service-drawer">
                        <p>{item.moreInfo}</p>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* ================= FEATURED PROGRAMS (SEPARATE SECTIONS) ================= */}
      <section className="sp-programs-section">
        <div className="sp-container sp-programs-stack">
          {/* 1. VOICE ASSESSMENT */}
          <div className="sp-program-card">
            <div className="sp-program-copy">
              <span className="sp-program-tag">NEW &bull; VOICE SCREENING</span>
              <h2>Check your stress indicators through voice</h2>
              <p>
                Record a short voice sample and receive a screening summary of
                voice-related stress and distress indicators.
              </p>
            </div>
            <div className="sp-program-actions">
              <button
                className="sp-btn-primary"
                onClick={() => navigate("/voice-assessment")}
              >
                Start Voice Assessment →
              </button>
            </div>
          </div>

          {/* 2. PS-94 DYNAMIC MONITORING */}
          <div className="sp-program-card">
            <div className="sp-program-copy">
              <span className="sp-program-tag amber">
                PS-94 &bull; DYNAMIC MONITORING
              </span>
              <h2>Track distress changes and early-warning signals</h2>
              <p>
                Review previous assessments, current distress level,
                longitudinal trends and escalation indicators to support timely
                human review and intervention.
              </p>
            </div>
            <div className="sp-program-actions">
              <button
                className="sp-btn-primary"
                onClick={() => navigate("/victim-case-dashboard")}
              >
                Open Case Dashboard →
              </button>
              <button
                className="sp-btn-secondary"
                onClick={() => navigate("/distress-prediction")}
              >
                View Prediction →
              </button>
            </div>
          </div>

          {/* 3. PROTECTION SUPPORT */}
          <div className="sp-program-card">
            <div className="sp-program-copy">
              <span className="sp-program-tag safe">
                SAFETY &amp; PROTECTION
              </span>
              <h2>Need protection or assistance?</h2>
              <p>
                Find information about victim and witness protection, legal
                assistance, safe relocation, counselling and other support
                pathways.
              </p>
            </div>
            <div className="sp-program-actions">
              <button
                className="sp-btn-primary"
                onClick={() => navigate("/protection-support")}
              >
                Explore Protection Support →
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ================= BOTTOM CTA & BACK ================= */}
      <section className="sp-health-footer">
        <div className="sp-container">
          <div className="sp-cta-banner">
            <div>
              <h2>Not sure where to start?</h2>
              <p>
                Start a conversation with Life Compass AI and discover your next
                step.
              </p>
            </div>

            <div className="sp-cta-banner-btns">
              <button
                className="sp-btn-light"
                onClick={() => navigate("/LiveChat")}
              >
                Talk to Life Compass AI →
              </button>
              <button
                className="sp-btn-outline-light"
                onClick={() => navigate("/")}
              >
                ← Back to Home
              </button>
            </div>
          </div>
        </div>
      </section>

      <style>{`
        .sp-health-page {
          min-height: 100vh;
          width: 100%;
          background-color: #faf9f6;
          color: #1c2523;
          overflow-x: hidden;
        }

        .sp-container {
          width: 90%;
          max-width: 1140px;
          margin: 0 auto;
        }

        /* BUTTONS */
        .sp-btn-primary {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 12px 20px;
          border-radius: 10px;
          border: 1.5px solid #183f39;
          background-color: #183f39;
          color: #ffffff;
          font-size: 0.92rem;
          font-weight: 600;
          cursor: pointer;
          white-space: nowrap;
          transition: background-color 0.2s ease, transform 0.2s ease;
        }

        .sp-btn-primary:hover {
          background-color: #24574f;
          transform: translateY(-1px);
        }

        .sp-btn-secondary {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 12px 20px;
          border-radius: 10px;
          border: 1.5px solid #cbd5cf;
          background-color: #ffffff;
          color: #183f39;
          font-size: 0.92rem;
          font-weight: 600;
          cursor: pointer;
          white-space: nowrap;
          transition: border-color 0.2s ease, background-color 0.2s ease;
        }

        .sp-btn-secondary:hover {
          border-color: #183f39;
          background-color: #f4f7f5;
        }

        .sp-btn-seemore {
          display: inline-flex;
          align-items: center;
          justify-content: center;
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

        .sp-btn-light {
          padding: 13px 22px;
          border-radius: 10px;
          border: none;
          background-color: #ffffff;
          color: #183f39;
          font-size: 0.94rem;
          font-weight: 600;
          cursor: pointer;
          white-space: nowrap;
        }

        .sp-btn-outline-light {
          padding: 12px 20px;
          border-radius: 10px;
          border: 1px solid rgba(255, 255, 255, 0.35);
          background-color: transparent;
          color: #ffffff;
          font-size: 0.92rem;
          font-weight: 600;
          cursor: pointer;
          white-space: nowrap;
        }

        .sp-btn-outline-light:hover {
          background-color: rgba(255, 255, 255, 0.1);
        }

        /* HERO */
        .sp-health-hero {
          padding: 60px 0 64px;
          background-color: #faf9f6;
          border-bottom: 1px solid #e3e0d8;
        }

        .sp-pill {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 6px 14px;
          border-radius: 999px;
          background-color: #e6efe9;
          color: #183f39;
          font-size: 0.8rem;
          font-weight: 600;
          margin-bottom: 18px;
        }

        .sp-pill-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background-color: #183f39;
        }

        .sp-health-hero h1 {
          font-family: "Fraunces", Georgia, serif;
          font-size: clamp(2.2rem, 4.6vw, 3.5rem);
          line-height: 1.12;
          color: #1c2523;
          margin-bottom: 14px;
          letter-spacing: -0.025em;
        }

        .sp-brand-accent {
          color: #183f39;
        }

        .sp-health-subtitle {
          font-size: 1.05rem;
          line-height: 1.7;
          color: #4e5d59;
          max-width: 620px;
          margin-bottom: 26px;
        }

        .sp-hero-btns {
          display: flex;
          flex-wrap: wrap;
          gap: 12px;
          margin-bottom: 36px;
        }

        .sp-pillars-strip {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 16px;
          padding-top: 28px;
          border-top: 1px solid #e6e3db;
        }

        .sp-pillar-item {
          display: flex;
          align-items: center;
          gap: 14px;
          background-color: #ffffff;
          border: 1px solid #e3e0d8;
          border-radius: 12px;
          padding: 16px 18px;
        }

        .sp-pillar-num {
          width: 34px;
          height: 34px;
          min-width: 34px;
          border-radius: 8px;
          background-color: #e6efe9;
          color: #183f39;
          font-size: 0.82rem;
          font-weight: 700;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .sp-pillar-item strong {
          display: block;
          font-size: 0.96rem;
          color: #1c2523;
        }

        .sp-pillar-item small {
          font-size: 0.84rem;
          color: #5c6e69;
        }

        /* DIRECTORY & SEARCH */
        .sp-directory-section {
          padding: 68px 0;
          background-color: #f3f1ec;
        }

        .sp-directory-header {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 32px;
          align-items: end;
          margin-bottom: 36px;
        }

        .sp-eyebrow {
          display: block;
          font-size: 0.74rem;
          font-weight: 700;
          letter-spacing: 0.09em;
          color: #183f39;
          margin-bottom: 8px;
        }

        .sp-directory-header h2 {
          font-family: "Fraunces", Georgia, serif;
          font-size: clamp(1.7rem, 3vw, 2.35rem);
          line-height: 1.2;
          color: #1c2523;
          margin-bottom: 10px;
        }

        .sp-directory-header p {
          font-size: 0.98rem;
          line-height: 1.65;
          color: #4e5d59;
        }

        .sp-search-wrap {
          background-color: #ffffff;
          border: 1px solid #e3e0d8;
          border-radius: 14px;
          padding: 18px;
        }

        .sp-search-label {
          display: block;
          font-size: 0.84rem;
          font-weight: 600;
          color: #1c2523;
          margin-bottom: 8px;
        }

        .sp-search-box {
          position: relative;
          display: flex;
          align-items: center;
        }

        .sp-search-box input {
          width: 100%;
          padding: 12px 40px 12px 14px;
          border-radius: 9px;
          border: 1px solid #cbd5cf;
          background-color: #faf9f6;
          font-size: 0.94rem;
          color: #1c2523;
          outline: none;
        }

        .sp-search-box input:focus {
          border-color: #183f39;
          background-color: #ffffff;
        }

        .sp-clear-btn {
          position: absolute;
          right: 10px;
          width: 26px;
          height: 26px;
          border-radius: 50%;
          border: none;
          background-color: #e6efe9;
          color: #183f39;
          font-size: 0.8rem;
          font-weight: 700;
          cursor: pointer;
        }

        .sp-quick-chips {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 6px;
          margin-top: 10px;
        }

        .sp-quick-chips span {
          font-size: 0.78rem;
          font-weight: 600;
          color: #5c6e69;
          margin-right: 4px;
        }

        .sp-chip {
          padding: 5px 11px;
          border-radius: 999px;
          border: 1px solid #d5ddd8;
          background-color: #faf9f6;
          color: #183f39;
          font-size: 0.78rem;
          font-weight: 600;
          cursor: pointer;
        }

        .sp-chip:hover,
        .sp-chip.active {
          background-color: #183f39;
          border-color: #183f39;
          color: #ffffff;
        }

        .sp-result-banner {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 12px 16px;
          margin-bottom: 18px;
          border-radius: 10px;
          background-color: #e6efe9;
          color: #183f39;
          font-size: 0.9rem;
        }

        .sp-result-banner span {
          font-weight: 700;
        }

        .sp-result-banner button {
          margin-left: auto;
          border: none;
          background: transparent;
          color: #183f39;
          font-weight: 700;
          text-decoration: underline;
          cursor: pointer;
        }

        .sp-empty-state {
          text-align: center;
          padding: 48px 20px;
          background-color: #ffffff;
          border: 1px solid #e3e0d8;
          border-radius: 16px;
        }

        .sp-empty-state h3 {
          font-size: 1.35rem;
          margin-bottom: 8px;
        }

        .sp-empty-state p {
          color: #5c6e69;
          margin-bottom: 18px;
        }

        /* LINE-BY-LINE SERVICE ITEMS */
        .sp-service-list {
          display: flex;
          flex-direction: column;
          gap: 14px;
        }

        .sp-service-item {
          background-color: #ffffff;
          border: 1px solid #e3e0d8;
          border-radius: 14px;
          padding: 22px 26px;
          transition: border-color 0.2s ease, box-shadow 0.2s ease;
        }

        .sp-service-item:hover,
        .sp-service-item.open {
          border-color: #183f39;
          box-shadow: 0 6px 20px rgba(24, 63, 57, 0.05);
        }

        .sp-service-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 24px;
        }

        .sp-service-info {
          flex: 1;
          min-width: 0;
        }

        .sp-service-meta {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 8px;
        }

        .sp-service-num {
          font-size: 0.76rem;
          font-weight: 700;
          color: #183f39;
          background-color: #e6efe9;
          padding: 2px 8px;
          border-radius: 5px;
        }

        .sp-service-badge {
          font-size: 0.73rem;
          font-weight: 700;
          padding: 2px 10px;
          border-radius: 999px;
        }

        .badge-default {
          background-color: #f3f1ec;
          color: #4e5d59;
        }

        .badge-teal {
          background-color: #e6efe9;
          color: #183f39;
        }

        .badge-amber {
          background-color: #fef3c7;
          color: #92400e;
        }

        .badge-alert {
          background-color: #fee2e2;
          color: #991b1b;
        }

        .sp-service-info h3 {
          font-family: "Fraunces", Georgia, serif;
          font-size: 1.28rem;
          color: #1c2523;
          margin-bottom: 5px;
        }

        .sp-service-info p {
          font-size: 0.94rem;
          line-height: 1.6;
          color: #4e5d59;
        }

        .sp-service-actions {
          display: flex;
          align-items: center;
          gap: 10px;
          flex-shrink: 0;
        }

        .sp-service-drawer {
          margin-top: 16px;
          padding: 16px 18px;
          border-radius: 10px;
          background-color: #faf9f6;
          border: 1px solid #eae7df;
        }

        .sp-service-drawer p {
          font-size: 0.92rem;
          line-height: 1.65;
          color: #364542;
        }

        /* FEATURED PROGRAMS */
        .sp-programs-section {
          padding: 68px 0;
          background-color: #faf9f6;
          border-top: 1px solid #e3e0d8;
        }

        .sp-programs-stack {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .sp-program-card {
          background-color: #ffffff;
          border: 1px solid #e3e0d8;
          border-radius: 16px;
          padding: 30px 32px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 28px;
        }

        .sp-program-copy {
          max-width: 660px;
        }

        .sp-program-tag {
          display: inline-block;
          font-size: 0.72rem;
          font-weight: 700;
          letter-spacing: 0.08em;
          color: #183f39;
          background-color: #e6efe9;
          padding: 4px 10px;
          border-radius: 6px;
          margin-bottom: 10px;
        }

        .sp-program-tag.amber {
          background-color: #fef3c7;
          color: #92400e;
        }

        .sp-program-tag.safe {
          background-color: #e0f2fe;
          color: #075985;
        }

        .sp-program-copy h2 {
          font-family: "Fraunces", Georgia, serif;
          font-size: clamp(1.35rem, 2.5vw, 1.75rem);
          color: #1c2523;
          margin-bottom: 8px;
        }

        .sp-program-copy p {
          font-size: 0.95rem;
          line-height: 1.65;
          color: #4e5d59;
        }

        .sp-program-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
          flex-shrink: 0;
        }

        /* FOOTER CTA */
        .sp-health-footer {
          padding: 0 0 72px;
          background-color: #faf9f6;
        }

        .sp-cta-banner {
          background-color: #183f39;
          color: #ffffff;
          border-radius: 18px;
          padding: 34px 36px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 24px;
        }

        .sp-cta-banner h2 {
          font-family: "Fraunces", Georgia, serif;
          font-size: 1.65rem;
          color: #ffffff;
          margin-bottom: 6px;
        }

        .sp-cta-banner p {
          color: #d6e4de;
          font-size: 0.96rem;
        }

        .sp-cta-banner-btns {
          display: flex;
          flex-wrap: wrap;
          gap: 12px;
        }

        /* RESPONSIVE */
        @media (max-width: 960px) {
          .sp-pillars-strip {
            grid-template-columns: 1fr;
          }

          .sp-directory-header {
            grid-template-columns: 1fr;
            gap: 22px;
          }

          .sp-service-row,
          .sp-program-card,
          .sp-cta-banner {
            flex-direction: column;
            align-items: flex-start;
          }

          .sp-service-actions,
          .sp-program-actions,
          .sp-cta-banner-btns {
            width: 100%;
          }
        }

        @media (max-width: 600px) {
          .sp-container {
            width: calc(100% - 28px);
          }

          .sp-service-item,
          .sp-program-card,
          .sp-cta-banner {
            padding: 20px 18px;
          }

          .sp-service-actions {
            display: grid;
            grid-template-columns: 1fr auto;
          }

          .sp-program-actions button,
          .sp-cta-banner-btns button {
            width: 100%;
          }
        }
      `}</style>
    </div>
  );
}
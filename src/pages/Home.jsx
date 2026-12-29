import { useState } from "react";
import { useNavigate } from "react-router-dom";

const SUPPORT_SECTIONS = [
  {
    id: "ai-compass",
    number: "01",
    tag: "AI GUIDANCE",
    title: "Swastprova AI",
    summary:
      "A calm, private space to untangle late-night overthinking, exam stress, and everyday confusion through thoughtful conversation.",
    buttonText: "Open AI Chat",
    route: "/livechat",
    details: {
      whoIsItFor:
        "Students feeling overwhelmed, lonely, or stuck in repetitive thoughts who want immediate, judgment-free reflection.",
      howItWorks:
        "Share what is on your mind in simple English or Hinglish. Swastprova AI helps organize your thoughts, suggests grounding exercises, and guides you toward practical next steps.",
      highlights: [
        "Available 24/7 with zero waiting time",
        "Non-diagnostic, supportive, and strictly private",
        "Automatically suggests human help if distress feels heavy",
      ],
    },
  },
  {
    id: "assessment",
    number: "02",
    tag: "SELF-REFLECTION",
    title: "Stress & Trauma Check-In",
    summary:
      "Understand your current emotional load with a structured, easy-to-answer self-reflection check-in designed for young minds.",
    buttonText: "Start Check-In",
    route: "/assessment",
    details: {
      whoIsItFor:
        "Anyone unsure whether what they are experiencing is everyday academic pressure, burnout, or deeper emotional strain.",
      howItWorks:
        "Answer simple, relatable questions about your sleep, focus, mood, and stress triggers. Receive a clear summary of your current state and recommended support paths.",
      highlights: [
        "Takes less than 3 minutes to complete",
        "Clear, plain-language insights without medical jargon",
        "Option to try Voice Assessment as well",
      ],
    },
  },
  {
    id: "psychologists",
    number: "03",
    tag: "PROFESSIONAL CARE",
    title: "Verified Psychologists",
    summary:
      "Connect one-on-one with qualified mental health professionals in a confidential, stigma-free environment.",
    buttonText: "Explore Psychologists",
    route: "/psychologists",
    details: {
      whoIsItFor:
        "Students and young adults dealing with persistent anxiety, emotional trauma, grief, or situations where AI guidance is not enough.",
      howItWorks:
        "Browse verified psychologist profiles, check their specialization areas, and book a private session at a time that fits your schedule.",
      highlights: [
        "Admin-verified credentials and qualifications",
        "Confidential 1-on-1 online sessions",
        "Transparent booking with no awkward phone calls",
      ],
    },
  },
  {
    id: "mentors",
    number: "04",
    tag: "PEER & CAREER DIRECTION",
    title: "Student & Career Mentors",
    summary:
      "Talk to relatable seniors and mentors who understand college pressure, career doubt, and finding your footing.",
    buttonText: "Meet Mentors",
    route: "/mentors",
    details: {
      whoIsItFor:
        "Students facing fear of failure, lack of direction, hostel homesickness, or difficult academic decisions.",
      howItWorks:
        "Select a mentor whose journey resonates with yours and have a grounded, practical conversation about how they navigated similar phases.",
      highlights: [
        "Real-world advice from experienced peers and seniors",
        "Focused on clarity, habits, and confidence building",
        "Simple, supportive, and approachable format",
      ],
    },
  },
  {
    id: "health-library",
    number: "05",
    tag: "WELL-BEING LIBRARY",
    title: "Mental & Holistic Health Guides",
    summary:
      "Practical, easy-to-read articles and daily tools on sleep hygiene, burnout recovery, emotional balance, and focus.",
    buttonText: "Explore Health",
    route: "/health",
    details: {
      whoIsItFor:
        "Learners who prefer reading, self-paced habit building, and understanding how daily routines affect mental health.",
      howItWorks:
        "Explore curated articles, track your well-being progress over time, and build small sustainable routines.",
      highlights: [
        "Actionable guides written in simple language",
        "Covers both mind and physical lifestyle habits",
        "Integrated with your personal Progress Tracker",
      ],
    },
  },
  {
    id: "emergency",
    number: "06",
    tag: "IMMEDIATE SAFETY NET",
    title: "Emergency & Protection Support",
    summary:
      "Direct access to verified 24/7 national crisis helplines, distress monitoring, and confidential victim support.",
    buttonText: "View Emergency Help",
    route: "/emergency-support",
    details: {
      whoIsItFor:
        "Anyone in acute emotional distress, facing harassment/safety threats, or needing immediate human intervention.",
      howItWorks:
        "One-tap access to official Indian mental health helplines (including Tele-MANAS 14416) and confidential protection resources.",
      highlights: [
        "Direct toll-free helpline numbers ready to call",
        "Dedicated Protection & Case Support dashboard",
        "Zero login barrier for emergency resources",
      ],
    },
  },
];

export default function Home() {
  const navigate = useNavigate();

  const [expandedId, setExpandedId] = useState(null);
  const [micLaunching, setMicLaunching] = useState(false);

  const [showAdminLogin, setShowAdminLogin] = useState(false);
  const [adminId, setAdminId] = useState("");
  const [adminPassword, setAdminPassword] = useState("");
  const [adminError, setAdminError] = useState("");

  const toggleExpand = (id) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  const handleVoiceMicClick = () => {
    if (micLaunching) return;
    setMicLaunching(true);
    setTimeout(() => {
      navigate("/voice-assessment");
    }, 850);
  };

  const handleAdminLogin = () => {
    if (adminId === "admin" && adminPassword === "Swastprova@123") {
      setAdminError("");
      setShowAdminLogin(false);
      navigate("/admin-dashboard");
    } else {
      setAdminError("Invalid Admin ID or Password");
    }
  };

  return (
    <div className="sp-home">
      {/* ================= VOICE ASSESSMENT FLASH OVERLAY ================= */}
      {micLaunching && (
        <div className="sp-voice-flash-overlay" aria-live="polite">
          <div className="sp-voice-flash-mic">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
              <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
              <line x1="12" x2="12" y1="19" y2="22" />
            </svg>
          </div>
          <span className="sp-voice-flash-text">Opening Voice Assessment...</span>
        </div>
      )}

      {/* ================= FLOATING RED-GREEN MIC BUTTON ================= */}
      <button
        type="button"
        className="sp-mic-fab"
        onClick={handleVoiceMicClick}
        aria-label="Open Voice Assessment"
        title="Voice Assessment"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
          <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
          <line x1="12" x2="12" y1="19" y2="22" />
        </svg>
      </button>

      {/* ================= ADMIN PORTAL TRIGGER ================= */}
      <button
        className="sp-admin-trigger"
        onClick={() => {
          setShowAdminLogin(true);
          setAdminError("");
        }}
      >
        Admin Portal
      </button>

      {/* ================= ADMIN LOGIN MODAL ================= */}
      {showAdminLogin && (
        <div className="sp-modal-overlay">
          <div className="sp-modal-box">
            <button
              className="sp-modal-close"
              onClick={() => setShowAdminLogin(false)}
              aria-label="Close modal"
            >
              ×
            </button>

            <span className="sp-modal-tag">STAFF ACCESS</span>
            <h2>Admin Approval</h2>
            <p>Sign in to review mentor and psychologist verifications.</p>

            <input
              type="text"
              placeholder="Admin ID"
              value={adminId}
              onChange={(e) => setAdminId(e.target.value)}
            />

            <input
              type="password"
              placeholder="Password"
              value={adminPassword}
              onChange={(e) => setAdminPassword(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleAdminLogin();
              }}
            />

            {adminError && <div className="sp-modal-error">{adminError}</div>}

            <button className="sp-btn-primary w-full" onClick={handleAdminLogin}>
              Continue to Dashboard →
            </button>
          </div>
        </div>
      )}

      {/* ================= HERO SECTION ================= */}
      <section className="sp-hero">
        <div className="sp-container sp-hero-grid">
          <div className="sp-hero-left">
            <div className="sp-pill">
              <span className="sp-pill-dot"></span>
              Swastprova AI &bull; Health &amp; Personal Growth
            </div>

            <h1>
              Your Mind.
              <br />
              <span className="sp-highlight-text">Your Health.</span>
              <br />
              Your Future.
            </h1>

            <p className="sp-hero-subtitle">
              Mental Health &bull; Mentorship &bull; Swastprova AI
            </p>

            <p className="sp-hero-desc">
              Swastprova helps you understand yourself, improve your well-being,
              and move forward with the right guidance — because no one should
              have to figure everything out alone.
            </p>

            <div className="sp-hero-actions">
              <button
                className="sp-btn-primary"
                onClick={() => navigate("/assessment")}
              >
                Stress &amp; Trauma Assessment →
              </button>

              <button
                className="sp-btn-secondary"
                onClick={() => navigate("/health")}
              >
                Explore Health
              </button>
            </div>

            <div className="sp-hero-trust">
              <span>✓ Simple</span>
              <span>✓ Supportive</span>
              <span>✓ Accessible</span>
            </div>
          </div>

          <div className="sp-hero-right">
            <div className="sp-pathway-box">
              <span className="sp-eyebrow-small">HOW IT WORKS</span>
              <h3>Support at your own pace</h3>

              <div
                className="sp-pathway-step"
                onClick={() => navigate("/assessment")}
              >
                <div className="sp-step-badge">1</div>
                <div>
                  <strong>Reflect privately</strong>
                  <p>Check in with Swastprova AI or stress assessment.</p>
                </div>
              </div>

              <div
                className="sp-pathway-step"
                onClick={() => navigate("/mentors")}
              >
                <div className="sp-step-badge">2</div>
                <div>
                  <strong>Find direction</strong>
                  <p>Talk with student mentors who understand your journey.</p>
                </div>
              </div>

              <div
                className="sp-pathway-step last"
                onClick={() => navigate("/psychologists")}
              >
                <div className="sp-step-badge">3</div>
                <div>
                  <strong>Get professional care</strong>
                  <p>Book confidential 1-on-1 sessions with psychologists.</p>
                </div>
              </div>

              <div className="sp-crisis-bar">
                <span>Need urgent help right now?</span>
                <button onClick={() => navigate("/emergency-support")}>
                  Helplines →
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= LINE-BY-LINE SERVICES SECTION ================= */}
      <section className="sp-services-section">
        <div className="sp-container">
          <div className="sp-section-intro">
            <span className="sp-eyebrow-small">WHAT WE OFFER</span>
            <h2>Everything you need to move forward.</h2>
            <p>
              One platform for mental wellness, health awareness, and personal
              growth. Jump straight in with the button, or click{" "}
              <strong>See more</strong> to read the full details.
            </p>
          </div>

          <div className="sp-rows-wrapper">
            {SUPPORT_SECTIONS.map((item) => {
              const isOpen = expandedId === item.id;

              return (
                <article
                  key={item.id}
                  className={`sp-service-row ${isOpen ? "expanded" : ""}`}
                >
                  <div className="sp-row-main">
                    <div className="sp-row-info">
                      <div className="sp-row-meta">
                        <span className="sp-row-num">{item.number}</span>
                        <span className="sp-row-tag">{item.tag}</span>
                      </div>

                      <h3>{item.title}</h3>
                      <p>{item.summary}</p>
                    </div>

                    <div className="sp-row-actions">
                      <button
                        className="sp-btn-primary sp-row-cta"
                        onClick={() => navigate(item.route)}
                      >
                        {item.buttonText} →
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
                    <div className="sp-row-details">
                      <div className="sp-detail-grid">
                        <div className="sp-detail-block">
                          <h4>Who is this for?</h4>
                          <p>{item.details.whoIsItFor}</p>
                        </div>

                        <div className="sp-detail-block">
                          <h4>How it helps you</h4>
                          <p>{item.details.howItWorks}</p>
                        </div>

                        <div className="sp-detail-block">
                          <h4>Key highlights</h4>
                          <ul>
                            {item.details.highlights.map((point, index) => (
                              <li key={index}>{point}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================= RESPONSIBLE CARE DISCLAIMER ================= */}
      <section className="sp-disclaimer-wrap">
        <div className="sp-container">
          <div className="sp-disclaimer-card">
            <div className="sp-disclaimer-copy">
              <h3>A safe, responsible space — not a medical diagnosis tool</h3>
              <p>
                Swastprova provides emotional guidance, peer mentorship, and
                access to qualified professionals. Swastprova AI does not
                diagnose medical or psychiatric conditions. In a crisis, please
                call <strong>Tele-MANAS (14416)</strong> or local emergency
                services immediately.
              </p>
            </div>
            <button
              className="sp-btn-light"
              onClick={() => navigate("/emergency-support")}
            >
              Emergency Helplines →
            </button>
          </div>
        </div>
      </section>

      {/* ================= RESPONSIVE STYLES ================= */}
      <style>{`
        .sp-home {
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

        /* FLOATING RED-GREEN MIC BUTTON */
        .sp-mic-fab {
          position: fixed;
          right: 20px;
          bottom: 66px;
          z-index: 1000;
          width: 58px;
          height: 58px;
          border-radius: 50%;
          border: 2px solid #ffffff;
          background: linear-gradient(135deg, #dc2626 0%, #15803d 100%);
          color: #ffffff;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          box-shadow: 0 8px 24px rgba(220, 38, 38, 0.35), 0 0 0 0 rgba(21, 128, 61, 0.5);
          animation: spMicPulse 2s infinite;
          transition: transform 0.2s ease;
        }

        .sp-mic-fab svg {
          width: 26px;
          height: 26px;
        }

        .sp-mic-fab:hover {
          transform: scale(1.1);
        }

        @keyframes spMicPulse {
          0% {
            box-shadow: 0 8px 22px rgba(220, 38, 38, 0.35), 0 0 0 0 rgba(22, 163, 74, 0.55);
          }
          50% {
            box-shadow: 0 8px 26px rgba(22, 163, 74, 0.45), 0 0 0 12px rgba(220, 38, 38, 0);
          }
          100% {
            box-shadow: 0 8px 22px rgba(220, 38, 38, 0.35), 0 0 0 0 rgba(22, 163, 74, 0);
          }
        }

        /* FULLSCREEN WHITE FLASH OVERLAY ON MIC CLICK */
        .sp-voice-flash-overlay {
          position: fixed;
          inset: 0;
          z-index: 5000;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 18px;
          background: rgba(255, 255, 255, 0.2);
          animation: spWhiteFlash 0.85s ease forwards;
        }

        .sp-voice-flash-mic {
          width: 96px;
          height: 96px;
          border-radius: 50%;
          background: linear-gradient(135deg, #dc2626 0%, #15803d 100%);
          color: #ffffff;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 16px 40px rgba(220, 38, 38, 0.35);
          animation: spMicZoom 0.85s ease forwards;
        }

        .sp-voice-flash-mic svg {
          width: 46px;
          height: 46px;
        }

        .sp-voice-flash-text {
          font-size: 1.05rem;
          font-weight: 700;
          color: #183f39;
          letter-spacing: 0.01em;
        }

        @keyframes spMicZoom {
          0% {
            transform: scale(0.7);
          }
          45% {
            transform: scale(1.65);
          }
          100% {
            transform: scale(2.1);
            opacity: 0.15;
          }
        }

        @keyframes spWhiteFlash {
          0% {
            background-color: rgba(255, 255, 255, 0.25);
          }
          55% {
            background-color: rgba(255, 255, 255, 0.92);
          }
          100% {
            background-color: #ffffff;
          }
        }

        /* BUTTONS */
        .sp-btn-primary {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 13px 22px;
          border-radius: 10px;
          border: 1.5px solid #183f39;
          background-color: #183f39;
          color: #ffffff;
          font-size: 0.94rem;
          font-weight: 600;
          cursor: pointer;
          white-space: nowrap;
          transition: background-color 0.2s ease, transform 0.2s ease;
        }

        .sp-btn-primary:hover {
          background-color: #24574f;
          transform: translateY(-1px);
        }

        .sp-btn-primary.w-full {
          width: 100%;
        }

        .sp-btn-secondary {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          padding: 13px 22px;
          border-radius: 10px;
          border: 1.5px solid #cbd5cf;
          background-color: #ffffff;
          color: #183f39;
          font-size: 0.94rem;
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
          padding: 11px 18px;
          border-radius: 10px;
          border: 1px solid #d5ddd8;
          background-color: #faf9f6;
          color: #183f39;
          font-size: 0.88rem;
          font-weight: 600;
          cursor: pointer;
          white-space: nowrap;
          transition: all 0.2s ease;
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

        /* HERO SECTION */
        .sp-hero {
          padding: 64px 0 76px;
          background-color: #faf9f6;
          border-bottom: 1px solid #e3e0d8;
        }

        .sp-hero-grid {
          display: grid;
          grid-template-columns: 1.25fr 0.95fr;
          gap: 44px;
          align-items: center;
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
          margin-bottom: 20px;
        }

        .sp-pill-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background-color: #183f39;
        }

        .sp-hero-left h1 {
          font-family: "Fraunces", Georgia, serif;
          font-size: clamp(2.35rem, 4.8vw, 3.65rem);
          line-height: 1.1;
          color: #1c2523;
          margin-bottom: 16px;
          letter-spacing: -0.025em;
        }

        .sp-highlight-text {
          color: #183f39;
        }

        .sp-hero-subtitle {
          font-size: 1.05rem;
          font-weight: 700;
          color: #183f39;
          letter-spacing: 0.01em;
          margin-bottom: 14px;
        }

        .sp-hero-desc {
          font-size: 1.02rem;
          line-height: 1.75;
          color: #4e5d59;
          margin-bottom: 28px;
          max-width: 560px;
        }

        .sp-hero-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 12px;
          margin-bottom: 24px;
        }

        .sp-hero-trust {
          display: flex;
          flex-wrap: wrap;
          gap: 18px;
          font-size: 0.88rem;
          font-weight: 600;
          color: #5c6e69;
        }

        /* RIGHT PATHWAY CARD */
        .sp-pathway-box {
          background-color: #ffffff;
          border: 1px solid #e3e0d8;
          border-radius: 18px;
          padding: 26px;
          box-shadow: 0 8px 26px rgba(24, 63, 57, 0.05);
        }

        .sp-eyebrow-small {
          display: block;
          font-size: 0.72rem;
          font-weight: 700;
          letter-spacing: 0.09em;
          color: #2c6e62;
          margin-bottom: 6px;
        }

        .sp-pathway-box h3 {
          font-family: "Fraunces", Georgia, serif;
          font-size: 1.35rem;
          color: #1c2523;
          margin-bottom: 18px;
          padding-bottom: 14px;
          border-bottom: 1px solid #eeece6;
        }

        .sp-pathway-step {
          display: flex;
          align-items: flex-start;
          gap: 14px;
          padding-bottom: 14px;
          margin-bottom: 14px;
          border-bottom: 1px solid #f2f0ea;
          cursor: pointer;
        }

        .sp-pathway-step.last {
          border-bottom: none;
          margin-bottom: 0;
          padding-bottom: 4px;
        }

        .sp-step-badge {
          width: 30px;
          height: 30px;
          min-width: 30px;
          border-radius: 8px;
          background-color: #e6efe9;
          color: #183f39;
          font-size: 0.82rem;
          font-weight: 700;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-top: 2px;
        }

        .sp-pathway-step strong {
          display: block;
          font-size: 0.96rem;
          color: #1c2523;
          margin-bottom: 2px;
        }

        .sp-pathway-step p {
          font-size: 0.86rem;
          line-height: 1.5;
          color: #5c6e69;
        }

        .sp-crisis-bar {
          margin-top: 18px;
          padding: 11px 14px;
          border-radius: 10px;
          background-color: #fdf4f2;
          border: 1px solid #f5d6ce;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          font-size: 0.83rem;
          color: #7c2d12;
          font-weight: 500;
        }

        .sp-crisis-bar button {
          border: none;
          background: transparent;
          color: #b9381c;
          font-weight: 700;
          font-size: 0.83rem;
          cursor: pointer;
        }

        /* LINE-BY-LINE SERVICES SECTION */
        .sp-services-section {
          padding: 76px 0;
          background-color: #f3f1ec;
        }

        .sp-section-intro {
          max-width: 680px;
          margin-bottom: 40px;
        }

        .sp-section-intro h2 {
          font-family: "Fraunces", Georgia, serif;
          font-size: clamp(1.75rem, 3.2vw, 2.45rem);
          line-height: 1.2;
          color: #1c2523;
          margin-bottom: 12px;
        }

        .sp-section-intro p {
          font-size: 1rem;
          line-height: 1.7;
          color: #4e5d59;
        }

        .sp-rows-wrapper {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .sp-service-row {
          background-color: #ffffff;
          border: 1px solid #e3e0d8;
          border-radius: 16px;
          padding: 26px 28px;
          transition: border-color 0.2s ease, box-shadow 0.2s ease;
        }

        .sp-service-row:hover,
        .sp-service-row.expanded {
          border-color: #183f39;
          box-shadow: 0 8px 24px rgba(24, 63, 57, 0.06);
        }

        .sp-row-main {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 28px;
        }

        .sp-row-info {
          flex: 1;
          min-width: 0;
        }

        .sp-row-meta {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 10px;
        }

        .sp-row-num {
          font-size: 0.78rem;
          font-weight: 700;
          color: #183f39;
          background-color: #e6efe9;
          padding: 3px 9px;
          border-radius: 6px;
        }

        .sp-row-tag {
          font-size: 0.74rem;
          font-weight: 700;
          letter-spacing: 0.07em;
          color: #5c6e69;
        }

        .sp-row-info h3 {
          font-family: "Fraunces", Georgia, serif;
          font-size: 1.38rem;
          color: #1c2523;
          margin-bottom: 8px;
        }

        .sp-row-info p {
          font-size: 0.96rem;
          line-height: 1.65;
          color: #4e5d59;
          max-width: 650px;
        }

        .sp-row-actions {
          display: flex;
          align-items: center;
          gap: 10px;
          flex-shrink: 0;
        }

        /* EXPANDED SEE MORE PANEL */
        .sp-row-details {
          margin-top: 22px;
          padding-top: 22px;
          border-top: 1px solid #ece9e1;
          animation: fadeInRow 0.22s ease;
        }

        @keyframes fadeInRow {
          from {
            opacity: 0;
            transform: translateY(-4px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .sp-detail-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 20px;
        }

        .sp-detail-block {
          background-color: #faf9f6;
          border: 1px solid #eae7df;
          border-radius: 12px;
          padding: 18px;
        }

        .sp-detail-block h4 {
          font-family: "Inter", sans-serif;
          font-size: 0.84rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          color: #183f39;
          margin-bottom: 8px;
        }

        .sp-detail-block p {
          font-size: 0.9rem;
          line-height: 1.6;
          color: #4e5d59;
        }

        .sp-detail-block ul {
          padding-left: 18px;
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .sp-detail-block li {
          font-size: 0.89rem;
          line-height: 1.5;
          color: #364542;
        }

        /* DISCLAIMER */
        .sp-disclaimer-wrap {
          padding: 60px 0 72px;
          background-color: #faf9f6;
          border-top: 1px solid #e3e0d8;
        }

        .sp-disclaimer-card {
          background-color: #183f39;
          color: #ffffff;
          border-radius: 18px;
          padding: 32px 36px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 24px;
        }

        .sp-disclaimer-copy h3 {
          font-family: "Fraunces", Georgia, serif;
          font-size: 1.35rem;
          color: #ffffff;
          margin-bottom: 8px;
        }

        .sp-disclaimer-copy p {
          font-size: 0.94rem;
          line-height: 1.65;
          color: #d6e4de;
          max-width: 680px;
        }

        .sp-disclaimer-copy strong {
          color: #ffffff;
        }

        /* ADMIN MODAL & TRIGGER */
        .sp-admin-trigger {
          position: fixed;
          bottom: 20px;
          right: 20px;
          z-index: 999;
          padding: 8px 14px;
          border-radius: 8px;
          border: 1px solid #d5ddd8;
          background-color: #ffffff;
          color: #4e5d59;
          font-size: 0.78rem;
          font-weight: 600;
          cursor: pointer;
          box-shadow: 0 4px 12px rgba(24, 63, 57, 0.08);
        }

        .sp-modal-overlay {
          position: fixed;
          inset: 0;
          z-index: 2000;
          background-color: rgba(24, 37, 35, 0.52);
          backdrop-filter: blur(4px);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 16px;
        }

        .sp-modal-box {
          position: relative;
          width: 100%;
          max-width: 400px;
          background-color: #ffffff;
          border: 1px solid #e3e0d8;
          border-radius: 16px;
          padding: 32px 28px;
          box-shadow: 0 20px 50px rgba(24, 63, 57, 0.16);
        }

        .sp-modal-close {
          position: absolute;
          top: 12px;
          right: 16px;
          border: none;
          background: transparent;
          font-size: 24px;
          color: #5c6e69;
          cursor: pointer;
        }

        .sp-modal-tag {
          display: block;
          text-align: center;
          font-size: 0.72rem;
          font-weight: 700;
          letter-spacing: 0.08em;
          color: #183f39;
          margin-bottom: 6px;
        }

        .sp-modal-box h2 {
          text-align: center;
          font-size: 1.5rem;
          margin-bottom: 6px;
        }

        .sp-modal-box p {
          text-align: center;
          font-size: 0.88rem;
          color: #5c6e69;
          margin-bottom: 20px;
        }

        .sp-modal-box input {
          width: 100%;
          padding: 12px 14px;
          margin-bottom: 12px;
          border-radius: 9px;
          border: 1px solid #d5ddd8;
          background-color: #faf9f6;
          font-size: 0.94rem;
          outline: none;
        }

        .sp-modal-error {
          color: #b91c1c;
          font-size: 0.84rem;
          font-weight: 500;
          margin-bottom: 12px;
        }

        /* ================= RESPONSIVE MEDIA QUERIES ================= */
        @media (max-width: 960px) {
          .sp-hero-grid {
            grid-template-columns: 1fr;
            gap: 32px;
          }

          .sp-row-main {
            flex-direction: column;
            align-items: flex-start;
            gap: 18px;
          }

          .sp-row-actions {
            width: 100%;
            flex-wrap: wrap;
          }

          .sp-detail-grid {
            grid-template-columns: 1fr;
            gap: 14px;
          }

          .sp-disclaimer-card {
            flex-direction: column;
            align-items: flex-start;
            padding: 26px 24px;
          }
        }

        @media (max-width: 600px) {
          .sp-container {
            width: calc(100% - 28px);
          }

          .sp-hero {
            padding: 42px 0 54px;
          }

          .sp-hero-actions {
            flex-direction: column;
            width: 100%;
          }

          .sp-hero-actions button {
            width: 100%;
          }

          .sp-services-section {
            padding: 52px 0;
          }

          .sp-service-row {
            padding: 20px 18px;
          }

          .sp-row-actions {
            display: grid;
            grid-template-columns: 1fr auto;
            width: 100%;
          }

          .sp-row-cta {
            width: 100%;
          }

          .sp-btn-light {
            width: 100%;
          }
        }
      `}</style>
    </div>
  );
}

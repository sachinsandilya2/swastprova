import React, { useState } from "react";
import { Link } from "react-router-dom";

const EMERGENCY_NUMBERS = [
  {
    id: "national-emergency",
    number: "112",
    tag: "24/7 NATIONAL EMERGENCY",
    title: "Emergency Police, Fire & Rescue",
    description:
      "For immediate physical danger, assault, harassment, or urgent police intervention anywhere in India.",
    tel: "tel:112",
    details:
      "Single pan-India emergency response number connecting you directly to local police, fire, and emergency dispatchers. Works even without mobile balance.",
  },
  {
    id: "tele-manas",
    number: "14416",
    tag: "24/7 MENTAL HEALTH HELPLINE",
    title: "Tele-MANAS (Govt. of India)",
    description:
      "Free, confidential 24/7 mental health counselling and crisis support in multiple Indian languages.",
    tel: "tel:14416",
    details:
      "Operated by the Ministry of Health & Family Welfare. Connects you with trained mental health counsellors and clinical psychologists across India.",
  },
  {
    id: "ambulance",
    number: "108",
    tag: "URGENT MEDICAL",
    title: "Emergency Ambulance & Medical Aid",
    description:
      "For urgent medical emergencies, physical injury, or immediate hospital transport.",
    tel: "tel:108",
    details:
      "24/7 toll-free medical emergency ambulance service available across Indian states.",
  },
];

const GROUNDING_STEPS = [
  {
    step: "01",
    title: "Slow your breathing",
    text: "Inhale slowly through your nose for 4 seconds, hold for 4 seconds, and exhale gently for 6 seconds.",
  },
  {
    step: "02",
    title: "Move to a safe, lit space",
    text: "Step away from immediate triggers and stay somewhere calm or around people you trust.",
  },
  {
    step: "03",
    title: "Call someone right now",
    text: "Reach out to a trusted friend, family member, mentor, or call Tele-MANAS (14416).",
  },
  {
    step: "04",
    title: "Anchor to the present",
    text: "Place both feet flat on the floor, notice 3 things you can see around you, and remind yourself this moment will pass.",
  },
];

const EmergencySupport = () => {
  const [expandedId, setExpandedId] = useState(null);

  return (
    <div className="sp-em-page">
      <div className="sp-container">
        {/* ================= HEADER ================= */}
        <header className="sp-em-header">
          <Link to="/" className="sp-back-link">
            ← Back to Home
          </Link>

          <span className="sp-em-pill">IMMEDIATE CRISIS &amp; SAFETY HELP</span>
          <h1>Emergency &amp; Crisis Support</h1>
          <p>
            You do not have to carry an overwhelming moment alone. Use the
            verified 24/7 helplines below to reach immediate human support.
          </p>
        </header>

        {/* ================= IMMEDIATE DANGER BANNER ================= */}
        <section className="sp-danger-banner" role="alert">
          <div>
            <h2>If you are in immediate physical danger</h2>
            <p>
              Please call emergency services (112) or go to the nearest
              hospital emergency department right away. Do not rely solely on an
              AI system during an urgent crisis.
            </p>
          </div>

          <a href="tel:112" className="sp-call-112-btn">
            Call 112 Now →
          </a>
        </section>

        {/* ================= LINE-BY-LINE HELPLINE DIRECTORY ================= */}
        <section className="sp-em-section">
          <div className="sp-sec-head">
            <span className="sp-kicker">VERIFIED 24/7 HELPLINES (INDIA)</span>
            <h2>Immediate Support Lines</h2>
            <p>
              Tap any call button to dial immediately, or click{" "}
              <strong>See more +</strong> for service details.
            </p>
          </div>

          <div className="sp-helpline-list">
            {EMERGENCY_NUMBERS.map((item) => {
              const isOpen = expandedId === item.id;

              return (
                <article
                  key={item.id}
                  className={`sp-helpline-row ${isOpen ? "open" : ""}`}
                >
                  <div className="sp-hl-main">
                    <div className="sp-hl-info">
                      <div className="sp-hl-meta">
                        <span className="sp-hl-num-badge">{item.number}</span>
                        <span className="sp-hl-tag">{item.tag}</span>
                      </div>
                      <h3>{item.title}</h3>
                      <p>{item.description}</p>
                    </div>

                    <div className="sp-hl-actions">
                      <a href={item.tel} className="sp-btn-call">
                        Call {item.number} →
                      </a>

                      <button
                        type="button"
                        className="sp-btn-seemore"
                        onClick={() =>
                          setExpandedId((prev) =>
                            prev === item.id ? null : item.id
                          )
                        }
                        aria-expanded={isOpen}
                      >
                        {isOpen ? "Show less −" : "See more +"}
                      </button>
                    </div>
                  </div>

                  {isOpen && (
                    <div className="sp-hl-drawer">
                      <p>{item.details}</p>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </section>

        {/* ================= EMOTIONAL CRISIS CALLOUT ================= */}
        <section className="sp-crisis-card">
          <div>
            <span className="sp-kicker alert">EMOTIONAL DISTRESS</span>
            <h2>Having thoughts of giving up or harming yourself?</h2>
            <p>
              Please do not stay alone with these thoughts. Trained counsellors
              at Tele-MANAS are available 24/7 to listen without judgment.
            </p>
          </div>

          <div className="sp-crisis-btns">
            <a href="tel:14416" className="sp-btn-primary">
              Call Tele-MANAS (14416) →
            </a>
            <a href="tel:112" className="sp-btn-danger">
              Emergency Help (112)
            </a>
          </div>
        </section>

        {/* ================= GROUNDING STEPS ================= */}
        <section className="sp-em-section">
          <div className="sp-sec-head">
            <span className="sp-kicker">IMMEDIATE GROUNDING</span>
            <h2>What You Can Do Right Now</h2>
            <p>
              If you are physically safe but feeling overwhelmed, try these four
              grounding steps while waiting to speak with someone.
            </p>
          </div>

          <div className="sp-steps-list">
            {GROUNDING_STEPS.map((step) => (
              <div key={step.step} className="sp-step-row">
                <span className="sp-step-num">{step.step}</span>
                <div>
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ================= HUMAN SUPPORT & ASSESSMENT ================= */}
        <section className="sp-em-section">
          <div className="sp-support-row">
            <div>
              <span className="sp-kicker">PROFESSIONAL &amp; PEER CARE</span>
              <h2>Connect with a Human Professional</h2>
              <p>
                AI tools can highlight distress indicators, but qualified human
                professionals should guide important health and safety decisions.
              </p>
            </div>

            <div className="sp-support-links">
              <Link to="/psychologists" className="sp-btn-primary">
                Find Psychologists →
              </Link>
              <Link to="/mentors" className="sp-btn-secondary">
                Connect with Mentor
              </Link>
              <Link to="/assessment" className="sp-btn-secondary">
                Self-Reflection Check-In
              </Link>
            </div>
          </div>
        </section>

        {/* ================= DISCLAIMER ================= */}
        <footer className="sp-em-disclaimer">
          <strong>Important Notice:</strong> Swastprova is a supportive
          well-being platform and does not replace emergency medical services or
          clinical psychiatric care. In an emergency, call 112 or visit your
          nearest hospital immediately.
        </footer>
      </div>

      <style>{`
        .sp-em-page {
          min-height: calc(100vh - 70px);
          background-color: #faf9f6;
          color: #1c2523;
          padding: 40px 20px 72px;
        }

        .sp-container {
          max-width: 1040px;
          margin: 0 auto;
        }

        /* HEADER */
        .sp-em-header {
          margin-bottom: 28px;
        }

        .sp-back-link {
          display: inline-block;
          margin-bottom: 18px;
          padding: 8px 14px;
          border-radius: 9px;
          border: 1px solid #cbd5cf;
          background-color: #ffffff;
          color: #183f39;
          font-size: 0.88rem;
          font-weight: 600;
          text-decoration: none;
        }

        .sp-back-link:hover {
          border-color: #183f39;
        }

        .sp-em-pill {
          display: block;
          width: fit-content;
          padding: 5px 13px;
          border-radius: 999px;
          background-color: #fee2e2;
          color: #991b1b;
          font-size: 0.74rem;
          font-weight: 700;
          letter-spacing: 0.08em;
          margin-bottom: 12px;
        }

        .sp-em-header h1 {
          font-family: "Fraunces", Georgia, serif;
          font-size: clamp(2rem, 4.2vw, 3rem);
          line-height: 1.15;
          margin-bottom: 10px;
        }

        .sp-em-header p {
          max-width: 650px;
          font-size: 1rem;
          line-height: 1.65;
          color: #4e5d59;
        }

        /* BUTTONS & LINKS */
        .sp-btn-primary,
        .sp-btn-secondary,
        .sp-btn-danger,
        .sp-btn-call,
        .sp-call-112-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          padding: 12px 20px;
          border-radius: 10px;
          font-size: 0.92rem;
          font-weight: 600;
          text-decoration: none;
          cursor: pointer;
          white-space: nowrap;
        }

        .sp-btn-primary {
          background-color: #183f39;
          color: #ffffff;
          border: 1.5px solid #183f39;
        }

        .sp-btn-secondary {
          background-color: #ffffff;
          color: #183f39;
          border: 1px solid #cbd5cf;
        }

        .sp-btn-secondary:hover {
          border-color: #183f39;
          background-color: #f4f7f5;
        }

        .sp-btn-danger,
        .sp-btn-call {
          background-color: #b91c1c;
          color: #ffffff;
          border: none;
        }

        .sp-btn-danger:hover,
        .sp-btn-call:hover {
          background-color: #991b1b;
        }

        .sp-call-112-btn {
          background-color: #ffffff;
          color: #991b1b;
          font-weight: 700;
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

        /* DANGER BANNER */
        .sp-danger-banner {
          background-color: #991b1b;
          color: #ffffff;
          border-radius: 16px;
          padding: 26px 28px;
          margin-bottom: 36px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 24px;
        }

        .sp-danger-banner h2 {
          font-family: "Fraunces", Georgia, serif;
          font-size: 1.4rem;
          color: #ffffff;
          margin-bottom: 6px;
        }

        .sp-danger-banner p {
          font-size: 0.94rem;
          line-height: 1.6;
          color: #fee2e2;
          max-width: 640px;
        }

        /* SECTIONS */
        .sp-em-section {
          margin-top: 36px;
        }

        .sp-sec-head {
          margin-bottom: 20px;
        }

        .sp-kicker {
          display: block;
          font-size: 0.74rem;
          font-weight: 700;
          letter-spacing: 0.08em;
          color: #183f39;
          margin-bottom: 6px;
        }

        .sp-kicker.alert {
          color: #b91c1c;
        }

        .sp-sec-head h2 {
          font-family: "Fraunces", Georgia, serif;
          font-size: 1.6rem;
          margin-bottom: 6px;
        }

        .sp-sec-head p {
          font-size: 0.95rem;
          color: #4e5d59;
        }

        /* HELPLINES LIST */
        .sp-helpline-list {
          display: flex;
          flex-direction: column;
          gap: 14px;
        }

        .sp-helpline-row {
          background-color: #ffffff;
          border: 1px solid #e3e0d8;
          border-radius: 16px;
          padding: 22px 26px;
        }

        .sp-helpline-row:hover,
        .sp-helpline-row.open {
          border-color: #183f39;
        }

        .sp-hl-main {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 24px;
        }

        .sp-hl-meta {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 8px;
        }

        .sp-hl-num-badge {
          padding: 4px 11px;
          border-radius: 7px;
          background-color: #183f39;
          color: #ffffff;
          font-size: 0.92rem;
          font-weight: 700;
        }

        .sp-hl-tag {
          font-size: 0.74rem;
          font-weight: 700;
          letter-spacing: 0.06em;
          color: #5c6e69;
        }

        .sp-hl-info h3 {
          font-family: "Fraunces", Georgia, serif;
          font-size: 1.28rem;
          margin-bottom: 5px;
        }

        .sp-hl-info p {
          font-size: 0.94rem;
          line-height: 1.6;
          color: #4e5d59;
        }

        .sp-hl-actions {
          display: flex;
          align-items: center;
          gap: 10px;
          flex-shrink: 0;
        }

        .sp-hl-drawer {
          margin-top: 16px;
          padding: 14px 16px;
          border-radius: 10px;
          background-color: #faf9f6;
          border: 1px solid #eae7df;
          font-size: 0.9rem;
          line-height: 1.6;
          color: #364542;
        }

        /* CRISIS CARD */
        .sp-crisis-card {
          margin-top: 32px;
          background-color: #fef2f2;
          border: 1px solid #fecaca;
          border-radius: 16px;
          padding: 26px 28px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 24px;
        }

        .sp-crisis-card h2 {
          font-family: "Fraunces", Georgia, serif;
          font-size: 1.35rem;
          color: #991b1b;
          margin-bottom: 6px;
        }

        .sp-crisis-card p {
          font-size: 0.94rem;
          line-height: 1.6;
          color: #7f1d1d;
          max-width: 580px;
        }

        .sp-crisis-btns {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
        }

        /* GROUNDING STEPS */
        .sp-steps-list {
          background-color: #ffffff;
          border: 1px solid #e3e0d8;
          border-radius: 16px;
          overflow: hidden;
        }

        .sp-step-row {
          display: flex;
          align-items: flex-start;
          gap: 16px;
          padding: 20px 24px;
          border-bottom: 1px solid #eeece6;
        }

        .sp-step-row:last-child {
          border-bottom: none;
        }

        .sp-step-num {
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

        .sp-step-row h3 {
          font-size: 1.04rem;
          margin-bottom: 4px;
        }

        .sp-step-row p {
          font-size: 0.92rem;
          line-height: 1.6;
          color: #4e5d59;
        }

        /* HUMAN SUPPORT ROW */
        .sp-support-row {
          background-color: #ffffff;
          border: 1px solid #e3e0d8;
          border-radius: 16px;
          padding: 26px 28px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 24px;
        }

        .sp-support-row h2 {
          font-family: "Fraunces", Georgia, serif;
          font-size: 1.35rem;
          margin-bottom: 6px;
        }

        .sp-support-row p {
          font-size: 0.94rem;
          line-height: 1.6;
          color: #4e5d59;
          max-width: 540px;
        }

        .sp-support-links {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
        }

        /* DISCLAIMER */
        .sp-em-disclaimer {
          margin-top: 32px;
          padding: 16px 20px;
          border-radius: 12px;
          background-color: #f3f1ec;
          border: 1px solid #e3e0d8;
          font-size: 0.86rem;
          line-height: 1.6;
          color: #4e5d59;
        }

        @media (max-width: 860px) {
          .sp-danger-banner,
          .sp-hl-main,
          .sp-crisis-card,
          .sp-support-row {
            flex-direction: column;
            align-items: flex-start;
          }
        }

        @media (max-width: 600px) {
          .sp-danger-banner,
          .sp-helpline-row,
          .sp-crisis-card,
          .sp-support-row {
            padding: 20px 18px;
          }

          .sp-call-112-btn,
          .sp-crisis-btns a,
          .sp-support-links a {
            width: 100%;
          }

          .sp-hl-actions {
            display: grid;
            grid-template-columns: 1fr auto;
            width: 100%;
          }
        }
      `}</style>
    </div>
  );
};

export default EmergencySupport;
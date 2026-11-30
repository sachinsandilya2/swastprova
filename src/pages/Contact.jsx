import { useState } from "react";
import { useNavigate } from "react-router-dom";

const API_URL =
  import.meta.env.VITE_API_URL || "https://swastprova-2.onrender.com";

const Contact = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: "",
  });

  const [loading, setLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState({ type: "", text: "" });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    if (statusMessage.text) {
      setStatusMessage({ type: "", text: "" });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatusMessage({ type: "", text: "" });

    try {
      setLoading(true);

      const response = await fetch(`${API_URL}/contact`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: formData.name.trim(),
          email: formData.email.trim(),
          message: formData.message.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data?.message || "Unable to send message.");
      }

      setStatusMessage({
        type: "success",
        text:
          data?.message ||
          "Your message has been sent to the Swastprova team.",
      });

      setFormData({
        name: "",
        email: "",
        message: "",
      });
    } catch (error) {
      console.error("Contact form error:", error);
      setStatusMessage({
        type: "error",
        text:
          error?.message ||
          "Server is currently unreachable. You can also email us directly at swastprova@gmail.com.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="sp-contact-page">
      <div className="sp-container">
        {/* HEADER */}
        <header className="sp-contact-header">
          <div>
            <span className="sp-pill">GET IN TOUCH</span>
            <h1>Contact Swastprova</h1>
            <p>
              Have a question about mentorship, psychologists, protection
              pathways, or institutional partnerships? Write to our team.
            </p>
          </div>

          <button
            type="button"
            className="sp-btn-secondary"
            onClick={() => navigate("/")}
          >
            ← Back to Home
          </button>
        </header>

        {/* MAIN SPLIT GRID */}
        <div className="sp-contact-grid">
          {/* LEFT: CONTACT DIRECTORY */}
          <aside className="sp-contact-info">
            <div className="sp-info-block">
              <span className="sp-kicker">DIRECT EMAIL</span>
              <h2>swastprova@gmail.com</h2>
              <p>
                For general queries, student feedback, or provider onboarding
                assistance.
              </p>
              <a
                href="mailto:swastprova@gmail.com"
                className="sp-btn-secondary"
              >
                Open Mail App →
              </a>
            </div>

            <div className="sp-info-list">
              <div className="sp-info-row">
                <strong>Support Focus</strong>
                <span>
                  Mental Health Awareness, Mentorship &amp; AI Guidance
                </span>
              </div>

              <div className="sp-info-row">
                <strong>Platform Availability</strong>
                <span>24×7 AI Reflection &amp; Self-Check Resources</span>
              </div>

              <div className="sp-info-row last">
                <strong>Urgent Crisis Help</strong>
                <span>
                  For immediate distress, call Tele-MANAS (14416) or Emergency
                  (112).
                </span>
              </div>
            </div>
          </aside>

          {/* RIGHT: MESSAGE FORM */}
          <section className="sp-contact-form-card">
            <div className="sp-form-head">
              <span className="sp-kicker">SEND A MESSAGE</span>
              <h2>How can we help?</h2>
            </div>

            <form onSubmit={handleSubmit} className="sp-contact-form">
              <div className="sp-field">
                <label htmlFor="contact-name">Your Name</label>
                <input
                  id="contact-name"
                  type="text"
                  name="name"
                  placeholder="Enter your full name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="sp-field">
                <label htmlFor="contact-email">Your Email</label>
                <input
                  id="contact-email"
                  type="email"
                  name="email"
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="sp-field">
                <label htmlFor="contact-message">Message</label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={5}
                  placeholder="Write your question, feedback, or support request..."
                  value={formData.message}
                  onChange={handleChange}
                  required
                />
              </div>

              {statusMessage.text && (
                <div
                  className={`sp-alert ${
                    statusMessage.type === "success"
                      ? "sp-alert-success"
                      : "sp-alert-error"
                  }`}
                  role={statusMessage.type === "error" ? "alert" : "status"}
                >
                  {statusMessage.text}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="sp-btn-primary"
              >
                {loading ? "Sending Message..." : "Send Message →"}
              </button>
            </form>
          </section>
        </div>
      </div>

      <style>{`
        .sp-contact-page {
          min-height: calc(100vh - 70px);
          background-color: #faf9f6;
          color: #1c2523;
          padding: 44px 20px 76px;
        }

        .sp-container {
          max-width: 1060px;
          margin: 0 auto;
        }

        .sp-btn-primary {
          width: 100%;
          padding: 13px 22px;
          border-radius: 10px;
          border: 1.5px solid #183f39;
          background-color: #183f39;
          color: #ffffff;
          font-size: 0.94rem;
          font-weight: 600;
          cursor: pointer;
        }

        .sp-btn-primary:hover:not(:disabled) {
          background-color: #24574f;
        }

        .sp-btn-primary:disabled {
          opacity: 0.65;
          cursor: not-allowed;
        }

        .sp-btn-secondary {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          padding: 11px 18px;
          border-radius: 10px;
          border: 1px solid #cbd5cf;
          background-color: #ffffff;
          color: #183f39;
          font-size: 0.9rem;
          font-weight: 600;
          text-decoration: none;
          cursor: pointer;
          white-space: nowrap;
        }

        .sp-btn-secondary:hover {
          border-color: #183f39;
          background-color: #f4f7f5;
        }

        .sp-contact-header {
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

        .sp-contact-header h1 {
          font-family: "Fraunces", Georgia, serif;
          font-size: clamp(2rem, 4vw, 2.85rem);
          margin-bottom: 8px;
        }

        .sp-contact-header p {
          max-width: 600px;
          font-size: 0.98rem;
          line-height: 1.65;
          color: #4e5d59;
        }

        .sp-contact-grid {
          display: grid;
          grid-template-columns: 0.95fr 1.15fr;
          gap: 22px;
          align-items: start;
        }

        .sp-contact-info,
        .sp-contact-form-card {
          background-color: #ffffff;
          border: 1px solid #e3e0d8;
          border-radius: 16px;
          padding: 28px 30px;
        }

        .sp-info-block {
          padding-bottom: 22px;
          margin-bottom: 22px;
          border-bottom: 1px solid #eeece6;
        }

        .sp-info-block h2 {
          font-family: "Fraunces", Georgia, serif;
          font-size: 1.35rem;
          color: #183f39;
          margin: 6px 0 8px;
          word-break: break-word;
        }

        .sp-info-block p {
          font-size: 0.92rem;
          line-height: 1.6;
          color: #4e5d59;
          margin-bottom: 16px;
        }

        .sp-info-list {
          display: flex;
          flex-direction: column;
          gap: 14px;
        }

        .sp-info-row {
          padding-bottom: 14px;
          border-bottom: 1px solid #f1efe9;
        }

        .sp-info-row.last {
          border-bottom: none;
          padding-bottom: 0;
        }

        .sp-info-row strong {
          display: block;
          font-size: 0.88rem;
          color: #1c2523;
          margin-bottom: 3px;
        }

        .sp-info-row span {
          font-size: 0.9rem;
          line-height: 1.55;
          color: #4e5d59;
        }

        .sp-form-head {
          margin-bottom: 20px;
        }

        .sp-form-head h2 {
          font-family: "Fraunces", Georgia, serif;
          font-size: 1.45rem;
          margin-top: 4px;
        }

        .sp-contact-form {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .sp-field {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .sp-field label {
          font-size: 0.85rem;
          font-weight: 600;
          color: #1c2523;
        }

        .sp-field input,
        .sp-field textarea {
          width: 100%;
          padding: 12px 14px;
          border-radius: 10px;
          border: 1px solid #cbd5cf;
          background-color: #faf9f6;
          font-size: 0.95rem;
          color: #1c2523;
          outline: none;
          font-family: inherit;
        }

        .sp-field input:focus,
        .sp-field textarea:focus {
          border-color: #183f39;
          background-color: #ffffff;
          box-shadow: 0 0 0 3px rgba(24, 63, 57, 0.08);
        }

        .sp-field textarea {
          resize: vertical;
          min-height: 120px;
        }

        .sp-alert {
          padding: 12px 14px;
          border-radius: 10px;
          font-size: 0.88rem;
          line-height: 1.5;
        }

        .sp-alert-success {
          background-color: #e6efe9;
          border: 1px solid #b8d4c5;
          color: #183f39;
        }

        .sp-alert-error {
          background-color: #fef2f2;
          border: 1px solid #fecaca;
          color: #b91c1c;
        }

        @media (max-width: 820px) {
          .sp-contact-grid {
            grid-template-columns: 1fr;
          }

          .sp-contact-header {
            flex-direction: column;
          }
        }

        @media (max-width: 500px) {
          .sp-contact-info,
          .sp-contact-form-card {
            padding: 22px 18px;
          }
        }
      `}</style>
    </div>
  );
};

export default Contact;
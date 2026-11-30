import { useLocation, useNavigate } from "react-router-dom";
import { useState } from "react";

const API_URL =
  import.meta.env.VITE_API_URL || "https://swastprova-2.onrender.com";

function BookSession() {
  const location = useLocation();
  const navigate = useNavigate();

  const provider = location.state || {};

  const providerName =
    provider.providerName || provider.name || "Provider";

  const providerRole =
    provider.providerRole || provider.role || "Mentor";

  const providerEmail =
    provider.providerEmail || provider.email || "";

  const sessionFee = provider.sessionFee || provider.fee || "500";

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    date: "",
    time: "",
    paymentMethod: "cash",
    message: "",
  });

  const [loading, setLoading] = useState(false);

  const [status, setStatus] = useState({
    type: "",
    message: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    if (status.message) {
      setStatus({ type: "", message: "" });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setStatus({
      type: "",
      message: "",
    });

    if (!providerEmail.trim()) {
      setStatus({
        type: "error",
        message:
          "Provider email is not available. Please go back and select the provider again.",
      });
      return;
    }

    if (
      !formData.name.trim() ||
      !formData.email.trim() ||
      !formData.phone.trim() ||
      !formData.date ||
      !formData.time
    ) {
      setStatus({
        type: "error",
        message: "Please fill all required booking details.",
      });
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(formData.email.trim())) {
      setStatus({
        type: "error",
        message: "Please enter a valid email address.",
      });
      return;
    }

    if (!emailRegex.test(providerEmail.trim())) {
      setStatus({
        type: "error",
        message: "The selected provider has an invalid email address.",
      });
      return;
    }

    try {
      setLoading(true);

      const bookingData = {
        customerName: formData.name.trim(),
        customerEmail: formData.email.trim().toLowerCase(),
        customerPhone: formData.phone.trim(),
        providerName: providerName,
        providerRole: providerRole,
        providerEmail: providerEmail.trim().toLowerCase(),
        date: formData.date,
        time: formData.time,
        paymentMethod: formData.paymentMethod,
        sessionFee: sessionFee,
        message: formData.message.trim(),
      };

      const response = await fetch(`${API_URL}/book-appointment`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(bookingData),
      });

      const responseText = await response.text();
      let data;

      try {
        data = JSON.parse(responseText);
      } catch (error) {
        console.error("Invalid server response:", responseText);
        data = {
          success: false,
          message:
            "Server returned an invalid response. Please try again later.",
        };
      }

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to send booking request.");
      }

      setStatus({
        type: "success",
        message:
          data.message ||
          "Session request sent successfully! Confirmation emails have been sent.",
      });

      setFormData({
        name: "",
        email: "",
        phone: "",
        date: "",
        time: "",
        paymentMethod: "cash",
        message: "",
      });
    } catch (error) {
      console.error("BOOKING ERROR:", error);
      setStatus({
        type: "error",
        message:
          error.message ||
          "Unable to send booking request. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  const today = new Date().toISOString().split("T")[0];

  const initials = providerName
    .replace(/^Dr\.?\s+/i, "")
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="sp-book-page">
      <div className="sp-container">
        {/* ================= HEADER ================= */}
        <header className="sp-book-header">
          <div>
            <span className="sp-pill">1-ON-1 SESSION SCHEDULING</span>
            <h1>Book a Session</h1>
            <p>
              Choose a convenient date and time to connect privately with your
              selected provider.
            </p>
          </div>

          <button
            type="button"
            className="sp-btn-secondary"
            onClick={() => navigate(-1)}
          >
            ← Back
          </button>
        </header>

        {/* ================= MAIN SPLIT GRID ================= */}
        <div className="sp-book-grid">
          {/* LEFT: PROVIDER SUMMARY */}
          <aside className="sp-provider-summary">
            <div className="sp-prov-top">
              <div className="sp-prov-avatar">{initials || "P"}</div>
              <div>
                <span className="sp-role-badge">{providerRole}</span>
                <h2>{providerName}</h2>
              </div>
            </div>

            <div className="sp-prov-rows">
              <div className="sp-prov-row">
                <span>Session Fee</span>
                <strong>₹{sessionFee}</strong>
              </div>

              <div className="sp-prov-row">
                <span>Contact Email</span>
                <strong className="sp-break-email">
                  {providerEmail || "Not available"}
                </strong>
              </div>

              <div className="sp-prov-row last">
                <span>Session Format</span>
                <strong>Private 1-on-1 Consultation</strong>
              </div>
            </div>

            <div className="sp-prov-note">
              <strong>How booking works:</strong> Once you submit your preferred
              slot, confirmation details are sent to both you and{" "}
              {providerName} via email.
            </div>
          </aside>

          {/* RIGHT: BOOKING FORM */}
          <section className="sp-book-form-card">
            <div className="sp-form-head">
              <span className="sp-kicker">YOUR DETAILS</span>
              <h2>Schedule Appointment</h2>
            </div>

            {status.message && (
              <div
                className={`sp-alert ${
                  status.type === "success"
                    ? "sp-alert-success"
                    : "sp-alert-error"
                }`}
                role={status.type === "error" ? "alert" : "status"}
              >
                {status.message}
              </div>
            )}

            <form onSubmit={handleSubmit} className="sp-book-form">
              <div className="sp-field">
                <label htmlFor="name">
                  Full Name <span className="sp-req">*</span>
                </label>
                <input
                  id="name"
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter your full name"
                  required
                  autoComplete="name"
                />
              </div>

              <div className="sp-grid-2">
                <div className="sp-field">
                  <label htmlFor="email">
                    Email Address <span className="sp-req">*</span>
                  </label>
                  <input
                    id="email"
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    required
                    autoComplete="email"
                  />
                </div>

                <div className="sp-field">
                  <label htmlFor="phone">
                    Phone Number <span className="sp-req">*</span>
                  </label>
                  <input
                    id="phone"
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="Enter your phone number"
                    required
                    autoComplete="tel"
                  />
                </div>
              </div>

              <div className="sp-grid-2">
                <div className="sp-field">
                  <label htmlFor="date">
                    Session Date <span className="sp-req">*</span>
                  </label>
                  <input
                    id="date"
                    type="date"
                    name="date"
                    value={formData.date}
                    onChange={handleChange}
                    min={today}
                    required
                  />
                </div>

                <div className="sp-field">
                  <label htmlFor="time">
                    Session Time <span className="sp-req">*</span>
                  </label>
                  <input
                    id="time"
                    type="time"
                    name="time"
                    value={formData.time}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="sp-field">
                <label htmlFor="paymentMethod">Payment Method</label>
                <select
                  id="paymentMethod"
                  name="paymentMethod"
                  value={formData.paymentMethod}
                  onChange={handleChange}
                >
                  <option value="cash">Cash / Pay Later</option>
                  <option value="upi">UPI</option>
                  <option value="online">Online Payment</option>
                </select>
              </div>

              <div className="sp-field">
                <label htmlFor="message">Additional Note (Optional)</label>
                <textarea
                  id="message"
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  placeholder="Share anything you'd like the provider to know beforehand..."
                  rows={4}
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="sp-btn-primary"
              >
                {loading ? "Sending Request..." : "Confirm Booking Request →"}
              </button>
            </form>
          </section>
        </div>
      </div>

      <style>{`
        .sp-book-page {
          min-height: calc(100vh - 70px);
          background-color: #faf9f6;
          color: #1c2523;
          padding: 44px 20px 76px;
        }

        .sp-container {
          max-width: 1060px;
          margin: 0 auto;
        }

        /* BUTTONS */
        .sp-btn-primary {
          width: 100%;
          padding: 14px 22px;
          border-radius: 10px;
          border: 1.5px solid #183f39;
          background-color: #183f39;
          color: #ffffff;
          font-size: 0.95rem;
          font-weight: 600;
          cursor: pointer;
          margin-top: 4px;
        }

        .sp-btn-primary:hover:not(:disabled) {
          background-color: #24574f;
        }

        .sp-btn-primary:disabled {
          opacity: 0.65;
          cursor: not-allowed;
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
        .sp-book-header {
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

        .sp-book-header h1 {
          font-family: "Fraunces", Georgia, serif;
          font-size: clamp(2rem, 4vw, 2.85rem);
          margin-bottom: 8px;
        }

        .sp-book-header p {
          max-width: 580px;
          font-size: 0.98rem;
          line-height: 1.65;
          color: #4e5d59;
        }

        /* GRID */
        .sp-book-grid {
          display: grid;
          grid-template-columns: 0.88fr 1.22fr;
          gap: 24px;
          align-items: start;
        }

        /* PROVIDER SUMMARY CARD */
        .sp-provider-summary,
        .sp-book-form-card {
          background-color: #ffffff;
          border: 1px solid #e3e0d8;
          border-radius: 16px;
          padding: 28px 30px;
        }

        .sp-prov-top {
          display: flex;
          align-items: center;
          gap: 14px;
          padding-bottom: 20px;
          margin-bottom: 20px;
          border-bottom: 1px solid #eeece6;
        }

        .sp-prov-avatar {
          width: 52px;
          height: 52px;
          min-width: 52px;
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

        .sp-role-badge {
          display: inline-block;
          padding: 3px 9px;
          border-radius: 999px;
          background-color: #e6efe9;
          color: #183f39;
          font-size: 0.72rem;
          font-weight: 700;
          text-transform: capitalize;
          margin-bottom: 4px;
        }

        .sp-prov-top h2 {
          font-family: "Fraunces", Georgia, serif;
          font-size: 1.35rem;
          color: #1c2523;
        }

        .sp-prov-rows {
          display: flex;
          flex-direction: column;
          gap: 14px;
          margin-bottom: 20px;
        }

        .sp-prov-row {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 12px;
          padding-bottom: 12px;
          border-bottom: 1px solid #f1efe9;
          font-size: 0.9rem;
        }

        .sp-prov-row.last {
          border-bottom: none;
          padding-bottom: 0;
        }

        .sp-prov-row span {
          color: #5c6e69;
        }

        .sp-prov-row strong {
          color: #1c2523;
          text-align: right;
        }

        .sp-break-email {
          word-break: break-word;
        }

        .sp-prov-note {
          padding: 14px 16px;
          border-radius: 10px;
          background-color: #f3f1ec;
          font-size: 0.84rem;
          line-height: 1.55;
          color: #4e5d59;
        }

        /* FORM */
        .sp-form-head {
          margin-bottom: 20px;
        }

        .sp-form-head h2 {
          font-family: "Fraunces", Georgia, serif;
          font-size: 1.45rem;
          margin-top: 4px;
        }

        .sp-alert {
          padding: 12px 14px;
          border-radius: 10px;
          font-size: 0.88rem;
          line-height: 1.5;
          margin-bottom: 18px;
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

        .sp-book-form {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .sp-grid-2 {
          display: grid;
          grid-template-columns: 1fr 1fr;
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

        .sp-req {
          color: #b91c1c;
        }

        .sp-field input,
        .sp-field select,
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
        .sp-field select:focus,
        .sp-field textarea:focus {
          border-color: #183f39;
          background-color: #ffffff;
          box-shadow: 0 0 0 3px rgba(24, 63, 57, 0.08);
        }

        .sp-field textarea {
          resize: vertical;
          min-height: 105px;
        }

        @media (max-width: 840px) {
          .sp-book-grid {
            grid-template-columns: 1fr;
          }

          .sp-book-header {
            flex-direction: column;
          }
        }

        @media (max-width: 560px) {
          .sp-grid-2 {
            grid-template-columns: 1fr;
          }

          .sp-provider-summary,
          .sp-book-form-card {
            padding: 22px 18px;
          }
        }
      `}</style>
    </div>
  );
}

export default BookSession;
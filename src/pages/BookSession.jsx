import { useLocation, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import {
  addDoc,
  collection,
  doc,
  getDoc,
  serverTimestamp,
} from "firebase/firestore";
import { auth, db } from "../firebase";

const API_URL =
  import.meta.env.VITE_API_URL || "https://swastprova-2.onrender.com";

const ADMIN_EMAIL = "swastprova@gmail.com";
const ADMIN_UPI_ID = "swastprova@upi"; // Apni real UPI ID yahan dalein

function BookSession() {
  const location = useLocation();
  const navigate = useNavigate();

  const provider = location.state || {};

  const providerName = provider.providerName || provider.name || "Provider";
  const providerRole = provider.providerRole || provider.role || "Mentor";
  const providerEmail = provider.providerEmail || provider.email || "";
  const providerGender = (
    provider.gender ||
    provider.providerGender ||
    ""
  ).toLowerCase();

  const sessionFee = provider.sessionFee || provider.fee || "500";

  const [currentUser, setCurrentUser] = useState(null);
  const [copiedUpi, setCopiedUpi] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    age: "",
    email: "",
    phone: "",
    nearCity: "",
    gender: providerGender || "male",
    sessionType: "online", // "online" | "offline"
    callMode: "audio", // "audio" | "video" (only for online)
    date: "",
    time: "",
    paymentMethod: "upi", // online: "upi" | "qr", offline: "cash"
    transactionId: "",
    message: "",
  });

  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState({ type: "", message: "" });

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      if (user) {
        setFormData((prev) => ({
          ...prev,
          name: prev.name || user.displayName || "",
          email: prev.email || user.email || "",
        }));

        try {
          const snap = await getDoc(doc(db, "users", user.uid));
          if (snap.exists()) {
            const data = snap.data();
            setFormData((prev) => ({
              ...prev,
              name: prev.name || data.fullName || "",
              age: prev.age || data.age || "",
              nearCity: prev.nearCity || data.nearCity || "",
              gender: providerGender || data.gender || prev.gender,
            }));
          }
        } catch (err) {
          console.error("Profile fetch error:", err);
        }
      }
    });

    return () => unsub();
  }, [providerGender]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => {
      const updated = { ...prev, [name]: value };

      // Automatically enforce payment rules on sessionType switch
      if (name === "sessionType") {
        if (value === "offline") {
          updated.paymentMethod = "cash";
        } else {
          updated.paymentMethod = "upi";
        }
      }

      return updated;
    });

    if (status.message) {
      setStatus({ type: "", message: "" });
    }
  };

  const handleCopyUpi = () => {
    navigator.clipboard?.writeText(ADMIN_UPI_ID);
    setCopiedUpi(true);
    setTimeout(() => setCopiedUpi(false), 2500);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ type: "", message: "" });

    if (!currentUser) {
      setStatus({
        type: "error",
        message: "Please login first so we can confirm your session.",
      });
      setTimeout(() => navigate("/login"), 1200);
      return;
    }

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
      !formData.age.toString().trim() ||
      !formData.email.trim() ||
      !formData.phone.trim() ||
      !formData.nearCity.trim() ||
      !formData.date ||
      !formData.time
    ) {
      setStatus({
        type: "error",
        message:
          "Please fill all required details including Age and City / Location.",
      });
      return;
    }

    const numericAge = Number(formData.age);
    if (Number.isNaN(numericAge) || numericAge < 10 || numericAge > 110) {
      setStatus({
        type: "error",
        message: "Please enter a valid age between 10 and 110.",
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

    if (providerGender && providerGender !== formData.gender) {
      setStatus({
        type: "error",
        message: `Gender mismatch: ${providerName} only takes ${providerGender} support sessions. Please select a ${formData.gender} provider.`,
      });
      return;
    }

    // Enforce strict payment method rule
    const finalPaymentMethod =
      formData.sessionType === "offline"
        ? "cash"
        : formData.paymentMethod === "qr"
        ? "qr"
        : "upi";

    try {
      setLoading(true);

      const roomId =
        formData.sessionType === "online" ? `sp_appt_${Date.now()}` : "";

      // 1. Save Confirmed Appointment in Firestore
      await addDoc(collection(db, "appointments"), {
        roomId,
        customerId: currentUser.uid,
        customerName: formData.name.trim(),
        customerAge: String(numericAge),
        customerEmail: formData.email.trim().toLowerCase(),
        customerPhone: formData.phone.trim(),
        customerCity: formData.nearCity.trim(),
        customerGender: formData.gender,
        providerName,
        providerRole,
        providerEmail: providerEmail.trim().toLowerCase(),
        providerGender: providerGender || formData.gender,
        sessionType: formData.sessionType,
        callMode:
          formData.sessionType === "online" ? formData.callMode : "in-person",
        date: formData.date,
        time: formData.time,
        paymentMethod: finalPaymentMethod,
        transactionId:
          formData.sessionType === "online"
            ? formData.transactionId.trim()
            : "",
        sessionFee,
        message: formData.message.trim(),
        status: "confirmed",
        callStatus: "idle",
        createdAt: serverTimestamp(),
      });

      // 2. Send Email Confirmations (User + Provider + swastprova@gmail.com)
      const modeSummary =
        formData.sessionType === "online"
          ? `ONLINE (${formData.callMode.toUpperCase()} CALL | Room: ${roomId})`
          : `OFFLINE IN-PERSON (City: ${formData.nearCity.trim()})`;

      const paymentSummary =
        formData.sessionType === "offline"
          ? "CASH (Pay at Offline Center)"
          : `${finalPaymentMethod.toUpperCase()}${
              formData.transactionId.trim()
                ? ` | Ref: ${formData.transactionId.trim()}`
                : ""
            }`;

      const bookingData = {
        adminEmail: ADMIN_EMAIL,
        customerName: formData.name.trim(),
        customerAge: String(numericAge),
        customerEmail: formData.email.trim().toLowerCase(),
        customerPhone: formData.phone.trim(),
        customerCity: formData.nearCity.trim(),
        customerGender: formData.gender,
        providerName,
        providerRole,
        providerEmail: providerEmail.trim().toLowerCase(),
        sessionType: formData.sessionType,
        date: formData.date,
        time: formData.time,
        paymentMethod: paymentSummary,
        sessionFee,
        message: `[${modeSummary} | Age: ${numericAge} | Gender: ${formData.gender.toUpperCase()} | City: ${formData.nearCity.trim()}] ${formData.message.trim()}`,
      };

      try {
        const response = await fetch(`${API_URL}/book-appointment`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(bookingData),
        });

        const data = await response.json().catch(() => ({}));
        if (!response.ok || !data.success) {
          console.warn(
            "Booking saved, but email notification failed:",
            data.message
          );
        }
      } catch (emailErr) {
        console.warn("Booking saved, email service unreachable:", emailErr);
      }

      setStatus({
        type: "success",
        message:
          formData.sessionType === "online"
            ? "Online session booked! Redirecting to My Sessions where your private call is unlocked..."
            : `Offline session in ${formData.nearCity.trim()} confirmed! Redirecting to My Sessions...`,
      });

      setTimeout(() => {
        navigate("/my-sessions");
      }, 1500);
    } catch (error) {
      console.error("BOOKING ERROR:", error);
      setStatus({
        type: "error",
        message:
          error.message || "Unable to send booking request. Please try again.",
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

  const upiUri = `upi://pay?pa=${encodeURIComponent(
    ADMIN_UPI_ID
  )}&pn=${encodeURIComponent("Swastprova")}&am=${encodeURIComponent(
    sessionFee
  )}&cu=INR`;

  const qrImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=190x190&data=${encodeURIComponent(
    upiUri
  )}`;

  return (
    <div className="sp-book-page">
      <div className="sp-container">
        {/* ================= HEADER ================= */}
        <header className="sp-book-header">
          <div>
            <span className="sp-pill">1-ON-1 SESSION SCHEDULING</span>
            <h1>Book a Session</h1>
            <p>
              Choose between an <strong>Online</strong> session (UPI / QR
              payment + private Voice/Video call) or an{" "}
              <strong>Offline</strong> in-person session in your city (Cash
              payment only).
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
                <span>Session Type</span>
                <strong style={{ textTransform: "capitalize" }}>
                  {formData.sessionType === "online"
                    ? `Online (${
                        formData.callMode === "video" ? "Video" : "Voice"
                      } Call)`
                    : "Offline (In-Person)"}
                </strong>
              </div>

              <div className="sp-prov-row">
                <span>Payment Mode</span>
                <strong style={{ textTransform: "uppercase" }}>
                  {formData.sessionType === "offline"
                    ? "Cash Only"
                    : formData.paymentMethod === "qr"
                    ? "QR Code Scan"
                    : "UPI Payment"}
                </strong>
              </div>

              <div className="sp-prov-row">
                <span>City / Area</span>
                <strong>{formData.nearCity || "Not entered"}</strong>
              </div>

              <div className="sp-prov-row last">
                <span>Gender Match</span>
                <strong style={{ textTransform: "capitalize" }}>
                  {formData.gender} Support
                </strong>
              </div>
            </div>

            <div className="sp-prov-note">
              {formData.sessionType === "online" ? (
                <>
                  <strong>Online Session Policy:</strong> Online bookings accept{" "}
                  <strong>UPI or QR Code</strong> payment only. Once booked,
                  your private call room unlocks in <strong>My Sessions</strong>.
                </>
              ) : (
                <>
                  <strong>Offline Session Policy:</strong> Offline bookings
                  require <strong>Cash payment only</strong> at the venue. Our
                  team at <strong>{ADMIN_EMAIL}</strong> tracks city-level
                  bookings to coordinate local support.
                </>
              )}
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
              {/* ONLINE vs OFFLINE TOGGLE */}
              <div className="sp-field">
                <label>
                  Session Mode <span className="sp-req">*</span>
                </label>
                <div className="sp-mode-tabs">
                  <button
                    type="button"
                    className={`sp-mode-tab ${
                      formData.sessionType === "online" ? "active" : ""
                    }`}
                    onClick={() =>
                      handleChange({
                        target: { name: "sessionType", value: "online" },
                      })
                    }
                  >
                    <strong>Online Session</strong>
                    <span>Voice / Video Call • UPI or QR Pay</span>
                  </button>

                  <button
                    type="button"
                    className={`sp-mode-tab ${
                      formData.sessionType === "offline" ? "active" : ""
                    }`}
                    onClick={() =>
                      handleChange({
                        target: { name: "sessionType", value: "offline" },
                      })
                    }
                  >
                    <strong>Offline Session</strong>
                    <span>In-Person in Your City • Cash Only</span>
                  </button>
                </div>
              </div>

              {/* GENDER & CALL MODE (If Online) */}
              <div className="sp-grid-2">
                <div className="sp-field">
                  <label htmlFor="gender">
                    Your Gender <span className="sp-req">*</span>
                  </label>
                  <select
                    id="gender"
                    name="gender"
                    value={formData.gender}
                    onChange={handleChange}
                    required
                  >
                    <option value="male">Male (Same-Gender Match)</option>
                    <option value="female">Female (Same-Gender Match)</option>
                  </select>
                </div>

                {formData.sessionType === "online" ? (
                  <div className="sp-field">
                    <label htmlFor="callMode">
                      Online Call Mode <span className="sp-req">*</span>
                    </label>
                    <select
                      id="callMode"
                      name="callMode"
                      value={formData.callMode}
                      onChange={handleChange}
                      required
                    >
                      <option value="audio">Voice Call (Audio Only)</option>
                      <option value="video">Video Call (Camera Optional)</option>
                    </select>
                  </div>
                ) : (
                  <div className="sp-field">
                    <label htmlFor="offlineVenue">Venue Type</label>
                    <input
                      id="offlineVenue"
                      type="text"
                      value="In-Person Support Center (Cash)"
                      disabled
                    />
                  </div>
                )}
              </div>

              {/* NAME & AGE */}
              <div className="sp-grid-2">
                <div className="sp-field">
                  <label htmlFor="name">
                    Full Name (or Alias) <span className="sp-req">*</span>
                  </label>
                  <input
                    id="name"
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Enter your name"
                    required
                    autoComplete="name"
                  />
                </div>

                <div className="sp-field">
                  <label htmlFor="age">
                    Your Age <span className="sp-req">*</span>
                  </label>
                  <input
                    id="age"
                    type="number"
                    name="age"
                    min="10"
                    max="110"
                    value={formData.age}
                    onChange={handleChange}
                    placeholder="e.g. 21"
                    required
                  />
                </div>
              </div>

              {/* EMAIL & PHONE */}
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

              {/* NEAR CITY / LOCATION */}
              <div className="sp-field">
                <label htmlFor="nearCity">
                  Your City / Nearest Town <span className="sp-req">*</span>
                </label>
                <input
                  id="nearCity"
                  type="text"
                  name="nearCity"
                  value={formData.nearCity}
                  onChange={handleChange}
                  placeholder="e.g. Muzaffarpur, Patna, Darbhanga, Delhi..."
                  required
                />
              </div>

              {/* DATE & TIME */}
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

              {/* STRICT PAYMENT SECTION */}
              {formData.sessionType === "offline" ? (
                <div className="sp-payment-box cash">
                  <span className="sp-kicker">OFFLINE PAYMENT METHOD</span>
                  <h4>Cash Payment Only (₹{sessionFee})</h4>
                  <p>
                    Offline in-person sessions only accept cash at the center
                    during your visit in{" "}
                    <strong>{formData.nearCity || "your city"}</strong>.
                  </p>
                </div>
              ) : (
                <div className="sp-payment-box online">
                  <div className="sp-field">
                    <label htmlFor="paymentMethod">
                      Online Payment Method (UPI / QR Only){" "}
                      <span className="sp-req">*</span>
                    </label>
                    <select
                      id="paymentMethod"
                      name="paymentMethod"
                      value={formData.paymentMethod}
                      onChange={handleChange}
                    >
                      <option value="upi">UPI ID Transfer (₹{sessionFee})</option>
                      <option value="qr">Scan QR Code (₹{sessionFee})</option>
                    </select>
                  </div>

                  {formData.paymentMethod === "qr" ? (
                    <div className="sp-qr-panel">
                      <img
                        src={qrImageUrl}
                        alt="Swastprova UPI QR Code"
                        className="sp-qr-img"
                      />
                      <div>
                        <strong>Scan &amp; Pay ₹{sessionFee}</strong>
                        <p>
                          Scan with GPay, PhonePe, Paytm, or BHIM UPI to{" "}
                          <code>{ADMIN_UPI_ID}</code>
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="sp-upi-panel">
                      <div>
                        <span>Pay ₹{sessionFee} to UPI ID:</span>
                        <strong>{ADMIN_UPI_ID}</strong>
                      </div>
                      <button
                        type="button"
                        className="sp-copy-btn"
                        onClick={handleCopyUpi}
                      >
                        {copiedUpi ? "Copied ✓" : "Copy UPI ID"}
                      </button>
                    </div>
                  )}

                  <div className="sp-field" style={{ marginTop: "10px" }}>
                    <label htmlFor="transactionId">
                      UPI Transaction / UTR ID (Optional)
                    </label>
                    <input
                      id="transactionId"
                      type="text"
                      name="transactionId"
                      value={formData.transactionId}
                      onChange={handleChange}
                      placeholder="Enter 12-digit UPI Ref / UTR number if paid"
                    />
                  </div>
                </div>
              )}

              <div className="sp-field">
                <label htmlFor="message">Additional Note (Optional)</label>
                <textarea
                  id="message"
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  placeholder="Share anything you'd like the provider to know beforehand..."
                  rows={3}
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="sp-btn-primary"
              >
                {loading
                  ? "Confirming Booking..."
                  : formData.sessionType === "online"
                  ? `Confirm Online Booking & Unlock ${
                      formData.callMode === "video" ? "Video" : "Voice"
                    } Call →`
                  : "Confirm Offline Session (Pay Cash) →"}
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
          max-width: 600px;
          font-size: 0.98rem;
          line-height: 1.65;
          color: #4e5d59;
        }

        .sp-book-grid {
          display: grid;
          grid-template-columns: 0.88fr 1.22fr;
          gap: 24px;
          align-items: start;
        }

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

        .sp-prov-note {
          padding: 14px 16px;
          border-radius: 10px;
          background-color: #f3f1ec;
          font-size: 0.84rem;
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

        .sp-mode-tabs {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
        }

        .sp-mode-tab {
          padding: 14px;
          border-radius: 12px;
          border: 1.5px solid #cbd5cf;
          background-color: #faf9f6;
          text-align: left;
          cursor: pointer;
          transition: all 0.15s ease;
        }

        .sp-mode-tab strong {
          display: block;
          font-size: 0.95rem;
          color: #1c2523;
          margin-bottom: 3px;
        }

        .sp-mode-tab span {
          display: block;
          font-size: 0.78rem;
          color: #5c6e69;
        }

        .sp-mode-tab.active {
          border-color: #183f39;
          background-color: #e6efe9;
        }

        .sp-mode-tab.active strong {
          color: #183f39;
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
          color: #dc2626;
        }

        .sp-field input,
        .sp-field select,
        .sp-field textarea {
          width: 100%;
          padding: 11px 13px;
          border-radius: 10px;
          border: 1px solid #cbd5cf;
          background-color: #ffffff;
          font-size: 0.92rem;
          color: #1c2523;
          outline: none;
          font-family: inherit;
        }

        .sp-field input:focus,
        .sp-field select:focus,
        .sp-field textarea:focus {
          border-color: #183f39;
        }

        .sp-field input:disabled {
          background-color: #f3f1ec;
          color: #5c6e69;
          cursor: not-allowed;
        }

        .sp-payment-box {
          padding: 18px;
          border-radius: 12px;
          border: 1px solid #e3e0d8;
          background-color: #faf9f6;
        }

        .sp-payment-box.cash h4 {
          margin: 6px 0 4px;
          font-family: "Fraunces", Georgia, serif;
          font-size: 1.15rem;
          color: #183f39;
        }

        .sp-payment-box.cash p {
          margin: 0;
          font-size: 0.88rem;
          color: #4e5d59;
          line-height: 1.5;
        }

        .sp-qr-panel {
          margin-top: 12px;
          display: flex;
          align-items: center;
          gap: 16px;
          padding: 14px;
          border-radius: 10px;
          background-color: #ffffff;
          border: 1px solid #e3e0d8;
          flex-wrap: wrap;
        }

        .sp-qr-img {
          width: 150px;
          height: 150px;
          border-radius: 8px;
          border: 1px solid #e3e0d8;
        }

        .sp-qr-panel strong {
          display: block;
          font-size: 1rem;
          color: #183f39;
          margin-bottom: 4px;
        }

        .sp-qr-panel p {
          margin: 0;
          font-size: 0.85rem;
          color: #4e5d59;
          line-height: 1.5;
        }

        .sp-upi-panel {
          margin-top: 12px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          padding: 14px;
          border-radius: 10px;
          background-color: #ffffff;
          border: 1px solid #e3e0d8;
          flex-wrap: wrap;
        }

        .sp-upi-panel span {
          display: block;
          font-size: 0.8rem;
          color: #5c6e69;
        }

        .sp-upi-panel strong {
          font-size: 1rem;
          color: #183f39;
        }

        .sp-copy-btn {
          padding: 8px 14px;
          border-radius: 8px;
          border: 1px solid #183f39;
          background-color: #e6efe9;
          color: #183f39;
          font-size: 0.82rem;
          font-weight: 700;
          cursor: pointer;
        }

        .sp-copy-btn:hover {
          background-color: #d6e6dc;
        }

        @media (max-width: 860px) {
          .sp-book-grid {
            grid-template-columns: 1fr;
          }

          .sp-book-header {
            flex-direction: column;
          }
        }

        @media (max-width: 580px) {
          .sp-grid-2,
          .sp-mode-tabs {
            grid-template-columns: 1fr;
          }

          .sp-provider-summary,
          .sp-book-form-card {
            padding: 20px;
          }
        }
      `}</style>
    </div>
  );
}

export default BookSession;

import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "../firebase";

export default function PsychologistRegister() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    qualification: "",
    specialization: "",
    experience: "",
    bio: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
    if (error) setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError("");

    try {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        form.email.trim(),
        form.password
      );

      const user = userCredential.user;

      await setDoc(doc(db, "providers", user.uid), {
        uid: user.uid,
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        phone: form.phone.trim(),
        qualification: form.qualification.trim(),
        specialization: form.specialization.trim(),
        experience: form.experience.trim(),
        bio: form.bio.trim(),
        role: "psychologist",
        status: "pending",
        createdAt: serverTimestamp(),
      });

      alert(
        "Your psychologist application has been submitted. Please wait for admin approval."
      );

      navigate("/provider-profile");
    } catch (err) {
      console.error(err);

      if (err.code === "auth/email-already-in-use") {
        setError(
          "This email is already registered. Please use another email."
        );
      } else if (err.code === "auth/weak-password") {
        setError("Password should be at least 6 characters.");
      } else if (err.code === "auth/invalid-email") {
        setError("Please enter a valid email address.");
      } else {
        setError(err.message || "Something went wrong. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="sp-psych-reg-page">
      <div className="sp-reg-container">
        {/* ================= HEADER ================= */}
        <header className="sp-reg-header">
          <span className="sp-reg-pill">CLINICAL ONBOARDING</span>
          <h1>Join Swastprova as a Psychologist</h1>
          <p>
            Support students and young adults with confidential, ethical, and
            evidence-based mental health care.
          </p>
        </header>

        {/* ================= FORM CARD ================= */}
        <div className="sp-reg-card">
          <div className="sp-reg-accent-bar"></div>

          <div className="sp-reg-body">
            <div className="sp-reg-intro">
              <h2>Psychologist Application</h2>
              <p>Provide accurate credentials for verification.</p>
            </div>

            {error && (
              <div className="sp-reg-error" role="alert">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="sp-reg-form">
              {/* SECTION 01: PERSONAL */}
              <div className="sp-form-block">
                <div className="sp-block-head">
                  <span className="sp-block-num">01</span>
                  <div>
                    <h3>Personal Information</h3>
                    <small>Basic contact details</small>
                  </div>
                </div>

                <div className="sp-grid-2">
                  <FormField label="Full Name" required>
                    <input
                      type="text"
                      name="name"
                      placeholder="Dr. / Mr. / Ms. Full Name"
                      value={form.name}
                      onChange={handleChange}
                      required
                      className="sp-input"
                    />
                  </FormField>

                  <FormField label="Email Address" required>
                    <input
                      type="email"
                      name="email"
                      placeholder="you@example.com"
                      value={form.email}
                      onChange={handleChange}
                      required
                      className="sp-input"
                    />
                  </FormField>

                  <FormField label="Phone Number" required>
                    <input
                      type="tel"
                      name="phone"
                      placeholder="Enter phone number"
                      value={form.phone}
                      onChange={handleChange}
                      required
                      className="sp-input"
                    />
                  </FormField>
                </div>
              </div>

              {/* SECTION 02: PROFESSIONAL DETAILS */}
              <div className="sp-form-block">
                <div className="sp-block-head">
                  <span className="sp-block-num">02</span>
                  <div>
                    <h3>Professional Details</h3>
                    <small>Academic degree, experience, and focus areas</small>
                  </div>
                </div>

                <div className="sp-grid-2">
                  <FormField label="Qualification" required>
                    <input
                      type="text"
                      name="qualification"
                      placeholder="e.g. M.Sc. Clinical Psychology / M.Phil"
                      value={form.qualification}
                      onChange={handleChange}
                      required
                      className="sp-input"
                    />
                  </FormField>

                  <FormField label="Experience" required>
                    <input
                      type="text"
                      name="experience"
                      placeholder="e.g. 4 Years"
                      value={form.experience}
                      onChange={handleChange}
                      required
                      className="sp-input"
                    />
                  </FormField>

                  <div className="sp-full-width">
                    <FormField label="Specialization" required>
                      <input
                        type="text"
                        name="specialization"
                        placeholder="e.g. Anxiety, Academic Stress, Trauma Counselling"
                        value={form.specialization}
                        onChange={handleChange}
                        required
                        className="sp-input"
                      />
                    </FormField>
                  </div>
                </div>
              </div>

              {/* SECTION 03: BIO */}
              <div className="sp-form-block">
                <div className="sp-block-head">
                  <span className="sp-block-num">03</span>
                  <div>
                    <h3>About You</h3>
                    <small>Therapeutic approach visible on your profile</small>
                  </div>
                </div>

                <FormField label="Professional Bio">
                  <textarea
                    name="bio"
                    placeholder="Briefly share your counselling approach, languages spoken, and areas you support..."
                    value={form.bio}
                    onChange={handleChange}
                    rows={4}
                    className="sp-input sp-textarea"
                  />
                </FormField>
              </div>

              {/* SECTION 04: ACCOUNT SECURITY */}
              <div className="sp-form-block last">
                <div className="sp-block-head">
                  <span className="sp-block-num">04</span>
                  <div>
                    <h3>Account Security</h3>
                    <small>Set a password for your account</small>
                  </div>
                </div>

                <FormField label="Create Password" required>
                  <div className="sp-pass-wrap">
                    <input
                      type={showPassword ? "text" : "password"}
                      name="password"
                      placeholder="Minimum 6 characters"
                      value={form.password}
                      onChange={handleChange}
                      minLength={6}
                      required
                      className="sp-input sp-pass-input"
                    />
                    <button
                      type="button"
                      className="sp-pass-toggle"
                      onClick={() => setShowPassword((prev) => !prev)}
                    >
                      {showPassword ? "Hide" : "Show"}
                    </button>
                  </div>
                </FormField>
              </div>

              {/* VERIFICATION NOTICE */}
              <div className="sp-review-notice">
                <strong>Credential Verification</strong>
                <p>
                  Your qualifications are reviewed by the Swastprova admin team
                  before your profile is listed publicly.
                </p>
              </div>

              {/* ACTIONS */}
              <div className="sp-form-actions">
                <button
                  type="submit"
                  disabled={loading}
                  className="sp-btn-submit"
                >
                  {loading
                    ? "Submitting Application..."
                    : "Submit Psychologist Application →"}
                </button>

                <button
                  type="button"
                  onClick={() => navigate("/provider-profile")}
                  className="sp-btn-back"
                >
                  ← Go to My Profile
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* TRUST FOOTER */}
        <div className="sp-reg-trust">
          <span>✓ Secure Firebase Auth</span>
          <span>✓ Credential Verification</span>
          <span>✓ Confidential Care</span>
        </div>
      </div>

      <style>{`
        .sp-psych-reg-page {
          min-height: calc(100vh - 70px);
          background-color: #faf9f6;
          padding: 44px 20px 72px;
          color: #1c2523;
        }

        .sp-reg-container {
          max-width: 820px;
          margin: 0 auto;
        }

        .sp-reg-header {
          text-align: center;
          margin-bottom: 32px;
        }

        .sp-reg-pill {
          display: inline-block;
          padding: 5px 13px;
          border-radius: 999px;
          background-color: #e6efe9;
          color: #183f39;
          font-size: 0.74rem;
          font-weight: 700;
          letter-spacing: 0.08em;
          margin-bottom: 14px;
        }

        .sp-reg-header h1 {
          font-family: "Fraunces", Georgia, serif;
          font-size: clamp(1.95rem, 4vw, 2.8rem);
          line-height: 1.15;
          color: #1c2523;
          margin-bottom: 10px;
        }

        .sp-reg-header p {
          max-width: 560px;
          margin: 0 auto;
          font-size: 0.98rem;
          line-height: 1.65;
          color: #4e5d59;
        }

        .sp-reg-card {
          background-color: #ffffff;
          border: 1px solid #e3e0d8;
          border-radius: 18px;
          overflow: hidden;
          box-shadow: 0 10px 30px rgba(24, 63, 57, 0.05);
        }

        .sp-reg-accent-bar {
          height: 5px;
          width: 100%;
          background-color: #183f39;
        }

        .sp-reg-body {
          padding: 36px 38px;
        }

        .sp-reg-intro {
          padding-bottom: 20px;
          margin-bottom: 26px;
          border-bottom: 1px solid #eeece6;
        }

        .sp-reg-intro h2 {
          font-family: "Fraunces", Georgia, serif;
          font-size: 1.45rem;
          color: #1c2523;
          margin-bottom: 4px;
        }

        .sp-reg-intro p {
          font-size: 0.9rem;
          color: #5c6e69;
        }

        .sp-reg-error {
          padding: 12px 15px;
          margin-bottom: 22px;
          border-radius: 10px;
          background-color: #fef2f2;
          border: 1px solid #fecaca;
          color: #b91c1c;
          font-size: 0.9rem;
          font-weight: 500;
        }

        .sp-form-block {
          padding-bottom: 26px;
          margin-bottom: 26px;
          border-bottom: 1px solid #f1efe9;
        }

        .sp-form-block.last {
          border-bottom: none;
          margin-bottom: 20px;
          padding-bottom: 4px;
        }

        .sp-block-head {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 18px;
        }

        .sp-block-num {
          width: 32px;
          height: 32px;
          min-width: 32px;
          border-radius: 8px;
          background-color: #e6efe9;
          color: #183f39;
          font-size: 0.8rem;
          font-weight: 700;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .sp-block-head h3 {
          font-size: 1.05rem;
          font-weight: 700;
          color: #1c2523;
          margin-bottom: 2px;
        }

        .sp-block-head small {
          display: block;
          font-size: 0.82rem;
          color: #5c6e69;
        }

        .sp-grid-2 {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 16px;
        }

        .sp-full-width {
          grid-column: 1 / -1;
        }

        .sp-field {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .sp-label {
          font-size: 0.85rem;
          font-weight: 600;
          color: #1c2523;
        }

        .sp-req {
          color: #b91c1c;
          margin-left: 3px;
        }

        .sp-input {
          width: 100%;
          padding: 12px 14px;
          border-radius: 10px;
          border: 1px solid #cbd5cf;
          background-color: #faf9f6;
          color: #1c2523;
          font-size: 0.94rem;
          outline: none;
          transition: border-color 0.2s ease, background-color 0.2s ease;
        }

        .sp-input:focus {
          border-color: #183f39;
          background-color: #ffffff;
          box-shadow: 0 0 0 3px rgba(24, 63, 57, 0.08);
        }

        .sp-textarea {
          resize: vertical;
          min-height: 110px;
          line-height: 1.6;
        }

        .sp-pass-wrap {
          display: flex;
          align-items: center;
          border: 1px solid #cbd5cf;
          border-radius: 10px;
          background-color: #faf9f6;
        }

        .sp-pass-wrap:focus-within {
          border-color: #183f39;
          background-color: #ffffff;
          box-shadow: 0 0 0 3px rgba(24, 63, 57, 0.08);
        }

        .sp-pass-input {
          border: none;
          background: transparent;
          box-shadow: none !important;
        }

        .sp-pass-toggle {
          border: none;
          background: transparent;
          color: #183f39;
          font-size: 0.82rem;
          font-weight: 600;
          padding: 8px 14px;
          cursor: pointer;
        }

        .sp-review-notice {
          padding: 16px 18px;
          border-radius: 12px;
          background-color: #f3f1ec;
          border: 1px solid #e3e0d8;
          margin-bottom: 24px;
        }

        .sp-review-notice strong {
          display: block;
          font-size: 0.88rem;
          color: #183f39;
          margin-bottom: 4px;
        }

        .sp-review-notice p {
          font-size: 0.86rem;
          line-height: 1.55;
          color: #4e5d59;
        }

        .sp-form-actions {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .sp-btn-submit {
          width: 100%;
          padding: 14px 20px;
          border-radius: 10px;
          border: none;
          background-color: #183f39;
          color: #ffffff;
          font-size: 0.96rem;
          font-weight: 600;
          cursor: pointer;
          transition: background-color 0.2s ease;
        }

        .sp-btn-submit:hover:not(:disabled) {
          background-color: #24574f;
        }

        .sp-btn-submit:disabled {
          opacity: 0.65;
          cursor: not-allowed;
        }

        .sp-btn-back {
          width: 100%;
          padding: 12px 20px;
          border-radius: 10px;
          border: 1px solid #d5ddd8;
          background-color: #ffffff;
          color: #4e5d59;
          font-size: 0.9rem;
          font-weight: 600;
          cursor: pointer;
        }

        .sp-btn-back:hover {
          background-color: #f4f7f5;
          color: #183f39;
        }

        .sp-reg-trust {
          margin-top: 20px;
          display: flex;
          justify-content: center;
          flex-wrap: wrap;
          gap: 18px;
          font-size: 0.82rem;
          font-weight: 500;
          color: #5c6e69;
        }

        @media (max-width: 720px) {
          .sp-reg-body {
            padding: 24px 20px;
          }

          .sp-grid-2 {
            grid-template-columns: 1fr;
          }

          .sp-full-width {
            grid-column: auto;
          }
        }
      `}</style>
    </div>
  );
}

function FormField({ label, required, children }) {
  return (
    <div className="sp-field">
      <label className="sp-label">
        {label}
        {required && <span className="sp-req">*</span>}
      </label>
      {children}
    </div>
  );
}

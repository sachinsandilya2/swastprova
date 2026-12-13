import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import { doc, serverTimestamp, setDoc } from "firebase/firestore";
import { auth, db } from "../firebase";

const API_URL =
  import.meta.env.VITE_API_URL || "https://swastprova-2.onrender.com";

const ADMIN_EMAIL = "swastprova@gmail.com";

const Register = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    age: "",
    gender: "male",
    nearCity: "",
    password: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError("");
    setMessage("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setMessage("");

    const { name, email, age, gender, nearCity, password, confirmPassword } =
      formData;

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();
    const cleanCity = nearCity.trim();
    const numericAge = Number(age);

    // Validation
    if (!cleanName) {
      setError("Please enter your full name.");
      return;
    }

    if (!cleanEmail) {
      setError("Please enter your email address.");
      return;
    }

    if (!age.toString().trim() || Number.isNaN(numericAge) || numericAge < 10 || numericAge > 110) {
      setError("Please enter a valid age between 10 and 110.");
      return;
    }

    if (!cleanCity) {
      setError("Please enter your city or nearest town.");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(cleanEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    try {
      setLoading(true);

      // 1. Create Firebase Account
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        cleanEmail,
        password
      );

      const user = userCredential.user;

      // 2. Save User Name in Firebase Auth Profile
      await updateProfile(user, {
        displayName: cleanName,
      });

      // 3. Save User Profile (Age, Gender, City) in Firestore
      await setDoc(
        doc(db, "users", user.uid),
        {
          uid: user.uid,
          fullName: cleanName,
          email: cleanEmail,
          age: String(numericAge),
          gender,
          nearCity: cleanCity,
          role: "member",
          createdAt: serverTimestamp(),
        },
        { merge: true }
      );

      // 4. Send Backend Verification OTP + Notify swastprova@gmail.com
      const response = await fetch(`${API_URL}/register/send-otp`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          adminEmail: ADMIN_EMAIL,
          name: cleanName,
          email: cleanEmail,
          age: String(numericAge),
          gender,
          nearCity: cleanCity,
          password,
        }),
      });

      const responseText = await response.text();
      let data;

      try {
        data = JSON.parse(responseText);
      } catch {
        throw new Error("Server returned an invalid response.");
      }

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to send OTP.");
      }

      // 5. Save Temporary Registration Data
      sessionStorage.setItem(
        "swastprovaRegistration",
        JSON.stringify({
          name: cleanName,
          email: cleanEmail,
          age: String(numericAge),
          gender,
          nearCity: cleanCity,
          password,
          firebaseUid: user.uid,
        })
      );

      sessionStorage.setItem("swastprovaOTPEmail", cleanEmail);
      sessionStorage.setItem("swastprovaFirebaseUid", user.uid);

      // 6. Success Feedback & Redirect to OTP Page
      setMessage(
        "Account created successfully. OTP has been sent to your email."
      );

      setTimeout(() => {
        navigate("/verify-otp", {
          state: {
            email: cleanEmail,
            firebaseUid: user.uid,
          },
        });
      }, 700);
    } catch (err) {
      console.error("REGISTER ERROR:", err);

      if (err?.code === "auth/email-already-in-use") {
        setError("This email is already registered. Please login instead.");
      } else if (err?.code === "auth/invalid-email") {
        setError("Please enter a valid email address.");
      } else if (err?.code === "auth/weak-password") {
        setError("Password is too weak. Please use at least 6 characters.");
      } else if (err?.code === "auth/network-request-failed") {
        setError("Network error. Please check your internet connection.");
      } else {
        setError(err?.message || "Registration failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="sp-reg-auth-page">
      <div className="sp-reg-auth-shell">
        {/* =========================
            LEFT EDITORIAL PANEL
        ========================= */}
        <div className="sp-reg-auth-brand">
          <span className="sp-reg-eyebrow">SWASTPROVA</span>

          <h1>Start your journey toward a calmer, clearer mind.</h1>

          <p className="sp-reg-lead">
            Create your free Swastprova account to save your AI reflections,
            track your well-being progress, and connect with same-gender
            mentors or psychologists in your city.
          </p>

          <div className="sp-reg-quote">
            <strong>“Your wellbeing matters.”</strong>
            <span>
              Small, honest steps today build lasting strength tomorrow.
            </span>
          </div>

          <div className="sp-reg-pillars">
            <span>✓ Private &amp; Secure</span>
            <span>✓ Same-Gender Match</span>
            <span>✓ Local &amp; Online Care</span>
          </div>
        </div>

        {/* =========================
            RIGHT REGISTER FORM CARD
        ========================= */}
        <div className="sp-reg-auth-card">
          <div className="sp-reg-auth-header">
            <span className="sp-mobile-brand">SWASTPROVA</span>
            <h2>Create Account</h2>
            <p>Fill in your details to get started with Swastprova.</p>
          </div>

          <form onSubmit={handleSubmit} className="sp-reg-auth-form">
            {/* FULL NAME */}
            <div className="sp-field">
              <label htmlFor="reg-name">Full Name (or Alias)</label>
              <div className="sp-input-box">
                <input
                  id="reg-name"
                  type="text"
                  name="name"
                  placeholder="Enter your full name"
                  value={formData.name}
                  onChange={handleChange}
                  autoComplete="name"
                />
              </div>
            </div>

            {/* EMAIL */}
            <div className="sp-field">
              <label htmlFor="reg-email">Email Address</label>
              <div className="sp-input-box">
                <input
                  id="reg-email"
                  type="email"
                  name="email"
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  autoComplete="email"
                />
              </div>
            </div>

            {/* AGE & GENDER */}
            <div className="sp-grid-2">
              <div className="sp-field">
                <label htmlFor="reg-age">Your Age</label>
                <div className="sp-input-box">
                  <input
                    id="reg-age"
                    type="number"
                    name="age"
                    min="10"
                    max="110"
                    placeholder="e.g. 21"
                    value={formData.age}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="sp-field">
                <label htmlFor="reg-gender">Gender</label>
                <div className="sp-input-box">
                  <select
                    id="reg-gender"
                    name="gender"
                    value={formData.gender}
                    onChange={handleChange}
                  >
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                  </select>
                </div>
              </div>
            </div>

            {/* CITY / NEAREST TOWN */}
            <div className="sp-field">
              <label htmlFor="reg-city">Your City / Nearest Town</label>
              <div className="sp-input-box">
                <input
                  id="reg-city"
                  type="text"
                  name="nearCity"
                  placeholder="e.g. Patna, Muzaffarpur, Darbhanga, Delhi..."
                  value={formData.nearCity}
                  onChange={handleChange}
                />
              </div>
            </div>

            {/* PASSWORD */}
            <div className="sp-field">
              <label htmlFor="reg-password">Password</label>
              <div className="sp-input-box">
                <input
                  id="reg-password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Minimum 6 characters"
                  value={formData.password}
                  onChange={handleChange}
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  className="sp-toggle-pass"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            {/* CONFIRM PASSWORD */}
            <div className="sp-field">
              <label htmlFor="reg-confirm-password">Confirm Password</label>
              <div className="sp-input-box">
                <input
                  id="reg-confirm-password"
                  type={showConfirmPassword ? "text" : "password"}
                  name="confirmPassword"
                  placeholder="Re-enter your password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  className="sp-toggle-pass"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  aria-label={
                    showConfirmPassword
                      ? "Hide confirm password"
                      : "Show confirm password"
                  }
                >
                  {showConfirmPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            {/* ERROR ALERT */}
            {error && (
              <div className="sp-alert sp-alert-error" role="alert">
                {error}
              </div>
            )}

            {/* SUCCESS ALERT */}
            {message && (
              <div className="sp-alert sp-alert-success" role="status">
                {message}
              </div>
            )}

            {/* SUBMIT */}
            <button
              type="submit"
              disabled={loading}
              className="sp-submit-btn"
            >
              {loading ? "Creating Account..." : "Continue →"}
            </button>
          </form>

          {/* LOGIN LINK */}
          <div className="sp-reg-auth-footer">
            <span>Already have an account?</span>
            <button
              type="button"
              className="sp-link-btn"
              onClick={() => navigate("/login")}
            >
              Sign in
            </button>
          </div>

          <p className="sp-otp-note">
            We&apos;ll send a 6-digit verification code to your email to confirm
            your account.
          </p>
        </div>
      </div>

      <style>{`
        .sp-reg-auth-page {
          min-height: calc(100vh - 70px);
          background-color: #faf9f6;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 36px 20px;
          color: #1c2523;
        }

        .sp-reg-auth-shell {
          width: 100%;
          max-width: 1020px;
          display: grid;
          grid-template-columns: 1fr 1fr;
          background-color: #ffffff;
          border: 1px solid #e3e0d8;
          border-radius: 20px;
          overflow: hidden;
          box-shadow: 0 12px 36px rgba(24, 63, 57, 0.06);
        }

        /* LEFT BRAND PANEL */
        .sp-reg-auth-brand {
          background-color: #183f39;
          color: #ffffff;
          padding: 48px 42px;
          display: flex;
          flex-direction: column;
          justify-content: center;
        }

        .sp-reg-eyebrow {
          font-size: 0.75rem;
          font-weight: 700;
          letter-spacing: 0.12em;
          color: #a8cbc1;
          margin-bottom: 16px;
        }

        .sp-reg-auth-brand h1 {
          font-family: "Fraunces", Georgia, serif;
          font-size: clamp(1.85rem, 3vw, 2.35rem);
          line-height: 1.18;
          color: #ffffff;
          margin-bottom: 16px;
        }

        .sp-reg-lead {
          font-size: 0.96rem;
          line-height: 1.7;
          color: #d6e4de;
          margin-bottom: 28px;
        }

        .sp-reg-quote {
          padding: 20px;
          border-radius: 14px;
          background-color: rgba(255, 255, 255, 0.08);
          border: 1px solid rgba(255, 255, 255, 0.14);
          margin-bottom: 28px;
        }

        .sp-reg-quote strong {
          display: block;
          font-family: "Fraunces", Georgia, serif;
          font-size: 1.15rem;
          color: #ffffff;
          margin-bottom: 6px;
        }

        .sp-reg-quote span {
          display: block;
          font-size: 0.86rem;
          line-height: 1.5;
          color: #cfe0d9;
        }

        .sp-reg-pillars {
          display: flex;
          flex-wrap: wrap;
          gap: 14px;
          font-size: 0.82rem;
          font-weight: 600;
          color: #d6e4de;
        }

        /* RIGHT FORM CARD */
        .sp-reg-auth-card {
          padding: 36px 42px;
          display: flex;
          flex-direction: column;
          justify-content: center;
          background-color: #ffffff;
        }

        .sp-mobile-brand {
          display: none;
          font-size: 0.72rem;
          font-weight: 700;
          letter-spacing: 0.1em;
          color: #183f39;
          margin-bottom: 6px;
        }

        .sp-reg-auth-header {
          margin-bottom: 20px;
        }

        .sp-reg-auth-header h2 {
          font-family: "Fraunces", Georgia, serif;
          font-size: 1.85rem;
          color: #1c2523;
          margin-bottom: 6px;
        }

        .sp-reg-auth-header p {
          font-size: 0.92rem;
          color: #5c6e69;
        }

        .sp-reg-auth-form {
          display: flex;
          flex-direction: column;
          gap: 14px;
        }

        .sp-grid-2 {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
        }

        .sp-field {
          display: flex;
          flex-direction: column;
          gap: 5px;
        }

        .sp-field label {
          font-size: 0.84rem;
          font-weight: 600;
          color: #1c2523;
        }

        .sp-input-box {
          display: flex;
          align-items: center;
          border: 1px solid #cbd5cf;
          border-radius: 10px;
          background-color: #faf9f6;
          transition: border-color 0.2s ease, background-color 0.2s ease;
        }

        .sp-input-box:focus-within {
          border-color: #183f39;
          background-color: #ffffff;
          box-shadow: 0 0 0 3px rgba(24, 63, 57, 0.08);
        }

        .sp-input-box input,
        .sp-input-box select {
          flex: 1;
          min-width: 0;
          border: none;
          outline: none;
          background: transparent;
          padding: 11px 13px;
          font-size: 0.94rem;
          color: #1c2523;
          font-family: inherit;
        }

        .sp-toggle-pass {
          border: none;
          background: transparent;
          color: #183f39;
          font-size: 0.82rem;
          font-weight: 600;
          padding: 8px 14px;
          cursor: pointer;
        }

        .sp-alert {
          padding: 11px 14px;
          border-radius: 10px;
          font-size: 0.86rem;
          font-weight: 500;
          line-height: 1.5;
        }

        .sp-alert-error {
          background-color: #fef2f2;
          border: 1px solid #fecaca;
          color: #b91c1c;
        }

        .sp-alert-success {
          background-color: #e6efe9;
          border: 1px solid #b8d4c5;
          color: #183f39;
        }

        .sp-submit-btn {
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
          margin-top: 4px;
        }

        .sp-submit-btn:hover:not(:disabled) {
          background-color: #24574f;
        }

        .sp-submit-btn:disabled {
          opacity: 0.65;
          cursor: not-allowed;
        }

        .sp-reg-auth-footer {
          margin-top: 20px;
          padding-top: 14px;
          border-top: 1px solid #eeece6;
          text-align: center;
          font-size: 0.9rem;
          color: #5c6e69;
        }

        .sp-link-btn {
          border: none;
          background: transparent;
          color: #183f39;
          font-weight: 700;
          font-size: 0.9rem;
          margin-left: 6px;
          cursor: pointer;
          text-decoration: underline;
        }

        .sp-otp-note {
          margin-top: 12px;
          padding: 10px 12px;
          border-radius: 8px;
          background-color: #f3f1ec;
          color: #5c6e69;
          font-size: 0.78rem;
          text-align: center;
          line-height: 1.5;
        }

        /* RESPONSIVE */
        @media (max-width: 820px) {
          .sp-reg-auth-shell {
            grid-template-columns: 1fr;
            max-width: 480px;
          }

          .sp-reg-auth-brand {
            display: none;
          }

          .sp-mobile-brand {
            display: block;
          }

          .sp-reg-auth-card {
            padding: 32px 24px;
          }
        }

        @media (max-width: 480px) {
          .sp-grid-2 {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
};

export default Register;
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { signInWithEmailAndPassword } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "../firebase";

const Login = () => {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // =========================
  // LOGIN HANDLER (PRESERVED)
  // =========================
  const handleLogin = async (e) => {
    e.preventDefault();

    setError("");
    setMessage("");

    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail) {
      setError("Please enter your email address.");
      return;
    }

    if (!password) {
      setError("Please enter your password.");
      return;
    }

    try {
      setLoading(true);

      const userCredential = await signInWithEmailAndPassword(
        auth,
        cleanEmail,
        password
      );

      const user = userCredential.user;

      const userRef = doc(db, "users", user.uid);
      const userSnapshot = await getDoc(userRef);

      let userData = {
        uid: user.uid,
        email: user.email,
        name: user.displayName || "",
      };

      if (userSnapshot.exists()) {
        userData = {
          ...userData,
          ...userSnapshot.data(),
        };
      }

      localStorage.setItem("swastprovaUser", JSON.stringify(userData));

      setMessage("Login successful! Redirecting...");

      setTimeout(() => {
        navigate("/");
      }, 500);
    } catch (err) {
      console.error("LOGIN ERROR:", err);

      switch (err.code) {
        case "auth/invalid-email":
          setError("Please enter a valid email address.");
          break;
        case "auth/invalid-credential":
          setError("Invalid email or password.");
          break;
        case "auth/user-not-found":
          setError("No account found with this email.");
          break;
        case "auth/wrong-password":
          setError("Incorrect password.");
          break;
        case "auth/too-many-requests":
          setError("Too many failed attempts. Please try again later.");
          break;
        case "auth/network-request-failed":
          setError("Network error. Please check your internet connection.");
          break;
        case "auth/user-disabled":
          setError("This account has been disabled.");
          break;
        default:
          setError(err.message || "Login failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="sp-auth-page">
      <div className="sp-auth-shell">
        {/* =========================
            LEFT EDITORIAL PANEL
        ========================= */}
        <div className="sp-auth-brand">
          <span className="sp-auth-eyebrow">SWASTPROVA</span>

          <h1>Welcome back to your safe space.</h1>

          <p className="sp-auth-lead">
            Continue your personal well-being journey, revisit your saved AI
            conversations, and connect with mentors or psychologists.
          </p>

          <div className="sp-auth-quote">
            <strong>“Your wellbeing matters.”</strong>
            <span>
              Because no one should have to figure everything out alone.
            </span>
          </div>

          <div className="sp-auth-pillars">
            <span>✓ Private &amp; Encrypted</span>
            <span>✓ Saved AI History</span>
            <span>✓ Verified Support</span>
          </div>
        </div>

        {/* =========================
            RIGHT LOGIN FORM CARD
        ========================= */}
        <div className="sp-auth-card">
          <div className="sp-auth-header">
            <span className="sp-mobile-brand">SWASTPROVA</span>
            <h2>Sign in</h2>
            <p>Enter your credentials to access your Swastprova account.</p>
          </div>

          <form onSubmit={handleLogin} className="sp-auth-form">
            {/* EMAIL */}
            <div className="sp-field">
              <label htmlFor="login-email">Email Address</label>
              <div className="sp-input-box">
                <input
                  id="login-email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setError("");
                    setMessage("");
                  }}
                  autoComplete="email"
                />
              </div>
            </div>

            {/* PASSWORD */}
            <div className="sp-field">
              <label htmlFor="login-password">Password</label>
              <div className="sp-input-box">
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError("");
                    setMessage("");
                  }}
                  autoComplete="current-password"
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

            {/* SUBMIT BUTTON */}
            <button
              type="submit"
              disabled={loading}
              className="sp-submit-btn"
            >
              {loading ? "Signing in..." : "Sign in →"}
            </button>
          </form>

          {/* REGISTER LINK */}
          <div className="sp-auth-footer">
            <span>Don&apos;t have an account?</span>
            <button
              type="button"
              className="sp-link-btn"
              onClick={() => navigate("/register")}
            >
              Create Account
            </button>
          </div>

          <p className="sp-security-note">
            Protected by Firebase Authentication. Your personal reflections remain
            private.
          </p>
        </div>
      </div>

      <style>{`
        .sp-auth-page {
          min-height: calc(100vh - 70px);
          background-color: #faf9f6;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 36px 20px;
          color: #1c2523;
        }

        .sp-auth-shell {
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
        .sp-auth-brand {
          background-color: #183f39;
          color: #ffffff;
          padding: 48px 42px;
          display: flex;
          flex-direction: column;
          justify-content: center;
        }

        .sp-auth-eyebrow {
          font-size: 0.75rem;
          font-weight: 700;
          letter-spacing: 0.12em;
          color: #a8cbc1;
          margin-bottom: 16px;
        }

        .sp-auth-brand h1 {
          font-family: "Fraunces", Georgia, serif;
          font-size: clamp(1.85rem, 3vw, 2.4rem);
          line-height: 1.18;
          color: #ffffff;
          margin-bottom: 16px;
        }

        .sp-auth-lead {
          font-size: 0.96rem;
          line-height: 1.7;
          color: #d6e4de;
          margin-bottom: 28px;
        }

        .sp-auth-quote {
          padding: 20px;
          border-radius: 14px;
          background-color: rgba(255, 255, 255, 0.08);
          border: 1px solid rgba(255, 255, 255, 0.14);
          margin-bottom: 28px;
        }

        .sp-auth-quote strong {
          display: block;
          font-family: "Fraunces", Georgia, serif;
          font-size: 1.15rem;
          color: #ffffff;
          margin-bottom: 6px;
        }

        .sp-auth-quote span {
          display: block;
          font-size: 0.86rem;
          line-height: 1.5;
          color: #cfe0d9;
        }

        .sp-auth-pillars {
          display: flex;
          flex-wrap: wrap;
          gap: 14px;
          font-size: 0.82rem;
          font-weight: 600;
          color: #d6e4de;
        }

        /* RIGHT FORM CARD */
        .sp-auth-card {
          padding: 46px 42px;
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

        .sp-auth-header {
          margin-bottom: 26px;
        }

        .sp-auth-header h2 {
          font-family: "Fraunces", Georgia, serif;
          font-size: 1.85rem;
          color: #1c2523;
          margin-bottom: 6px;
        }

        .sp-auth-header p {
          font-size: 0.92rem;
          color: #5c6e69;
        }

        .sp-auth-form {
          display: flex;
          flex-direction: column;
          gap: 18px;
        }

        .sp-field {
          display: flex;
          flex-direction: column;
          gap: 7px;
        }

        .sp-field label {
          font-size: 0.85rem;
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

        .sp-input-box input {
          flex: 1;
          min-width: 0;
          border: none;
          outline: none;
          background: transparent;
          padding: 13px 14px;
          font-size: 0.95rem;
          color: #1c2523;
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
        }

        .sp-submit-btn:hover:not(:disabled) {
          background-color: #24574f;
        }

        .sp-submit-btn:disabled {
          opacity: 0.65;
          cursor: not-allowed;
        }

        .sp-auth-footer {
          margin-top: 24px;
          padding-top: 18px;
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

        .sp-security-note {
          margin-top: 16px;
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
          .sp-auth-shell {
            grid-template-columns: 1fr;
            max-width: 480px;
          }

          .sp-auth-brand {
            display: none;
          }

          .sp-mobile-brand {
            display: block;
          }

          .sp-auth-card {
            padding: 32px 24px;
          }
        }
      `}</style>
    </div>
  );
};

export default Login;
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
} from "firebase/auth";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "../firebase";

const Login = () => {
  const navigate = useNavigate();

  const [loginRole, setLoginRole] = useState("student"); // "student" | "mentor" | "psychologist"
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const redirectByRole = (role) => {
    if (role === "mentor" || role === "psychologist") {
      navigate("/provider-profile");
    } else {
      navigate("/");
    }
  };

  // Shared helper to save Google user in Firestore & localStorage
  const saveGoogleUserAndRedirect = async (user) => {
    const userRef = doc(db, "users", user.uid);
    const userSnapshot = await getDoc(userRef);

    let userData;

    if (userSnapshot.exists()) {
      userData = {
        uid: user.uid,
        email: user.email,
        name: user.displayName || "",
        photoURL: user.photoURL || "",
        ...userSnapshot.data(),
      };
    } else {
      userData = {
        uid: user.uid,
        email: user.email,
        name: user.displayName || "Swastprova User",
        fullName: user.displayName || "Swastprova User",
        photoURL: user.photoURL || "",
        role: "member",
        verified: true,
        createdAt: serverTimestamp(),
      };

      await setDoc(userRef, userData);
    }

    localStorage.setItem("swastprovaUser", JSON.stringify(userData));
    setMessage("Instant login successful! Redirecting...");

    setTimeout(() => {
      redirectByRole(loginRole);
    }, 500);
  };

  // Handle redirect result if popup was blocked and redirect fallback ran
  useEffect(() => {
    const handleRedirectLogin = async () => {
      try {
        setGoogleLoading(true);
        const result = await getRedirectResult(auth);
        if (result?.user) {
          await saveGoogleUserAndRedirect(result.user);
        }
      } catch (err) {
        console.error("GOOGLE REDIRECT LOGIN ERROR:", err);
        setError(err.message || "Google sign-in failed. Please try again.");
      } finally {
        setGoogleLoading(false);
      }
    };

    handleRedirectLogin();
  }, []);

  // =========================
  // EMAIL LOGIN HANDLER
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

      // Agar Mentor ya Psychologist select kiya hai, to providers collection check karein
      if (loginRole === "mentor" || loginRole === "psychologist") {
        const provRef = doc(db, "providers", user.uid);
        const provSnap = await getDoc(provRef);

        if (provSnap.exists()) {
          const provData = provSnap.data();
          const userData = {
            uid: user.uid,
            email: user.email,
            name: provData.name || user.displayName || "",
            role: provData.role || loginRole,
            ...provData,
          };
          localStorage.setItem("swastprovaUser", JSON.stringify(userData));
          setMessage(
            `Welcome back, ${
              provData.role === "mentor" ? "Mentor" : "Psychologist"
            }! Redirecting to your profile...`
          );
          setTimeout(() => {
            navigate("/provider-profile");
          }, 500);
          return;
        }
      }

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
        redirectByRole(loginRole);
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

  // =========================
  // GOOGLE 1-CLICK LOGIN (POPUP + REDIRECT FALLBACK)
  // =========================
  const handleGoogleLogin = async () => {
    setError("");
    setMessage("");

    const provider = new GoogleAuthProvider();

    try {
      setGoogleLoading(true);
      const result = await signInWithPopup(auth, provider);
      await saveGoogleUserAndRedirect(result.user);
    } catch (err) {
      console.error("GOOGLE LOGIN ERROR:", err);

      if (err.code === "auth/popup-blocked") {
        await signInWithRedirect(auth, provider);
        return;
      }

      if (err.code === "auth/popup-closed-by-user") {
        setError("Google sign-in popup was closed.");
      } else {
        setError(err.message || "Google sign-in failed. Please try again.");
      }
    } finally {
      setGoogleLoading(false);
    }
  };

  const roleLabels = {
    student: "Student",
    mentor: "Mentor",
    psychologist: "Psychologist",
  };

  const registerRoute =
    loginRole === "mentor"
      ? "/mentor-register"
      : loginRole === "psychologist"
      ? "/psychologist-register"
      : "/register";

  const registerText =
    loginRole === "mentor"
      ? "Register as Mentor"
      : loginRole === "psychologist"
      ? "Register as Psychologist"
      : "Create Account";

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
            Continue your personal well-being journey, manage your sessions, and
            connect with students, mentors, or psychologists.
          </p>

          <div className="sp-auth-quote">
            <strong>“Your wellbeing matters.”</strong>
            <span>
              Because no one should have to figure everything out alone.
            </span>
          </div>

          <div className="sp-auth-pillars">
            <span>✓ Private &amp; Encrypted</span>
            <span>✓ Instant Access (No OTP)</span>
            <span>✓ Verified Support</span>
          </div>
        </div>

        {/* =========================
            RIGHT LOGIN FORM CARD
        ========================= */}
        <div className="sp-auth-card">
          <div className="sp-auth-header">
            <span className="sp-mobile-brand">SWASTPROVA</span>
            <h2>Sign in as {roleLabels[loginRole]}</h2>
            <p>Select your role below and sign in to continue.</p>
          </div>

          {/* ROLE SELECTOR: STUDENT | MENTOR | PSYCHOLOGIST */}
          <div className="sp-role-tabs" role="tablist" aria-label="Login role">
            <button
              type="button"
              role="tab"
              aria-selected={loginRole === "student"}
              className={`sp-role-tab ${
                loginRole === "student" ? "active" : ""
              }`}
              onClick={() => {
                setLoginRole("student");
                setError("");
                setMessage("");
              }}
            >
              Student
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={loginRole === "mentor"}
              className={`sp-role-tab ${
                loginRole === "mentor" ? "active" : ""
              }`}
              onClick={() => {
                setLoginRole("mentor");
                setError("");
                setMessage("");
              }}
            >
              Mentor
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={loginRole === "psychologist"}
              className={`sp-role-tab ${
                loginRole === "psychologist" ? "active" : ""
              }`}
              onClick={() => {
                setLoginRole("psychologist");
                setError("");
                setMessage("");
              }}
            >
              Psychologist
            </button>
          </div>

          {/* 1-CLICK GOOGLE BUTTON (Student login ke liye) */}
          {loginRole === "student" && (
            <>
              <button
                type="button"
                onClick={handleGoogleLogin}
                disabled={googleLoading || loading}
                className="sp-google-btn"
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path
                    fill="#4285F4"
                    d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
                  />
                </svg>
                {googleLoading ? "Connecting..." : "Continue with Google"}
              </button>

              <div className="sp-divider">
                <span>or sign in with email</span>
              </div>
            </>
          )}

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
              disabled={loading || googleLoading}
              className="sp-submit-btn"
            >
              {loading
                ? "Signing in..."
                : `Sign in as ${roleLabels[loginRole]} →`}
            </button>
          </form>

          {/* REGISTER LINK */}
          <div className="sp-auth-footer">
            <span>
              {loginRole === "student"
                ? "Don't have an account?"
                : `New ${roleLabels[loginRole]}?`}
            </span>
            <button
              type="button"
              className="sp-link-btn"
              onClick={() => navigate(registerRoute)}
            >
              {registerText}
            </button>
          </div>

          <p className="sp-security-note">
            Your account is securely encrypted. Your personal reflections remain
            completely private.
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
          margin-bottom: 18px;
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

        /* ROLE TABS */
        .sp-role-tabs {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 8px;
          padding: 5px;
          border-radius: 12px;
          background-color: #f3f1ec;
          border: 1px solid #e3e0d8;
          margin-bottom: 20px;
        }

        .sp-role-tab {
          padding: 10px 8px;
          border-radius: 8px;
          border: none;
          background: transparent;
          color: #4e5d59;
          font-size: 0.86rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.18s ease;
        }

        .sp-role-tab:hover {
          color: #183f39;
        }

        .sp-role-tab.active {
          background-color: #183f39;
          color: #ffffff;
          box-shadow: 0 2px 6px rgba(24, 63, 57, 0.18);
        }

        .sp-google-btn {
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          padding: 12px 16px;
          border-radius: 10px;
          border: 1px solid #cbd5cf;
          background-color: #ffffff;
          color: #1c2523;
          font-size: 0.94rem;
          font-weight: 600;
          cursor: pointer;
          transition: background-color 0.2s ease, border-color 0.2s ease;
        }

        .sp-google-btn:hover:not(:disabled) {
          background-color: #f3f1ec;
          border-color: #9db0a7;
        }

        .sp-google-btn:disabled {
          opacity: 0.65;
          cursor: not-allowed;
        }

        .sp-divider {
          display: flex;
          align-items: center;
          text-align: center;
          margin: 18px 0;
          color: #7c8d88;
          font-size: 0.8rem;
        }

        .sp-divider::before,
        .sp-divider::after {
          content: "";
          flex: 1;
          border-bottom: 1px solid #e3e0d8;
        }

        .sp-divider span {
          padding: 0 12px;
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

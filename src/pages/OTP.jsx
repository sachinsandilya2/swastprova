import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { auth } from "../firebase";

const API_URL =
  import.meta.env.VITE_API_URL || "https://swastprova-2.onrender.com";

const OTP = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const email =
    location.state?.email ||
    sessionStorage.getItem("swastprovaOTPEmail") ||
    "";

  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [timer, setTimer] = useState(60);

  // =========================
  // SAVE EMAIL IN SESSION
  // =========================
  useEffect(() => {
    if (email) {
      sessionStorage.setItem("swastprovaOTPEmail", email);
    }
  }, [email]);

  // =========================
  // RESEND COUNTDOWN TIMER
  // =========================
  useEffect(() => {
    if (timer <= 0) return;

    const interval = setInterval(() => {
      setTimer((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [timer]);

  // =========================
  // VERIFY OTP
  // =========================
  const handleVerifyOTP = async (e) => {
    e.preventDefault();

    setError("");
    setMessage("");

    if (!email) {
      setError("Email information is missing. Please register again.");
      return;
    }

    if (!/^\d{6}$/.test(otp)) {
      setError("Please enter a valid 6-digit OTP.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(`${API_URL}/register/verify-otp`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          otp,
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
        throw new Error(data.message || "Invalid or expired OTP.");
      }

      const firebaseUser = auth.currentUser;

      if (firebaseUser) {
        sessionStorage.setItem("swastprovaFirebaseUid", firebaseUser.uid);
        sessionStorage.setItem(
          "swastprovaUserEmail",
          firebaseUser.email || email
        );

        if (firebaseUser.displayName) {
          sessionStorage.setItem(
            "swastprovaUserName",
            firebaseUser.displayName
          );
        }
      }

      sessionStorage.removeItem("swastprovaOTPEmail");
      sessionStorage.removeItem("swastprovaRegistration");

      setMessage("Email verified successfully! Redirecting to sign in...");

      setTimeout(() => {
        navigate("/login", {
          state: {
            email: email.trim().toLowerCase(),
            registered: true,
          },
        });
      }, 1200);
    } catch (err) {
      console.error("OTP VERIFICATION ERROR:", err);
      setError(
        err.message || "OTP verification failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // =========================
  // RESEND OTP
  // =========================
  const handleResendOTP = async () => {
    setError("");
    setMessage("");

    if (!email) {
      setError("Email information is missing. Please register again.");
      return;
    }

    if (timer > 0) return;

    try {
      setResending(true);

      const response = await fetch(`${API_URL}/register/resend-otp`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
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
        throw new Error(data.message || "Unable to resend OTP.");
      }

      setMessage("A new 6-digit OTP has been sent to your email.");
      setOtp("");
      setTimer(60);
    } catch (err) {
      console.error("RESEND OTP ERROR:", err);
      setError(err.message || "Unable to resend OTP.");
    } finally {
      setResending(false);
    }
  };

  // =========================
  // BACK TO REGISTER
  // =========================
  const handleBack = () => {
    sessionStorage.removeItem("swastprovaOTPEmail");
    sessionStorage.removeItem("swastprovaRegistration");
    navigate("/register");
  };

  return (
    <div className="sp-otp-page">
      <div className="sp-otp-card">
        <div className="sp-otp-accent-bar" />

        <div className="sp-otp-body">
          <span className="sp-otp-pill">EMAIL VERIFICATION</span>

          <h1>Verify Your Email</h1>

          <p className="sp-otp-subtitle">
            We&apos;ve sent a 6-digit verification code to
          </p>

          <div className="sp-otp-email">{email || "your email address"}</div>

          <form onSubmit={handleVerifyOTP} className="sp-otp-form">
            <label htmlFor="otp-code" className="sp-otp-label">
              Enter 6-Digit Code
            </label>

            <input
              id="otp-code"
              type="text"
              inputMode="numeric"
              maxLength={6}
              autoFocus
              value={otp}
              placeholder="000000"
              onChange={(e) => {
                const value = e.target.value.replace(/\D/g, "");
                setOtp(value);
                setError("");
                setMessage("");
              }}
              className="sp-otp-input"
              autoComplete="one-time-code"
            />

            {error && (
              <div className="sp-alert sp-alert-error" role="alert">
                {error}
              </div>
            )}

            {message && (
              <div className="sp-alert sp-alert-success" role="status">
                {message}
              </div>
            )}

            <button
              type="submit"
              disabled={loading || otp.length !== 6}
              className="sp-otp-submit"
            >
              {loading ? "Verifying Code..." : "Verify OTP →"}
            </button>
          </form>

          {/* RESEND SECTION */}
          <div className="sp-otp-resend">
            {timer > 0 ? (
              <span>
                Resend code in <strong>{timer}s</strong>
              </span>
            ) : (
              <button
                type="button"
                onClick={handleResendOTP}
                disabled={resending}
                className="sp-otp-resend-btn"
              >
                {resending ? "Sending new code..." : "Resend Verification Code"}
              </button>
            )}
          </div>

          {/* BACK LINK */}
          <button
            type="button"
            onClick={handleBack}
            className="sp-otp-back-btn"
          >
            ← Back to Registration
          </button>

          <p className="sp-otp-note">
            Your verification code is private. Never share your OTP with anyone.
          </p>
        </div>
      </div>

      <style>{`
        .sp-otp-page {
          min-height: calc(100vh - 70px);
          background-color: #faf9f6;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 36px 20px;
          color: #1c2523;
        }

        .sp-otp-card {
          width: 100%;
          max-width: 460px;
          background-color: #ffffff;
          border: 1px solid #e3e0d8;
          border-radius: 18px;
          overflow: hidden;
          box-shadow: 0 12px 36px rgba(24, 63, 57, 0.06);
        }

        .sp-otp-accent-bar {
          height: 5px;
          width: 100%;
          background-color: #183f39;
        }

        .sp-otp-body {
          padding: 38px 34px 32px;
          text-align: center;
        }

        .sp-otp-pill {
          display: inline-block;
          padding: 5px 13px;
          border-radius: 999px;
          background-color: #e6efe9;
          color: #183f39;
          font-size: 0.72rem;
          font-weight: 700;
          letter-spacing: 0.08em;
          margin-bottom: 14px;
        }

        .sp-otp-body h1 {
          font-family: "Fraunces", Georgia, serif;
          font-size: clamp(1.7rem, 4vw, 2.15rem);
          color: #1c2523;
          margin-bottom: 8px;
        }

        .sp-otp-subtitle {
          font-size: 0.92rem;
          color: #5c6e69;
          margin-bottom: 6px;
        }

        .sp-otp-email {
          display: inline-block;
          padding: 6px 14px;
          border-radius: 8px;
          background-color: #f3f1ec;
          color: #183f39;
          font-size: 0.9rem;
          font-weight: 700;
          margin-bottom: 26px;
          word-break: break-word;
          overflow-wrap: anywhere;
        }

        .sp-otp-form {
          display: flex;
          flex-direction: column;
          gap: 14px;
          text-align: left;
        }

        .sp-otp-label {
          font-size: 0.85rem;
          font-weight: 600;
          color: #1c2523;
        }

        .sp-otp-input {
          width: 100%;
          padding: 15px 12px;
          border-radius: 10px;
          border: 1.5px solid #cbd5cf;
          background-color: #faf9f6;
          text-align: center;
          letter-spacing: 10px;
          font-size: 1.65rem;
          font-weight: 700;
          color: #1c2523;
          outline: none;
          transition: border-color 0.2s ease, background-color 0.2s ease;
        }

        .sp-otp-input:focus {
          border-color: #183f39;
          background-color: #ffffff;
          box-shadow: 0 0 0 3px rgba(24, 63, 57, 0.08);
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

        .sp-otp-submit {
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

        .sp-otp-submit:hover:not(:disabled) {
          background-color: #24574f;
        }

        .sp-otp-submit:disabled {
          opacity: 0.55;
          cursor: not-allowed;
        }

        .sp-otp-resend {
          margin-top: 22px;
          font-size: 0.88rem;
          color: #5c6e69;
        }

        .sp-otp-resend strong {
          color: #183f39;
        }

        .sp-otp-resend-btn {
          border: none;
          background: transparent;
          color: #183f39;
          font-weight: 700;
          font-size: 0.88rem;
          text-decoration: underline;
          cursor: pointer;
        }

        .sp-otp-back-btn {
          margin-top: 14px;
          border: none;
          background: transparent;
          color: #5c6e69;
          font-size: 0.85rem;
          font-weight: 600;
          cursor: pointer;
        }

        .sp-otp-back-btn:hover {
          color: #183f39;
        }

        .sp-otp-note {
          margin-top: 22px;
          padding: 10px 12px;
          border-radius: 8px;
          background-color: #f3f1ec;
          color: #5c6e69;
          font-size: 0.78rem;
          line-height: 1.5;
        }

        @media (max-width: 480px) {
          .sp-otp-body {
            padding: 28px 20px 24px;
          }

          .sp-otp-input {
            font-size: 1.4rem;
            letter-spacing: 7px;
          }
        }
      `}</style>
    </div>
  );
};

export default OTP;
import { useEffect, useState } from "react";

export default function SplashScreen({ onFinish }) {
  const [fadeOut, setFadeOut] = useState(false);

  useEffect(() => {
    const fadeTimer = setTimeout(() => {
      setFadeOut(true);
    }, 550);

    const endTimer = setTimeout(() => {
      if (onFinish) onFinish();
    }, 850);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(endTimer);
    };
  }, [onFinish]);

  return (
    <div className={`sp-splash ${fadeOut ? "sp-splash-hide" : ""}`}>
      <div className="sp-splash-content">
        <img
          src="/logo.jpg"
          alt="Swastprova Logo"
          className="sp-splash-logo"
        />
        <span className="sp-splash-name">SWASTPROVA</span>
        <span className="sp-splash-tagline">
          Your Mind. Your Health. Your Future.
        </span>
      </div>

      <style>{`
        .sp-splash {
          position: fixed;
          inset: 0;
          z-index: 9999;
          background-color: #f7f8f6;
          display: flex;
          align-items: center;
          justify-content: center;
          opacity: 1;
          transition: opacity 0.3s ease;
        }

        .sp-splash-hide {
          opacity: 0;
          pointer-events: none;
        }

        .sp-splash-content {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 10px;
          animation: spPulse 0.5s ease-out;
          text-align: center;
          padding: 0 16px;
        }

        .sp-splash-logo {
          width: 140px;
          height: 140px;
          object-fit: contain;
        }

        .sp-splash-name {
          font-family: Georgia, serif;
          font-size: 1.45rem;
          font-weight: 700;
          letter-spacing: 0.14em;
          color: #183f39;
        }

        .sp-splash-tagline {
          font-family: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
          font-size: 0.92rem;
          font-weight: 500;
          letter-spacing: 0.04em;
          color: #4e5d59;
        }

        @keyframes spPulse {
          0% {
            opacity: 0;
            transform: scale(0.9);
          }
          100% {
            opacity: 1;
            transform: scale(1);
          }
        }
      `}</style>
    </div>
  );
}

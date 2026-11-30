import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import logo from "../assets/logo.png.jpg";

const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  const closeMenu = () => {
    setMenuOpen(false);
  };

  const isActive = (path) =>
    location.pathname.toLowerCase() === path.toLowerCase();

  return (
    <nav className="sp-navbar">
      <div className="sp-nav-container">
        {/* LOGO */}
        <Link to="/" className="sp-nav-logo" onClick={closeMenu}>
          <img src={logo} alt="Swastprova Logo" />
          <span>Swastprova</span>
        </Link>

        {/* DESKTOP NAVIGATION */}
        <div className="sp-nav-links">
          <Link to="/" className={isActive("/") ? "active" : ""}>
            Home
          </Link>
          <Link to="/health" className={isActive("/health") ? "active" : ""}>
            Health
          </Link>
          <Link
            to="/psychologists"
            className={isActive("/psychologists") ? "active" : ""}
          >
            Psychologists
          </Link>
          <Link to="/mentors" className={isActive("/mentors") ? "active" : ""}>
            Mentors
          </Link>
          <Link
            to="/liveChat"
            className={`sp-live-link ${isActive("/livechat") ? "active" : ""}`}
          >
            Life Compass AI
          </Link>
        </div>

        {/* DESKTOP ACTIONS */}
        <div className="sp-nav-actions">
          <Link to="/login" className="sp-login-btn">
            Login
          </Link>
          <Link to="/register" className="sp-register-btn">
            Register
          </Link>
          <Link to="/psychologists" className="sp-support-btn">
            Get Support
          </Link>
        </div>

        {/* MOBILE MENU BUTTON */}
        <button
          type="button"
          className={`sp-mobile-toggle ${menuOpen ? "open" : ""}`}
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
          aria-expanded={menuOpen}
        >
          <span />
          <span />
          <span />
        </button>
      </div>

      {/* MOBILE DRAWER */}
      <div className={`sp-mobile-drawer ${menuOpen ? "show" : ""}`}>
        <Link
          to="/"
          className={isActive("/") ? "active" : ""}
          onClick={closeMenu}
        >
          Home
        </Link>

        <Link
          to="/health"
          className={isActive("/health") ? "active" : ""}
          onClick={closeMenu}
        >
          Health
        </Link>

        <Link
          to="/psychologists"
          className={isActive("/psychologists") ? "active" : ""}
          onClick={closeMenu}
        >
          Psychologists
        </Link>

        <Link
          to="/mentors"
          className={isActive("/mentors") ? "active" : ""}
          onClick={closeMenu}
        >
          Mentors
        </Link>

        <Link
          to="/liveChat"
          className={`sp-mob-live ${isActive("/livechat") ? "active" : ""}`}
          onClick={closeMenu}
        >
          Life Compass AI
        </Link>

        <div className="sp-mob-divider" />

        <div className="sp-mob-auth-row">
          <Link to="/login" className="sp-mob-login" onClick={closeMenu}>
            Login
          </Link>
          <Link to="/register" className="sp-mob-register" onClick={closeMenu}>
            Register
          </Link>
        </div>

        <Link
          to="/psychologists"
          className="sp-mob-support"
          onClick={closeMenu}
        >
          Get Support →
        </Link>
      </div>

      <style>{`
        .sp-navbar {
          position: sticky;
          top: 0;
          z-index: 1000;
          width: 100%;
          background-color: rgba(250, 249, 246, 0.94);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          border-bottom: 1px solid #e3e0d8;
        }

        .sp-nav-container {
          max-width: 1180px;
          margin: 0 auto;
          padding: 13px 20px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 18px;
        }

        /* LOGO */
        .sp-nav-logo {
          display: flex;
          align-items: center;
          gap: 10px;
          text-decoration: none;
          color: #1c2523;
          font-family: "Fraunces", Georgia, serif;
          font-size: 1.32rem;
          font-weight: 700;
          letter-spacing: -0.02em;
          white-space: nowrap;
        }

        .sp-nav-logo img {
          width: 38px;
          height: 38px;
          object-fit: contain;
          border-radius: 9px;
          border: 1px solid #e3e0d8;
        }

        /* DESKTOP LINKS */
        .sp-nav-links {
          display: flex;
          align-items: center;
          gap: 22px;
        }

        .sp-nav-links a {
          position: relative;
          text-decoration: none;
          color: #4e5d59;
          font-size: 0.9rem;
          font-weight: 600;
          padding: 4px 0;
          transition: color 0.2s ease;
          white-space: nowrap;
        }

        .sp-nav-links a:hover,
        .sp-nav-links a.active {
          color: #183f39;
        }

        .sp-nav-links a::after {
          content: "";
          position: absolute;
          left: 0;
          bottom: -3px;
          width: 0;
          height: 2px;
          border-radius: 2px;
          background-color: #183f39;
          transition: width 0.22s ease;
        }

        .sp-nav-links a:hover::after,
        .sp-nav-links a.active::after {
          width: 100%;
        }

        .sp-live-link {
          color: #183f39 !important;
          font-weight: 700 !important;
        }

        /* DESKTOP RIGHT ACTIONS */
        .sp-nav-actions {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .sp-login-btn {
          padding: 8px 14px;
          border: 1px solid #cbd5cf;
          border-radius: 9px;
          background-color: #ffffff;
          color: #1c2523;
          text-decoration: none;
          font-size: 0.88rem;
          font-weight: 600;
          white-space: nowrap;
        }

        .sp-login-btn:hover {
          border-color: #183f39;
          color: #183f39;
        }

        .sp-register-btn {
          padding: 8px 14px;
          border-radius: 9px;
          background-color: #e6efe9;
          border: 1px solid #c3d9ce;
          color: #183f39;
          text-decoration: none;
          font-size: 0.88rem;
          font-weight: 700;
          white-space: nowrap;
        }

        .sp-register-btn:hover {
          background-color: #d6e7dd;
        }

        .sp-support-btn {
          padding: 9px 16px;
          border-radius: 9px;
          background-color: #183f39;
          color: #ffffff;
          text-decoration: none;
          font-size: 0.88rem;
          font-weight: 600;
          white-space: nowrap;
        }

        .sp-support-btn:hover {
          background-color: #24574f;
        }

        /* MOBILE TOGGLE */
        .sp-mobile-toggle {
          display: none;
          width: 42px;
          height: 42px;
          border: 1px solid #cbd5cf;
          border-radius: 10px;
          background-color: #ffffff;
          cursor: pointer;
          padding: 9px;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 5px;
        }

        .sp-mobile-toggle span {
          display: block;
          width: 21px;
          height: 2px;
          border-radius: 4px;
          background-color: #1c2523;
          transition: transform 0.22s ease, opacity 0.22s ease;
        }

        .sp-mobile-toggle.open span:nth-child(1) {
          transform: translateY(7px) rotate(45deg);
        }

        .sp-mobile-toggle.open span:nth-child(2) {
          opacity: 0;
        }

        .sp-mobile-toggle.open span:nth-child(3) {
          transform: translateY(-7px) rotate(-45deg);
        }

        .sp-mobile-drawer {
          display: none;
        }

        /* TABLET COMPACT */
        @media (max-width: 980px) {
          .sp-nav-links {
            gap: 14px;
          }

          .sp-nav-links a {
            font-size: 0.84rem;
          }

          .sp-login-btn,
          .sp-register-btn,
          .sp-support-btn {
            padding: 8px 11px;
            font-size: 0.82rem;
          }
        }

        /* MOBILE BREAKPOINT */
        @media (max-width: 820px) {
          .sp-nav-links,
          .sp-nav-actions {
            display: none;
          }

          .sp-mobile-toggle {
            display: flex;
          }

          .sp-mobile-drawer {
            display: flex;
            flex-direction: column;
            max-height: 0;
            overflow: hidden;
            opacity: 0;
            background-color: #faf9f6;
            padding: 0 18px;
            border-top: 1px solid transparent;
            transition: max-height 0.3s ease, opacity 0.2s ease, padding 0.3s ease;
          }

          .sp-mobile-drawer.show {
            max-height: 520px;
            opacity: 1;
            padding: 12px 18px 20px;
            border-top-color: #e3e0d8;
          }

          .sp-mobile-drawer > a {
            padding: 12px 12px;
            border-radius: 9px;
            text-decoration: none;
            color: #364542;
            font-size: 0.95rem;
            font-weight: 600;
          }

          .sp-mobile-drawer > a:hover,
          .sp-mobile-drawer > a.active {
            background-color: #e6efe9;
            color: #183f39;
          }

          .sp-mob-live {
            color: #183f39 !important;
            font-weight: 700 !important;
          }

          .sp-mob-divider {
            height: 1px;
            background-color: #e3e0d8;
            margin: 10px 0 12px;
          }

          .sp-mob-auth-row {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 10px;
            margin-bottom: 10px;
          }

          .sp-mob-login,
          .sp-mob-register {
            padding: 11px;
            border-radius: 9px;
            text-align: center;
            text-decoration: none;
            font-size: 0.9rem;
            font-weight: 600;
          }

          .sp-mob-login {
            background-color: #ffffff;
            border: 1px solid #cbd5cf;
            color: #1c2523;
          }

          .sp-mob-register {
            background-color: #e6efe9;
            border: 1px solid #c3d9ce;
            color: #183f39;
          }

          .sp-mob-support {
            background-color: #183f39 !important;
            color: #ffffff !important;
            text-align: center;
            font-weight: 600;
          }
        }
      `}</style>
    </nav>
  );
};

export default Navbar;
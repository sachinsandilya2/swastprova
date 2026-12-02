import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "../firebase";
import logo from "../assets/logo.png.jpg";

const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [userPhoto, setUserPhoto] = useState("");
  const [userName, setUserName] = useState("");

  const dropdownRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();

  const closeMenus = () => {
    setMenuOpen(false);
    setProfileMenuOpen(false);
  };

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      setCurrentUser(u);
      if (u) {
        try {
          const snap = await getDoc(doc(db, "users", u.uid));
          if (snap.exists()) {
            const data = snap.data();
            setUserPhoto(data.photoURL || u.photoURL || "");
            setUserName(data.fullName || u.displayName || "");
          } else {
            setUserPhoto(u.photoURL || "");
            setUserName(u.displayName || "");
          }
        } catch {
          setUserPhoto(u.photoURL || "");
          setUserName(u.displayName || "");
        }
      } else {
        setUserPhoto("");
        setUserName("");
      }
    });
    return () => unsub();
  }, [location.pathname]);

  // Close profile dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setProfileMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = async () => {
    await signOut(auth);
    closeMenus();
    navigate("/login");
  };

  const isActive = (path) =>
    location.pathname.toLowerCase() === path.toLowerCase();

  const displayName =
    userName ||
    currentUser?.displayName ||
    (currentUser?.email ? currentUser.email.split("@")[0] : "Member");

  const firstName = displayName.split(" ")[0];
  const userInitial = displayName.charAt(0).toUpperCase();

  return (
    <nav className="sp-navbar">
      <div className="sp-nav-container">
        {/* LOGO */}
        <Link to="/" className="sp-nav-logo" onClick={closeMenus}>
          <img src={logo} alt="Swastprova Logo" />
          <span>Swastprova</span>
        </Link>

        {/* DESKTOP LINKS */}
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

        {/* DESKTOP RIGHT ACTIONS */}
        <div className="sp-nav-actions">
          <Link to="/psychologists" className="sp-support-btn">
            Get Support
          </Link>

          {currentUser ? (
            <div className="sp-user-dropdown" ref={dropdownRef}>
              <button
                type="button"
                className={`sp-user-trigger ${profileMenuOpen ? "open" : ""}`}
                onClick={() => setProfileMenuOpen((prev) => !prev)}
                aria-expanded={profileMenuOpen}
                aria-label="Account menu"
              >
                {userPhoto ? (
                  <img src={userPhoto} alt={displayName} />
                ) : (
                  <span className="sp-avatar-circle">{userInitial}</span>
                )}
                <span className="sp-user-fname">{firstName}</span>
                <span className="sp-caret">▾</span>
              </button>

              {profileMenuOpen && (
                <div className="sp-dropdown-card">
                  <div className="sp-dd-header">
                    <strong>{displayName}</strong>
                    <small>{currentUser.email}</small>
                  </div>

                  <Link
                    to="/profile"
                    className="sp-dd-item"
                    onClick={closeMenus}
                  >
                    My Profile
                  </Link>

                  <Link
                    to="/progress"
                    className="sp-dd-item"
                    onClick={closeMenus}
                  >
                    My Progress
                  </Link>

                  <Link
                    to="/victim-case-dashboard"
                    className="sp-dd-item"
                    onClick={closeMenus}
                  >
                    Case Dashboard
                  </Link>

                  <div className="sp-dd-divider" />

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="sp-dd-logout"
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="sp-auth-pair">
              <Link to="/login" className="sp-login-btn">
                Login
              </Link>
              <Link to="/register" className="sp-register-btn">
                Register
              </Link>
            </div>
          )}
        </div>

        {/* MOBILE RIGHT CONTROLS (QUICK AVATAR + HAMBURGER) */}
        <div className="sp-mobile-right">
          {currentUser && (
            <Link
              to="/profile"
              className="sp-mob-quick-avatar"
              onClick={closeMenus}
              aria-label="Open profile"
            >
              {userPhoto ? (
                <img src={userPhoto} alt={displayName} />
              ) : (
                <span>{userInitial}</span>
              )}
            </Link>
          )}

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
      </div>

      {/* MOBILE DRAWER */}
      <div className={`sp-mobile-drawer ${menuOpen ? "show" : ""}`}>
        {currentUser && (
          <Link
            to="/profile"
            className="sp-mob-profile-banner"
            onClick={closeMenus}
          >
            <div className="sp-mob-banner-left">
              {userPhoto ? (
                <img src={userPhoto} alt={displayName} />
              ) : (
                <span className="sp-avatar-circle">{userInitial}</span>
              )}
              <div>
                <strong>{displayName}</strong>
                <small>View &amp; edit profile →</small>
              </div>
            </div>
          </Link>
        )}

        <Link
          to="/"
          className={isActive("/") ? "active" : ""}
          onClick={closeMenus}
        >
          Home
        </Link>
        <Link
          to="/health"
          className={isActive("/health") ? "active" : ""}
          onClick={closeMenus}
        >
          Health
        </Link>
        <Link
          to="/psychologists"
          className={isActive("/psychologists") ? "active" : ""}
          onClick={closeMenus}
        >
          Psychologists
        </Link>
        <Link
          to="/mentors"
          className={isActive("/mentors") ? "active" : ""}
          onClick={closeMenus}
        >
          Mentors
        </Link>
        <Link
          to="/liveChat"
          className={`sp-mob-live ${isActive("/livechat") ? "active" : ""}`}
          onClick={closeMenus}
        >
          Life Compass AI
        </Link>

        <div className="sp-mob-divider" />

        <Link
          to="/psychologists"
          className="sp-mob-support"
          onClick={closeMenus}
        >
          Get Support →
        </Link>

        {currentUser ? (
          <button
            type="button"
            onClick={handleLogout}
            className="sp-mob-logout-full"
          >
            Logout
          </button>
        ) : (
          <div className="sp-mob-auth-row">
            <Link to="/login" className="sp-mob-login" onClick={closeMenus}>
              Login
            </Link>
            <Link
              to="/register"
              className="sp-mob-register"
              onClick={closeMenus}
            >
              Register
            </Link>
          </div>
        )}
      </div>

      <style>{`
        .sp-navbar {
          position: sticky;
          top: 0;
          z-index: 1000;
          width: 100%;
          background-color: rgba(250, 249, 246, 0.95);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          border-bottom: 1px solid #e3e0d8;
        }

        .sp-nav-container {
          max-width: 1180px;
          margin: 0 auto;
          padding: 12px 20px;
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
          gap: 24px;
        }

        .sp-nav-links a {
          position: relative;
          text-decoration: none;
          color: #4e5d59;
          font-size: 0.92rem;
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
          gap: 12px;
        }

        .sp-support-btn {
          padding: 9px 17px;
          border-radius: 10px;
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

        .sp-auth-pair {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .sp-login-btn {
          padding: 8px 14px;
          border: 1px solid #cbd5cf;
          border-radius: 10px;
          background-color: #ffffff;
          color: #1c2523;
          text-decoration: none;
          font-size: 0.88rem;
          font-weight: 600;
          white-space: nowrap;
        }

        .sp-register-btn {
          padding: 8px 14px;
          border-radius: 10px;
          background-color: #e6efe9;
          border: 1px solid #c3d9ce;
          color: #183f39;
          text-decoration: none;
          font-size: 0.88rem;
          font-weight: 700;
          white-space: nowrap;
        }

        /* USER DROPDOWN PILL */
        .sp-user-dropdown {
          position: relative;
        }

        .sp-user-trigger {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 4px 12px 4px 5px;
          border-radius: 999px;
          border: 1px solid #cbd5cf;
          background-color: #ffffff;
          color: #1c2523;
          font-size: 0.88rem;
          font-weight: 600;
          cursor: pointer;
          transition: border-color 0.2s ease, background-color 0.2s ease;
        }

        .sp-user-trigger:hover,
        .sp-user-trigger.open {
          border-color: #183f39;
          background-color: #f4f7f5;
        }

        .sp-user-trigger img,
        .sp-avatar-circle {
          width: 30px;
          height: 30px;
          border-radius: 50%;
          object-fit: cover;
        }

        .sp-avatar-circle {
          background-color: #183f39;
          color: #ffffff;
          font-size: 0.82rem;
          font-weight: 700;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .sp-user-fname {
          max-width: 90px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .sp-caret {
          font-size: 0.75rem;
          color: #5c6e69;
        }

        .sp-dropdown-card {
          position: absolute;
          right: 0;
          top: calc(100% + 10px);
          width: 230px;
          background-color: #ffffff;
          border: 1px solid #e3e0d8;
          border-radius: 14px;
          padding: 8px;
          box-shadow: 0 14px 34px rgba(24, 63, 57, 0.12);
          z-index: 1200;
        }

        .sp-dd-header {
          padding: 10px 12px;
          border-bottom: 1px solid #f1efe9;
          margin-bottom: 6px;
        }

        .sp-dd-header strong {
          display: block;
          font-size: 0.92rem;
          color: #1c2523;
        }

        .sp-dd-header small {
          display: block;
          font-size: 0.78rem;
          color: #5c6e69;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .sp-dd-item {
          display: block;
          padding: 9px 12px;
          border-radius: 8px;
          text-decoration: none;
          color: #364542;
          font-size: 0.88rem;
          font-weight: 600;
        }

        .sp-dd-item:hover {
          background-color: #e6efe9;
          color: #183f39;
        }

        .sp-dd-divider {
          height: 1px;
          background-color: #f1efe9;
          margin: 6px 0;
        }

        .sp-dd-logout {
          width: 100%;
          text-align: left;
          padding: 9px 12px;
          border: none;
          border-radius: 8px;
          background: transparent;
          color: #b91c1c;
          font-size: 0.88rem;
          font-weight: 600;
          cursor: pointer;
        }

        .sp-dd-logout:hover {
          background-color: #fef2f2;
        }

        /* MOBILE CONTROLS */
        .sp-mobile-right {
          display: none;
          align-items: center;
          gap: 10px;
        }

        .sp-mob-quick-avatar {
          width: 38px;
          height: 38px;
          border-radius: 50%;
          border: 1.5px solid #183f39;
          background-color: #183f39;
          color: #ffffff;
          text-decoration: none;
          font-size: 0.9rem;
          font-weight: 700;
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
        }

        .sp-mob-quick-avatar img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .sp-mobile-toggle {
          width: 42px;
          height: 42px;
          border: 1px solid #cbd5cf;
          border-radius: 10px;
          background-color: #ffffff;
          cursor: pointer;
          padding: 9px;
          display: flex;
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

        @media (max-width: 980px) {
          .sp-nav-links {
            gap: 15px;
          }

          .sp-nav-links a {
            font-size: 0.85rem;
          }
        }

        @media (max-width: 820px) {
          .sp-nav-links,
          .sp-nav-actions {
            display: none;
          }

          .sp-mobile-right {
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
            max-height: 600px;
            opacity: 1;
            padding: 14px 18px 22px;
            border-top-color: #e3e0d8;
          }

          .sp-mob-profile-banner {
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 12px 14px;
            margin-bottom: 10px;
            border-radius: 12px;
            background-color: #e6efe9;
            border: 1px solid #c3d9ce;
            text-decoration: none;
            color: #183f39;
          }

          .sp-mob-banner-left {
            display: flex;
            align-items: center;
            gap: 11px;
          }

          .sp-mob-banner-left img {
            width: 36px;
            height: 36px;
            border-radius: 50%;
            object-fit: cover;
          }

          .sp-mob-banner-left strong {
            display: block;
            font-size: 0.94rem;
          }

          .sp-mob-banner-left small {
            display: block;
            font-size: 0.78rem;
            color: #24574f;
          }

          .sp-mobile-drawer > a:not(.sp-mob-profile-banner):not(.sp-mob-support) {
            padding: 11px 12px;
            border-radius: 9px;
            text-decoration: none;
            color: #364542;
            font-size: 0.95rem;
            font-weight: 600;
          }

          .sp-mobile-drawer > a.active {
            background-color: #e6efe9;
            color: #183f39;
          }

          .sp-mob-divider {
            height: 1px;
            background-color: #e3e0d8;
            margin: 10px 0 12px;
          }

          .sp-mob-support {
            padding: 12px;
            border-radius: 10px;
            background-color: #183f39;
            color: #ffffff;
            text-align: center;
            text-decoration: none;
            font-weight: 600;
            margin-bottom: 10px;
          }

          .sp-mob-logout-full {
            width: 100%;
            padding: 11px;
            border-radius: 10px;
            border: 1px solid #fecaca;
            background-color: #fef2f2;
            color: #b91c1c;
            font-size: 0.9rem;
            font-weight: 600;
            cursor: pointer;
          }

          .sp-mob-auth-row {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 10px;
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
        }
      `}</style>
    </nav>
  );
};

export default Navbar;
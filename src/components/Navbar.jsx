import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "../firebase";
import logo from "../assets/logo.png.jpg";
import CallBell from "./CallBell";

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

        {/* ONLY 3 MAIN LINKS */}
        <div className="sp-nav-links">
          <Link
            to="/psychologists"
            className={isActive("/psychologists") ? "active" : ""}
          >
            Psychologists
          </Link>
          <Link
            to="/mentors"
            className={isActive("/mentors") ? "active" : ""}
          >
            Mentors
          </Link>
          <Link
            to="/livechat"
            className={isActive("/livechat") ? "active" : ""}
          >
            Life Compass AI
          </Link>
        </div>

        {/* RIGHT SIDE: BELL + SINGLE LOGIN (OR USER PROFILE) */}
        <div className="sp-nav-actions">
          {currentUser && <CallBell providerEmail={currentUser?.email} />}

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

                  <Link to="/profile" className="sp-dd-item" onClick={closeMenus}>
                    My Profile
                  </Link>
                  <Link to="/my-sessions" className="sp-dd-item" onClick={closeMenus}>
                    My Sessions
                  </Link>
                  <Link to="/billing" className="sp-dd-item" onClick={closeMenus}>
                    Billing &amp; Bills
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
            <Link to="/login" className="sp-login-btn">
              Login
            </Link>
          )}
        </div>

        {/* MOBILE RIGHT CONTROLS */}
        <div className="sp-mobile-right">
          {currentUser && <CallBell providerEmail={currentUser?.email} />}
          <button
            type="button"
            className={`sp-mobile-toggle ${menuOpen ? "open" : ""}`}
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label="Toggle menu"
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </div>

      {/* MOBILE DRAWER */}
      <div className={`sp-mobile-drawer ${menuOpen ? "show" : ""}`}>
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
          to="/livechat"
          className={isActive("/livechat") ? "active" : ""}
          onClick={closeMenus}
        >
          Life Compass AI
        </Link>

        <div className="sp-mob-divider" />

        {currentUser ? (
          <>
            <Link to="/profile" onClick={closeMenus}>
              My Profile
            </Link>
            <Link to="/my-sessions" onClick={closeMenus}>
              My Sessions
            </Link>
            <Link to="/billing" onClick={closeMenus}>
              Billing &amp; Bills
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="sp-mob-logout-full"
            >
              Logout
            </button>
          </>
        ) : (
          <Link to="/login" className="sp-mob-login" onClick={closeMenus}>
            Login
          </Link>
        )}
      </div>

      <style>{`
        .sp-navbar {
          position: sticky;
          top: 0;
          z-index: 1000;
          width: 100%;
          background-color: #ffffff;
          border-bottom: 1px solid #d9d6cc;
        }
        .sp-nav-container {
          max-width: 1140px;
          margin: 0 auto;
          padding: 12px 20px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
        }
        .sp-nav-logo {
          display: flex;
          align-items: center;
          gap: 10px;
          text-decoration: none;
          color: #183f39;
          font-family: Georgia, serif;
          font-size: 1.3rem;
          font-weight: 700;
          white-space: nowrap;
        }
        .sp-nav-logo img {
          width: 36px;
          height: 36px;
          object-fit: cover;
          border-radius: 6px;
          border: 1px solid #d9d6cc;
        }
        .sp-nav-links {
          display: flex;
          align-items: center;
          gap: 28px;
        }
        .sp-nav-links a {
          text-decoration: none;
          color: #364542;
          font-size: 0.95rem;
          font-weight: 600;
          padding: 6px 2px;
          border-bottom: 2px solid transparent;
          white-space: nowrap;
        }
        .sp-nav-links a:hover,
        .sp-nav-links a.active {
          color: #183f39;
          border-bottom-color: #183f39;
        }
        .sp-nav-actions {
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .sp-login-btn {
          padding: 8px 20px;
          border-radius: 6px;
          background-color: #183f39;
          color: #ffffff;
          text-decoration: none;
          font-size: 0.9rem;
          font-weight: 600;
          white-space: nowrap;
        }
        .sp-login-btn:hover {
          background-color: #24574f;
        }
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
        }
        .sp-user-trigger img,
        .sp-avatar-circle {
          width: 28px;
          height: 28px;
          border-radius: 50%;
          object-fit: cover;
        }
        .sp-avatar-circle {
          background-color: #183f39;
          color: #ffffff;
          font-size: 0.8rem;
          font-weight: 700;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .sp-caret {
          font-size: 0.72rem;
          color: #5c6e69;
        }
        .sp-dropdown-card {
          position: absolute;
          right: 0;
          top: calc(100% + 8px);
          width: 210px;
          background-color: #ffffff;
          border: 1px solid #d9d6cc;
          border-radius: 8px;
          padding: 6px;
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.08);
          z-index: 1200;
        }
        .sp-dd-header {
          padding: 8px 10px;
          border-bottom: 1px solid #eceae2;
          margin-bottom: 4px;
        }
        .sp-dd-header strong {
          display: block;
          font-size: 0.9rem;
          color: #1c2523;
        }
        .sp-dd-header small {
          display: block;
          font-size: 0.76rem;
          color: #5c6e69;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .sp-dd-item {
          display: block;
          padding: 8px 10px;
          border-radius: 6px;
          text-decoration: none;
          color: #364542;
          font-size: 0.88rem;
          font-weight: 600;
        }
        .sp-dd-item:hover {
          background-color: #eef3f0;
          color: #183f39;
        }
        .sp-dd-divider {
          height: 1px;
          background-color: #eceae2;
          margin: 5px 0;
        }
        .sp-dd-logout {
          width: 100%;
          text-align: left;
          padding: 8px 10px;
          border: none;
          border-radius: 6px;
          background: transparent;
          color: #b91c1c;
          font-size: 0.88rem;
          font-weight: 600;
          cursor: pointer;
        }
        .sp-dd-logout:hover {
          background-color: #fef2f2;
        }
        .sp-mobile-right {
          display: none;
          align-items: center;
          gap: 10px;
        }
        .sp-mobile-toggle {
          width: 40px;
          height: 40px;
          border: 1px solid #cbd5cf;
          border-radius: 6px;
          background-color: #ffffff;
          cursor: pointer;
          padding: 8px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 5px;
        }
        .sp-mobile-toggle span {
          display: block;
          width: 20px;
          height: 2px;
          background-color: #1c2523;
        }
        .sp-mobile-drawer {
          display: none;
        }
        @media (max-width: 760px) {
          .sp-nav-links,
          .sp-nav-actions {
            display: none;
          }
          .sp-mobile-right {
            display: flex;
          }
          .sp-mobile-drawer {
            display: none;
            flex-direction: column;
            background-color: #ffffff;
            border-top: 1px solid #e3e0d8;
            padding: 12px 18px 18px;
            gap: 6px;
          }
          .sp-mobile-drawer.show {
            display: flex;
          }
          .sp-mobile-drawer a {
            padding: 10px 8px;
            text-decoration: none;
            color: #364542;
            font-size: 0.95rem;
            font-weight: 600;
            border-radius: 6px;
          }
          .sp-mobile-drawer a.active {
            background-color: #eef3f0;
            color: #183f39;
          }
          .sp-mob-divider {
            height: 1px;
            background-color: #e3e0d8;
            margin: 6px 0;
          }
          .sp-mob-login {
            background-color: #183f39;
            color: #ffffff !important;
            text-align: center;
          }
          .sp-mob-logout-full {
            margin-top: 6px;
            padding: 10px;
            border-radius: 6px;
            border: 1px solid #fecaca;
            background-color: #fef2f2;
            color: #b91c1c;
            font-weight: 600;
            cursor: pointer;
          }
        }
      `}</style>
    </nav>
  );
};

export default Navbar;

import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../firebase";

export default function WelcomeModal() {
  const [user, setUser] = useState(null);
  const [show, setShow] = useState(false);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (firebaseUser) => {
      if (!firebaseUser) {
        setUser(null);
        setShow(false);
        return;
      }

      const localUser = JSON.parse(
        localStorage.getItem("swastprovaUser") || "null"
      );

      const userEmail = (firebaseUser.email || localUser?.email || "").toLowerCase();
      const userName =
        localUser?.name ||
        localUser?.fullName ||
        firebaseUser.displayName ||
        userEmail.split("@")[0] ||
        "Friend";

      const acceptKey = `swastprova_welcome_accepted_${userEmail}`;
      const isAccepted = localStorage.getItem(acceptKey) === "true";

      setUser({ name: userName, email: userEmail, acceptKey });

      // Jab tak tick karke Accept & Done nahi kiya, tab tak har baar dikhega
      if (!isAccepted) {
        setChecked(false);
        setShow(true);
      } else {
        setShow(false);
      }
    });

    return () => unsub();
  }, []);

  // Upar ka Cut (✕) button: sirf abhi ke liye band hoga, save nahi hoga
  const handleCloseOnly = () => {
    setShow(false);
  };

  // Checkbox tick + Accept & Done button: permanently accept save karega
  const handleAcceptDone = () => {
    if (!checked || !user?.acceptKey) return;
    localStorage.setItem(user.acceptKey, "true");
    setShow(false);
  };

  if (!show || !user) return null;

  return (
    <div style={overlayStyle} role="dialog" aria-modal="true">
      <div style={modalStyle}>
        {/* Upar Cut (✕) button */}
        <button
          type="button"
          onClick={handleCloseOnly}
          aria-label="Close"
          title="Close (will show again until accepted)"
          style={closeBtnStyle}
        >
          ✕
        </button>

        <div style={{ marginBottom: "14px" }}>
          <span style={badgeStyle}>SWASTPROVA</span>
          <h2 style={titleStyle}>Welcome, {user.name}!</h2>
          <p style={emailStyle}>{user.email}</p>
        </div>

        {/* Hindi Note */}
        <div style={noteBoxStyle}>
          <strong style={langLabelStyle}>हिंदी में संदेश</strong>
          <p style={noteTextStyle}>
            <strong>{user.name}</strong> जी, हमारे साथ जुड़ने के लिए आपका
            हार्दिक स्वागत है! आपकी मानसिक स्वास्थ्य और भलाई का ध्यान रखना हमारा
            काम और हमारी ज़िम्मेदारी है। हम हर कदम पर आपके साथ हैं — सुरक्षित,
            गोपनीय और बिना किसी झिझक के।
          </p>
        </div>

        {/* English Note */}
        <div style={{ ...noteBoxStyle, marginTop: "12px" }}>
          <strong style={langLabelStyle}>Message in English</strong>
          <p style={noteTextStyle}>
            Dear <strong>{user.name}</strong>, a warm welcome to{" "}
            <strong>Swastprova</strong>! Thank you for joining us. Taking care
            of your mental health and well-being is our mission and
            responsibility. We are here with you at every step — safe, private,
            and supportive.
          </p>
        </div>

        {/* Checkbox */}
        <label style={checkboxLabelStyle}>
          <input
            type="checkbox"
            checked={checked}
            onChange={(e) => setChecked(e.target.checked)}
            style={{ width: "18px", height: "18px", accentColor: "#183f39", cursor: "pointer" }}
          />
          <span>
            मैंने यह संदेश पढ़ लिया है और स्वीकार करता/करती हूँ। / I have read
            and accept this welcome note.
          </span>
        </label>

        {/* Bottom Accept & Done Button */}
        <div style={{ display: "flex", gap: "10px", marginTop: "18px" }}>
          <button
            type="button"
            onClick={handleAcceptDone}
            disabled={!checked}
            style={{
              ...acceptBtnStyle,
              opacity: checked ? 1 : 0.5,
              cursor: checked ? "pointer" : "not-allowed",
            }}
          >
            Accept &amp; Done ✓
          </button>
        </div>

        {!checked && (
          <p style={hintStyle}>
            * बंद करने के लिए ऊपर ✕ दबा सकते हैं, लेकिन जब तक आप ✓ टिक करके
            &quot;Accept &amp; Done&quot; नहीं करेंगे, यह संदेश हर बार वापस आने
            पर दिखेगा।
          </p>
        )}
      </div>
    </div>
  );
}

const overlayStyle = {
  position: "fixed",
  inset: 0,
  backgroundColor: "rgba(15, 23, 21, 0.65)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  padding: "16px",
  zIndex: 10000,
  backdropFilter: "blur(3px)",
};

const modalStyle = {
  position: "relative",
  width: "100%",
  maxWidth: "520px",
  backgroundColor: "#ffffff",
  borderRadius: "18px",
  padding: "28px 26px",
  boxShadow: "0 20px 50px rgba(0, 0, 0, 0.3)",
  border: "2px solid #183f39",
  maxHeight: "90vh",
  overflowY: "auto",
  color: "#1c2523",
};

const closeBtnStyle = {
  position: "absolute",
  top: "14px",
  right: "14px",
  width: "34px",
  height: "34px",
  borderRadius: "50%",
  border: "1px solid #cbd5cf",
  backgroundColor: "#f4f7f5",
  color: "#183f39",
  fontSize: "16px",
  fontWeight: 700,
  cursor: "pointer",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
};

const badgeStyle = {
  display: "inline-block",
  padding: "4px 12px",
  borderRadius: "999px",
  backgroundColor: "#e6efe9",
  color: "#183f39",
  fontSize: "0.72rem",
  fontWeight: 700,
  letterSpacing: "0.08em",
  marginBottom: "8px",
};

const titleStyle = {
  margin: "0 0 4px",
  fontSize: "1.55rem",
  color: "#183f39",
  paddingRight: "36px",
};

const emailStyle = {
  margin: 0,
  fontSize: "0.86rem",
  color: "#5c6e69",
};

const noteBoxStyle = {
  backgroundColor: "#faf9f6",
  border: "1px solid #e3e0d8",
  borderRadius: "12px",
  padding: "14px 16px",
};

const langLabelStyle = {
  display: "block",
  fontSize: "0.78rem",
  color: "#183f39",
  textTransform: "uppercase",
  letterSpacing: "0.05em",
  marginBottom: "6px",
};

const noteTextStyle = {
  margin: 0,
  fontSize: "0.94rem",
  lineHeight: 1.6,
  color: "#2c3835",
};

const checkboxLabelStyle = {
  display: "flex",
  alignItems: "flex-start",
  gap: "10px",
  marginTop: "16px",
  fontSize: "0.88rem",
  color: "#1c2523",
  cursor: "pointer",
  lineHeight: 1.45,
  fontWeight: 600,
};

const acceptBtnStyle = {
  flex: 1,
  padding: "13px 18px",
  borderRadius: "10px",
  border: "none",
  backgroundColor: "#183f39",
  color: "#ffffff",
  fontSize: "0.96rem",
  fontWeight: 700,
};

const hintStyle = {
  margin: "10px 0 0",
  fontSize: "0.78rem",
  color: "#6b7b76",
  textAlign: "center",
  lineHeight: 1.45,
};

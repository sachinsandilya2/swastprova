import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import {
  collection,
  doc,
  getDocs,
  query,
  updateDoc,
  where,
} from "firebase/firestore";
import { auth, db } from "../firebase";

export default function ProviderProfile() {
  const navigate = useNavigate();
  const [provider, setProvider] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    photoURL: "",
    city: "",
    state: "Bihar",
    address: "",
    specialization: "",
    experience: "",
    qualification: "",
    bio: "",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      try {
        const localUser = JSON.parse(
          localStorage.getItem("swastprovaUser") || "null"
        );
        const userEmail = firebaseUser?.email || localUser?.email;

        if (!userEmail) {
          navigate("/login");
          return;
        }

        const normalizedEmail = userEmail.toLowerCase().trim();

        const [provSnap, apptSnap] = await Promise.all([
          getDocs(
            query(
              collection(db, "providers"),
              where("email", "==", normalizedEmail)
            )
          ),
          getDocs(
            query(
              collection(db, "appointments"),
              where("providerEmail", "==", normalizedEmail)
            )
          ),
        ]);

        if (!provSnap.empty) {
          const docSnap = provSnap.docs[0];
          const data = { id: docSnap.id, ...docSnap.data() };
          setProvider(data);
          setFormData({
            name: data.name || "",
            phone: data.phone || "",
            photoURL: data.photoURL || "",
            city: data.city || data.location || "",
            state: data.state || "Bihar",
            address: data.address || "",
            specialization: data.specialization || "",
            experience: data.experience || "",
            qualification: data.qualification || "",
            bio: data.bio || "",
          });
        }

        const appts = apptSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
        appts.sort((a, b) => {
          const tA = a.createdAt?.seconds || 0;
          const tB = b.createdAt?.seconds || 0;
          return tB - tA;
        });
        setAppointments(appts);
      } catch (err) {
        console.error("Error loading profile:", err);
        setMessage({ type: "error", text: "Unable to load your profile." });
      } finally {
        setLoading(false);
      }
    });

    return () => unsub();
  }, [navigate]);

  // Phone/PC se image file select karke Base64 data URL banana (max ~400KB recommended)
  const handlePhotoFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 500 * 1024) {
      setMessage({
        type: "error",
        text: "Please upload an image smaller than 500 KB (or paste an image URL).",
      });
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setFormData((prev) => ({ ...prev, photoURL: reader.result }));
      setMessage({ type: "", text: "" });
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!provider) return;

    try {
      setSaving(true);
      setMessage({ type: "", text: "" });

      await updateDoc(doc(db, "providers", provider.id), {
        ...formData,
        location: formData.city.trim(),
      });

      setProvider((prev) => ({ ...prev, ...formData }));
      setMessage({
        type: "success",
        text: "Your profile, photo, and location have been updated successfully.",
      });
    } catch (err) {
      console.error("Update error:", err);
      setMessage({
        type: "error",
        text: "Failed to save changes. Please try again.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleJoinCall = (appt) => {
    const safeRoomId = appt.roomId || `room_${appt.id}`;
    const mode = appt.callMode || "video";
    navigate(
      `/call-room?roomId=${encodeURIComponent(
        safeRoomId
      )}&mode=${encodeURIComponent(mode)}&apptId=${encodeURIComponent(appt.id)}`
    );
  };

  if (loading) {
    return (
      <div style={{ padding: "60px 20px", textAlign: "center" }}>
        Loading your personal profile...
      </div>
    );
  }

  if (!provider) {
    return (
      <div style={{ padding: "60px 20px", textAlign: "center" }}>
        <h2>No Provider Profile Found</h2>
        <p>You haven&apos;t registered as a mentor or psychologist yet.</p>
      </div>
    );
  }

  const confirmedCount = appointments.filter(
    (a) => a.status === "confirmed"
  ).length;
  const onlineCount = appointments.filter(
    (a) => a.sessionType === "online"
  ).length;

  const initials = (formData.name || provider.name || "P")
    .replace(/^Dr\.?\s+/i, "")
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div style={{ maxWidth: "780px", margin: "40px auto", padding: "0 20px" }}>
      {/* ================= STATS STRIP ================= */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
          gap: "14px",
          marginBottom: "24px",
        }}
      >
        <div style={statCardStyle}>
          <span style={statLabelStyle}>Total Appointments</span>
          <strong style={statValueStyle}>{appointments.length}</strong>
        </div>
        <div style={statCardStyle}>
          <span style={statLabelStyle}>Confirmed Sessions</span>
          <strong style={statValueStyle}>{confirmedCount}</strong>
        </div>
        <div style={statCardStyle}>
          <span style={statLabelStyle}>Online Calls</span>
          <strong style={statValueStyle}>{onlineCount}</strong>
        </div>
      </div>

      {/* ================= RECEIVED APPOINTMENTS ================= */}
      <div
        style={{
          background: "#fff",
          border: "1px solid #e3e0d8",
          borderRadius: "16px",
          padding: "28px 32px",
          marginBottom: "24px",
        }}
      >
        <h2 style={{ fontSize: "1.35rem", margin: "0 0 6px", color: "#183f39" }}>
          My Received Appointments
        </h2>
        <p style={{ color: "#5c6e69", margin: "0 0 18px", fontSize: "0.92rem" }}>
          Clients who booked sessions with you appear here.
        </p>

        {appointments.length === 0 ? (
          <div
            style={{
              padding: "24px",
              borderRadius: "12px",
              background: "#faf9f6",
              border: "1px solid #e3e0d8",
              textAlign: "center",
              color: "#5c6e69",
            }}
          >
            Abhi tak koi appointment nahi aaya hai.
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            {appointments.map((appt) => (
              <div
                key={appt.id}
                style={{
                  border: "1px solid #e3e0d8",
                  borderRadius: "12px",
                  padding: "16px 18px",
                  background: "#faf9f6",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: "12px",
                }}
              >
                <div>
                  <div
                    style={{
                      display: "flex",
                      gap: "8px",
                      marginBottom: "6px",
                      flexWrap: "wrap",
                    }}
                  >
                    <span
                      style={{
                        fontSize: "0.74rem",
                        fontWeight: 700,
                        padding: "3px 10px",
                        borderRadius: "999px",
                        background: "#e6efe9",
                        color: "#183f39",
                      }}
                    >
                      {appt.sessionType === "offline"
                        ? "Offline (Cash)"
                        : appt.callMode === "video"
                        ? "Video Call"
                        : "Voice Call"}
                    </span>
                    <span
                      style={{
                        fontSize: "0.74rem",
                        fontWeight: 700,
                        padding: "3px 10px",
                        borderRadius: "999px",
                        background: "#dcfce7",
                        color: "#166534",
                        textTransform: "uppercase",
                      }}
                    >
                      {appt.status || "confirmed"}
                    </span>
                  </div>
                  <strong style={{ fontSize: "1.02rem", color: "#1c2523" }}>
                    Client: {appt.customerName || "Member"}
                  </strong>
                  <div
                    style={{
                      fontSize: "0.86rem",
                      color: "#4e5d59",
                      marginTop: "3px",
                    }}
                  >
                    <strong>Date:</strong> {appt.date || "N/A"} &nbsp;|&nbsp;{" "}
                    <strong>Time:</strong> {appt.time || "N/A"}
                    {appt.customerCity ? ` • ${appt.customerCity}` : ""}
                  </div>
                  {appt.message && (
                    <div
                      style={{
                        fontSize: "0.82rem",
                        color: "#5c6e69",
                        marginTop: "4px",
                      }}
                    >
                      Note: {appt.message}
                    </div>
                  )}
                </div>

                {appt.sessionType === "online" && appt.status === "confirmed" && (
                  <button
                    type="button"
                    onClick={() => handleJoinCall(appt)}
                    style={{
                      padding: "10px 18px",
                      borderRadius: "8px",
                      border: "none",
                      background: "#183f39",
                      color: "#fff",
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                  >
                    Join {appt.callMode === "video" ? "Video" : "Voice"} Call
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ================= PROFILE EDIT CARD ================= */}
      <div
        style={{
          background: "#fff",
          border: "1px solid #e3e0d8",
          borderRadius: "16px",
          padding: "32px",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "20px",
            flexWrap: "wrap",
            gap: "12px",
          }}
        >
          <div>
            <h1 style={{ fontSize: "1.6rem", margin: 0 }}>
              My {provider.role === "mentor" ? "Mentor" : "Psychologist"} Profile
            </h1>
            <p style={{ color: "#5c6e69", margin: "4px 0 0" }}>
              Only you can see and edit these details here.
            </p>
          </div>
          <span
            style={{
              padding: "6px 14px",
              borderRadius: "999px",
              fontSize: "0.8rem",
              fontWeight: 700,
              textTransform: "capitalize",
              background:
                provider.status === "approved"
                  ? "#e6efe9"
                  : provider.status === "rejected"
                  ? "#fee2e2"
                  : "#fef3c7",
              color:
                provider.status === "approved"
                  ? "#183f39"
                  : provider.status === "rejected"
                  ? "#991b1b"
                  : "#92400e",
            }}
          >
            Status: {provider.status || "pending"}
          </span>
        </div>

        {message.text && (
          <div
            style={{
              padding: "12px",
              borderRadius: "10px",
              marginBottom: "16px",
              background: message.type === "error" ? "#fef2f2" : "#e6efe9",
              color: message.type === "error" ? "#b91c1c" : "#183f39",
              fontWeight: 600,
            }}
          >
            {message.text}
          </div>
        )}

        <form
          onSubmit={handleSave}
          style={{ display: "flex", flexDirection: "column", gap: "14px" }}
        >
          {/* ================= PHOTO SECTION ================= */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "18px",
              padding: "16px",
              borderRadius: "12px",
              background: "#faf9f6",
              border: "1px solid #e3e0d8",
              flexWrap: "wrap",
            }}
          >
            <div
              style={{
                width: "82px",
                height: "82px",
                minWidth: "82px",
                borderRadius: "50%",
                overflow: "hidden",
                background: "#183f39",
                color: "#fff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "1.6rem",
                fontWeight: 700,
                border: "2px solid #cbd5cf",
              }}
            >
              {formData.photoURL ? (
                <img
                  src={formData.photoURL}
                  alt={formData.name || "Profile"}
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
              ) : (
                initials
              )}
            </div>

            <div style={{ flex: 1, minWidth: "220px" }}>
              <strong
                style={{
                  display: "block",
                  fontSize: "0.92rem",
                  color: "#183f39",
                  marginBottom: "6px",
                }}
              >
                Profile Photo
              </strong>
              <input
                type="file"
                accept="image/*"
                onChange={handlePhotoFileChange}
                style={{ fontSize: "0.86rem", marginBottom: "8px" }}
              />
              <input
                type="url"
                placeholder="Or paste photo URL (https://...)"
                value={
                  formData.photoURL.startsWith("data:")
                    ? ""
                    : formData.photoURL
                }
                onChange={(e) =>
                  setFormData({ ...formData, photoURL: e.target.value })
                }
                style={{ ...inputStyle, marginTop: "4px", padding: "9px 11px" }}
              />
            </div>
          </div>

          <label>
            Full Name
            <input
              type="text"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              style={inputStyle}
              required
            />
          </label>

          <label>
            Phone Number
            <input
              type="text"
              value={formData.phone}
              onChange={(e) =>
                setFormData({ ...formData, phone: e.target.value })
              }
              style={inputStyle}
            />
          </label>

          {/* ================= LOCATION SECTION ================= */}
          <div
            style={{
              padding: "16px",
              borderRadius: "12px",
              background: "#faf9f6",
              border: "1px solid #e3e0d8",
              display: "flex",
              flexDirection: "column",
              gap: "12px",
            }}
          >
            <strong style={{ fontSize: "0.95rem", color: "#183f39" }}>
              Location Details
            </strong>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
                gap: "12px",
              }}
            >
              <label>
                City / District
                <input
                  type="text"
                  placeholder="e.g. Muzaffarpur, Darbhanga, Motihari"
                  value={formData.city}
                  onChange={(e) =>
                    setFormData({ ...formData, city: e.target.value })
                  }
                  style={inputStyle}
                />
              </label>

              <label>
                State
                <input
                  type="text"
                  placeholder="e.g. Bihar"
                  value={formData.state}
                  onChange={(e) =>
                    setFormData({ ...formData, state: e.target.value })
                  }
                  style={inputStyle}
                />
              </label>
            </div>

            <label>
              Clinic / Office Address (Optional)
              <input
                type="text"
                placeholder="Street / Area / Landmark"
                value={formData.address}
                onChange={(e) =>
                  setFormData({ ...formData, address: e.target.value })
                }
                style={inputStyle}
              />
            </label>
          </div>

          <label>
            Specialization
            <input
              type="text"
              value={formData.specialization}
              onChange={(e) =>
                setFormData({ ...formData, specialization: e.target.value })
              }
              style={inputStyle}
            />
          </label>

          <label>
            Experience
            <input
              type="text"
              value={formData.experience}
              onChange={(e) =>
                setFormData({ ...formData, experience: e.target.value })
              }
              style={inputStyle}
            />
          </label>

          <label>
            Qualification
            <input
              type="text"
              value={formData.qualification}
              onChange={(e) =>
                setFormData({ ...formData, qualification: e.target.value })
              }
              style={inputStyle}
            />
          </label>

          <label>
            About / Bio
            <textarea
              rows={4}
              value={formData.bio}
              onChange={(e) =>
                setFormData({ ...formData, bio: e.target.value })
              }
              style={inputStyle}
            />
          </label>

          <button
            type="submit"
            disabled={saving}
            style={{
              marginTop: "8px",
              padding: "13px",
              borderRadius: "10px",
              border: "none",
              background: "#183f39",
              color: "#fff",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </form>
      </div>
    </div>
  );
}

const statCardStyle = {
  background: "#fff",
  border: "1px solid #e3e0d8",
  borderRadius: "14px",
  padding: "18px 20px",
  display: "flex",
  flexDirection: "column",
  gap: "4px",
};

const statLabelStyle = {
  fontSize: "0.82rem",
  color: "#5c6e69",
  fontWeight: 600,
};

const statValueStyle = {
  fontSize: "1.65rem",
  color: "#183f39",
};

const inputStyle = {
  width: "100%",
  padding: "11px 13px",
  marginTop: "6px",
  borderRadius: "10px",
  border: "1px solid #cbd5cf",
  fontSize: "0.95rem",
  boxSizing: "border-box",
};

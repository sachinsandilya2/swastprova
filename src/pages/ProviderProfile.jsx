import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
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
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    specialization: "",
    experience: "",
    qualification: "",
    bio: "",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  useEffect(() => {
    const fetchMyProfile = async () => {
      try {
        const localUser = JSON.parse(
          localStorage.getItem("swastprovaUser") || "null"
        );
        const userEmail = auth.currentUser?.email || localUser?.email;

        if (!userEmail) {
          navigate("/login");
          return;
        }

        const q = query(
          collection(db, "providers"),
          where("email", "==", userEmail.toLowerCase())
        );

        const snapshot = await getDocs(q);

        if (!snapshot.empty) {
          const docSnap = snapshot.docs[0];
          const data = { id: docSnap.id, ...docSnap.data() };
          setProvider(data);
          setFormData({
            name: data.name || "",
            phone: data.phone || "",
            specialization: data.specialization || "",
            experience: data.experience || "",
            qualification: data.qualification || "",
            bio: data.bio || "",
          });
        }
      } catch (err) {
        console.error("Error loading profile:", err);
        setMessage({ type: "error", text: "Unable to load your profile." });
      } finally {
        setLoading(false);
      }
    };

    fetchMyProfile();
  }, [navigate]);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!provider) return;

    try {
      setSaving(true);
      setMessage({ type: "", text: "" });

      await updateDoc(doc(db, "providers", provider.id), {
        ...formData,
      });

      setProvider((prev) => ({ ...prev, ...formData }));
      setMessage({
        type: "success",
        text: "Your profile has been updated successfully.",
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

  return (
    <div style={{ maxWidth: "700px", margin: "40px auto", padding: "0 20px" }}>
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

const inputStyle = {
  width: "100%",
  padding: "11px 13px",
  marginTop: "6px",
  borderRadius: "10px",
  border: "1px solid #cbd5cf",
  fontSize: "0.95rem",
  boxSizing: "border-box",
};

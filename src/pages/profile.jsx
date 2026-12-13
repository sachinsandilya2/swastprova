import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { onAuthStateChanged, signOut, updateProfile } from "firebase/auth";
import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  where,
} from "firebase/firestore";
import { auth, db } from "../firebase";

const INITIAL_PROFILE = {
  fullName: "",
  gender: "",
  age: "",
  dob: "",
  institute: "",
  nearCity: "",
  address: "",
  bio: "",
  photoURL: "",
  linkedin: "",
  github: "",
  instagram: "",
  website: "",
  customFields: [], // [{ label: "Phone", value: "..." }]
};

export default function Profile() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  const [profile, setProfile] = useState(INITIAL_PROFILE);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [banner, setBanner] = useState({ type: "", text: "" });

  // User stats from Firestore
  const [stats, setStats] = useState({
    assessmentsCount: 0,
    streak: 0,
    goalsCompleted: 0,
  });

  const showBanner = (type, text) => {
    setBanner({ type, text });
    setTimeout(() => setBanner({ type: "", text: "" }), 3500);
  };

  // Auth listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const userDocRef = useMemo(
    () => (user?.uid ? doc(db, "users", user.uid) : null),
    [user]
  );

  // Load user profile & activity data
  useEffect(() => {
    if (!user || !userDocRef) {
      setLoading(false);
      return;
    }

    let mounted = true;

    const loadAllUserData = async () => {
      try {
        setLoading(true);

        // 1. Load Profile Document
        const snap = await getDoc(userDocRef);
        const savedData = snap.exists() ? snap.data() : {};

        if (mounted) {
          setProfile({
            fullName:
              savedData.fullName || user.displayName || "Swastprova Member",
            gender: savedData.gender || "",
            age: savedData.age || "",
            dob: savedData.dob || "",
            institute: savedData.institute || "",
            nearCity: savedData.nearCity || "",
            address: savedData.address || "",
            bio: savedData.bio || "",
            photoURL: savedData.photoURL || user.photoURL || "",
            linkedin: savedData.linkedin || "",
            github: savedData.github || "",
            instagram: savedData.instagram || "",
            website: savedData.website || "",
            customFields: Array.isArray(savedData.customFields)
              ? savedData.customFields
              : [],
          });

          // If new user hasn't filled profile details yet, open edit mode automatically
          if (!snap.exists()) {
            setEditing(true);
          }
        }

        // 2. Load Progress Stats
        const progSnap = await getDoc(doc(db, "progress", user.uid));
        const progData = progSnap.exists() ? progSnap.data() : {};

        // 3. Load Assessments Count
        const assessQ = query(
          collection(db, "distressAssessments"),
          where("userId", "==", user.uid)
        );
        const assessSnap = await getDocs(assessQ);

        if (mounted) {
          setStats({
            assessmentsCount: assessSnap.size,
            streak: Number(progData.streak || 0),
            goalsCompleted: Number(progData.goalsCompleted || 0),
          });
        }
      } catch (err) {
        console.error("Error loading profile:", err);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    loadAllUserData();

    return () => {
      mounted = false;
    };
  }, [user, userDocRef]);

  // Auto-calculate age if DOB changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setProfile((prev) => {
      const updated = { ...prev, [name]: value };

      if (name === "dob" && value) {
        const birthDate = new Date(value);
        if (!Number.isNaN(birthDate.getTime())) {
          const today = new Date();
          let calculatedAge = today.getFullYear() - birthDate.getFullYear();
          const m = today.getMonth() - birthDate.getMonth();
          if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
            calculatedAge--;
          }
          if (calculatedAge >= 0 && calculatedAge <= 120) {
            updated.age = String(calculatedAge);
          }
        }
      }

      return updated;
    });
  };

  // Dynamic "Add Custom Field" handlers
  const handleAddCustomField = () => {
    setProfile((prev) => ({
      ...prev,
      customFields: [...prev.customFields, { label: "", value: "" }],
    }));
  };

  const handleCustomFieldChange = (index, key, val) => {
    setProfile((prev) => {
      const updated = [...prev.customFields];
      updated[index] = { ...updated[index], [key]: val };
      return { ...prev, customFields: updated };
    });
  };

  const handleRemoveCustomField = (index) => {
    setProfile((prev) => ({
      ...prev,
      customFields: prev.customFields.filter((_, idx) => idx !== index),
    }));
  };

  // Handle Photo Selection (Compressed Data URL for instant Firestore save)
  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      showBanner("error", "Please select a valid image file (JPG, PNG, WebP).");
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const maxSize = 320;
        let width = img.width;
        let height = img.height;

        if (width > height && width > maxSize) {
          height = Math.round((height * maxSize) / width);
          width = maxSize;
        } else if (height > maxSize) {
          width = Math.round((width * maxSize) / height);
          height = maxSize;
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);

        const compressedDataUrl = canvas.toDataURL("image/jpeg", 0.82);
        setProfile((prev) => ({ ...prev, photoURL: compressedDataUrl }));
        setEditing(true);
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  };

  // Save Profile to Firestore + Firebase Auth
  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!user || !userDocRef || saving) return;

    try {
      setSaving(true);

      const cleanName = profile.fullName.trim() || "Swastprova Member";
      const cleanCustomFields = profile.customFields
        .map((f) => ({
          label: f.label.trim(),
          value: f.value.trim(),
        }))
        .filter((f) => f.label && f.value);

      if (auth.currentUser && cleanName !== auth.currentUser.displayName) {
        await updateProfile(auth.currentUser, { displayName: cleanName });
      }

      await setDoc(
        userDocRef,
        {
          userId: user.uid,
          email: user.email || "",
          fullName: cleanName,
          gender: profile.gender,
          age: profile.age.trim(),
          dob: profile.dob,
          institute: profile.institute.trim(),
          nearCity: profile.nearCity.trim(),
          address: profile.address.trim(),
          bio: profile.bio.trim(),
          photoURL: profile.photoURL,
          linkedin: profile.linkedin.trim(),
          github: profile.github.trim(),
          instagram: profile.instagram.trim(),
          website: profile.website.trim(),
          customFields: cleanCustomFields,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );

      setProfile((prev) => ({
        ...prev,
        fullName: cleanName,
        customFields: cleanCustomFields,
      }));
      setEditing(false);
      showBanner("success", "Your profile has been updated successfully.");
    } catch (err) {
      console.error("Save profile error:", err);
      showBanner("error", "Unable to save profile. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  // Logout Handler
  const handleLogout = async () => {
    try {
      await signOut(auth);
      sessionStorage.removeItem("swastprovaFirebaseUid");
      sessionStorage.removeItem("swastprovaUserEmail");
      sessionStorage.removeItem("swastprovaUserName");
      navigate("/login");
    } catch (err) {
      console.error("Logout error:", err);
      showBanner("error", "Unable to sign out right now.");
    }
  };

  const formatHref = (url) => {
    if (!url) return "";
    return url.startsWith("http://") || url.startsWith("https://")
      ? url
      : `https://${url}`;
  };

  const formatGenderLabel = (g) => {
    if (g === "male") return "Male";
    if (g === "female") return "Female";
    if (g === "other") return "Other";
    return "Not selected";
  };

  if (authLoading || loading) {
    return (
      <div className="sp-prof-page">
        <div className="sp-state-card">
          <div className="sp-spinner" />
          <p>Loading your profile...</p>
        </div>
        <ProfileStyles />
      </div>
    );
  }

  // NOT LOGGED IN VIEW
  if (!user) {
    return (
      <div className="sp-prof-page">
        <div className="sp-state-card">
          <span className="sp-pill">MEMBER PROFILE</span>
          <h1>Sign in to view your profile</h1>
          <p>
            Log in to manage your personal details, upload your profile photo,
            link your social profiles, and view your Swastprova wellness stats.
          </p>
          <div className="sp-state-btns">
            <button
              type="button"
              className="sp-btn-primary"
              onClick={() => navigate("/login")}
            >
              Login to Account →
            </button>
            <button
              type="button"
              className="sp-btn-secondary"
              onClick={() => navigate("/register")}
            >
              Create Account
            </button>
          </div>
        </div>
        <ProfileStyles />
      </div>
    );
  }

  const initials = (profile.fullName || user.email || "U")
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const socialLinks = [
    { label: "LinkedIn", url: profile.linkedin },
    { label: "GitHub", url: profile.github },
    { label: "Instagram", url: profile.instagram },
    { label: "Website / Portfolio", url: profile.website },
  ].filter((item) => item.url);

  return (
    <div className="sp-prof-page">
      <div className="sp-container">
        {/* ================= TOP BAR ================= */}
        <header className="sp-prof-topbar">
          <div>
            <span className="sp-pill">PERSONAL ACCOUNT</span>
            <h1>My Profile</h1>
          </div>

          <div className="sp-top-actions">
            <button
              type="button"
              className="sp-btn-secondary"
              onClick={() => navigate("/")}
            >
              ← Home
            </button>

            <button
              type="button"
              className="sp-btn-danger-outline"
              onClick={handleLogout}
            >
              Logout
            </button>
          </div>
        </header>

        {banner.text && (
          <div
            className={`sp-banner ${
              banner.type === "error" ? "error" : "success"
            }`}
            role={banner.type === "error" ? "alert" : "status"}
          >
            {banner.text}
          </div>
        )}

        {/* ================= MAIN SPLIT GRID ================= */}
        <div className="sp-prof-grid">
          {/* LEFT: IDENTITY & PHOTO CARD */}
          <aside className="sp-identity-card">
            <div className="sp-photo-wrap">
              {profile.photoURL ? (
                <img
                  src={profile.photoURL}
                  alt={profile.fullName}
                  className="sp-avatar-img"
                />
              ) : (
                <div className="sp-avatar-fallback">{initials}</div>
              )}

              <label htmlFor="sp-photo-input" className="sp-photo-upload-btn">
                {profile.photoURL ? "Change Photo" : "Upload Photo"}
              </label>
              <input
                id="sp-photo-input"
                type="file"
                accept="image/*"
                onChange={handlePhotoChange}
                hidden
              />
            </div>

            <h2>{profile.fullName || "Swastprova Member"}</h2>
            <p className="sp-user-email">{user.email}</p>

            {(profile.nearCity || profile.gender) && (
              <div className="sp-badge-row">
                {profile.gender && (
                  <span className="sp-mini-badge">
                    {formatGenderLabel(profile.gender)}
                  </span>
                )}
                {profile.nearCity && (
                  <span className="sp-mini-badge">📍 {profile.nearCity}</span>
                )}
              </div>
            )}

            {profile.institute && (
              <p className="sp-user-inst">{profile.institute}</p>
            )}

            {profile.bio && <p className="sp-user-bio">{profile.bio}</p>}

            {/* WELLNESS & ACTIVITY MINI STATS */}
            <div className="sp-mini-stats">
              <div>
                <strong>{stats.assessmentsCount}</strong>
                <span>Check-ins</span>
              </div>
              <div>
                <strong>{stats.streak}d</strong>
                <span>Streak</span>
              </div>
              <div>
                <strong>{stats.goalsCompleted}</strong>
                <span>Goals</span>
              </div>
            </div>

            {/* SOCIAL MEDIA LINKS */}
            <div className="sp-social-block">
              <span className="sp-kicker">SOCIAL LINKS</span>
              {socialLinks.length > 0 ? (
                <div className="sp-social-pills">
                  {socialLinks.map((item) => (
                    <a
                      key={item.label}
                      href={formatHref(item.url)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="sp-social-link"
                    >
                      {item.label} ↗
                    </a>
                  ))}
                </div>
              ) : (
                <p className="sp-muted-sm">
                  No social media links added yet. Click Edit Profile to add
                  yours.
                </p>
              )}
            </div>
          </aside>

          {/* RIGHT: DETAILS VIEW OR EDIT FORM */}
          <section className="sp-details-card">
            <div className="sp-card-head">
              <div>
                <span className="sp-kicker">PERSONAL &amp; ACADEMIC INFO</span>
                <h2>
                  {editing ? "Edit Profile Details" : "Profile Information"}
                </h2>
              </div>

              {!editing && (
                <button
                  type="button"
                  className="sp-btn-primary"
                  onClick={() => setEditing(true)}
                >
                  Edit Profile
                </button>
              )}
            </div>

            {!editing ? (
              /* READ-ONLY DETAILS VIEW */
              <div className="sp-info-rows">
                <div className="sp-info-row">
                  <span>Full Name</span>
                  <strong>{profile.fullName || "Not added"}</strong>
                </div>

                <div className="sp-info-row">
                  <span>Gender (For Same-Gender Call Match)</span>
                  <strong>{formatGenderLabel(profile.gender)}</strong>
                </div>

                <div className="sp-info-row">
                  <span>Email Address</span>
                  <strong>{user.email || "Not available"}</strong>
                </div>

                <div className="sp-info-row">
                  <span>Date of Birth (DOB)</span>
                  <strong>{profile.dob || "Not added"}</strong>
                </div>

                <div className="sp-info-row">
                  <span>Age</span>
                  <strong>
                    {profile.age ? `${profile.age} years` : "Not added"}
                  </strong>
                </div>

                <div className="sp-info-row">
                  <span>Institute / College</span>
                  <strong>{profile.institute || "Not added"}</strong>
                </div>

                <div className="sp-info-row">
                  <span>Near City</span>
                  <strong>{profile.nearCity || "Not added"}</strong>
                </div>

                <div
                  className={`sp-info-row ${
                    profile.customFields.length === 0 ? "last" : ""
                  }`}
                >
                  <span>Address</span>
                  <strong>{profile.address || "Not added"}</strong>
                </div>

                {/* EXTRA CUSTOM FIELDS IN READ-ONLY VIEW */}
                {profile.customFields.map((item, idx) => (
                  <div
                    key={`${item.label}-${idx}`}
                    className={`sp-info-row ${
                      idx === profile.customFields.length - 1 ? "last" : ""
                    }`}
                  >
                    <span>{item.label}</span>
                    <strong>{item.value}</strong>
                  </div>
                ))}

                <div className="sp-quick-nav-row">
                  <button
                    type="button"
                    className="sp-btn-primary"
                    onClick={() => navigate("/my-sessions")}
                  >
                    My Booked Sessions (Call) →
                  </button>
                  <button
                    type="button"
                    className="sp-btn-secondary"
                    onClick={() => navigate("/progress")}
                  >
                    My Progress →
                  </button>
                  <button
                    type="button"
                    className="sp-btn-secondary"
                    onClick={() => navigate("/victim-case-dashboard")}
                  >
                    Case Dashboard →
                  </button>
                </div>
              </div>
            ) : (
              /* EDITABLE FORM */
              <form onSubmit={handleSaveProfile} className="sp-edit-form">
                <div className="sp-grid-2">
                  <div className="sp-field">
                    <label htmlFor="prof-name">Full Name</label>
                    <input
                      id="prof-name"
                      type="text"
                      name="fullName"
                      value={profile.fullName}
                      onChange={handleChange}
                      placeholder="Your full name"
                      required
                    />
                  </div>

                  <div className="sp-field">
                    <label htmlFor="prof-gender">
                      Gender (Same-Gender Support Match)
                    </label>
                    <select
                      id="prof-gender"
                      name="gender"
                      value={profile.gender}
                      onChange={handleChange}
                    >
                      <option value="">Select Gender</option>
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                </div>

                <div className="sp-grid-2">
                  <div className="sp-field">
                    <label htmlFor="prof-dob">Date of Birth (DOB)</label>
                    <input
                      id="prof-dob"
                      type="date"
                      name="dob"
                      value={profile.dob}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="sp-field">
                    <label htmlFor="prof-age">Age</label>
                    <input
                      id="prof-age"
                      type="number"
                      name="age"
                      min="1"
                      max="120"
                      value={profile.age}
                      onChange={handleChange}
                      placeholder="e.g. 19"
                    />
                  </div>
                </div>

                <div className="sp-grid-2">
                  <div className="sp-field">
                    <label htmlFor="prof-institute">Institute / College</label>
                    <input
                      id="prof-institute"
                      type="text"
                      name="institute"
                      value={profile.institute}
                      onChange={handleChange}
                      placeholder="e.g. LNMCBM, Muzaffarpur"
                    />
                  </div>

                  <div className="sp-field">
                    <label htmlFor="prof-nearCity">Near City</label>
                    <input
                      id="prof-nearCity"
                      type="text"
                      name="nearCity"
                      value={profile.nearCity}
                      onChange={handleChange}
                      placeholder="e.g. Muzaffarpur, Patna, Delhi"
                    />
                  </div>
                </div>

                <div className="sp-field">
                  <label htmlFor="prof-address">Full Address</label>
                  <input
                    id="prof-address"
                    type="text"
                    name="address"
                    value={profile.address}
                    onChange={handleChange}
                    placeholder="Area, District, State"
                  />
                </div>

                <div className="sp-field">
                  <label htmlFor="prof-bio">Short Bio (Optional)</label>
                  <textarea
                    id="prof-bio"
                    name="bio"
                    rows={2}
                    value={profile.bio}
                    onChange={handleChange}
                    placeholder="A short line about yourself, goals, or interests..."
                  />
                </div>

                {/* DYNAMIC ADD EXTRA DETAILS SECTION */}
                <div className="sp-custom-section">
                  <div className="sp-custom-head">
                    <span className="sp-kicker">
                      ADDITIONAL DETAILS (PHONE, LANGUAGE, EMERGENCY CONTACT)
                    </span>
                    <button
                      type="button"
                      className="sp-btn-add-field"
                      onClick={handleAddCustomField}
                    >
                      + Add Detail
                    </button>
                  </div>

                  {profile.customFields.length === 0 ? (
                    <p className="sp-muted-sm">
                      Click &ldquo;+ Add Detail&rdquo; to add extra information
                      like Phone Number, Preferred Language, or Emergency Contact.
                    </p>
                  ) : (
                    <div className="sp-custom-list">
                      {profile.customFields.map((item, idx) => (
                        <div key={idx} className="sp-custom-row">
                          <input
                            type="text"
                            placeholder="Field Name (e.g. Phone)"
                            value={item.label}
                            onChange={(e) =>
                              handleCustomFieldChange(
                                idx,
                                "label",
                                e.target.value
                              )
                            }
                          />
                          <input
                            type="text"
                            placeholder="Value (e.g. +91 98765...)"
                            value={item.value}
                            onChange={(e) =>
                              handleCustomFieldChange(
                                idx,
                                "value",
                                e.target.value
                              )
                            }
                          />
                          <button
                            type="button"
                            className="sp-btn-remove-field"
                            onClick={() => handleRemoveCustomField(idx)}
                            title="Remove field"
                          >
                            ✕
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="sp-social-inputs">
                  <span className="sp-kicker">SOCIAL MEDIA LINKS</span>
                  <div className="sp-grid-2">
                    <div className="sp-field">
                      <label htmlFor="prof-linkedin">LinkedIn URL</label>
                      <input
                        id="prof-linkedin"
                        type="text"
                        name="linkedin"
                        value={profile.linkedin}
                        onChange={handleChange}
                        placeholder="https://linkedin.com/in/username"
                      />
                    </div>

                    <div className="sp-field">
                      <label htmlFor="prof-github">GitHub URL</label>
                      <input
                        id="prof-github"
                        type="text"
                        name="github"
                        value={profile.github}
                        onChange={handleChange}
                        placeholder="https://github.com/username"
                      />
                    </div>

                    <div className="sp-field">
                      <label htmlFor="prof-instagram">Instagram URL</label>
                      <input
                        id="prof-instagram"
                        type="text"
                        name="instagram"
                        value={profile.instagram}
                        onChange={handleChange}
                        placeholder="https://instagram.com/username"
                      />
                    </div>

                    <div className="sp-field">
                      <label htmlFor="prof-website">Website / Portfolio</label>
                      <input
                        id="prof-website"
                        type="text"
                        name="website"
                        value={profile.website}
                        onChange={handleChange}
                        placeholder="https://yourwebsite.com"
                      />
                    </div>
                  </div>
                </div>

                <div className="sp-form-btns">
                  <button
                    type="submit"
                    disabled={saving}
                    className="sp-btn-primary"
                  >
                    {saving ? "Saving Profile..." : "Save Profile →"}
                  </button>

                  <button
                    type="button"
                    className="sp-btn-secondary"
                    onClick={() => setEditing(false)}
                    disabled={saving}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </section>
        </div>
      </div>

      <ProfileStyles />
    </div>
  );
}

function ProfileStyles() {
  return (
    <style>{`
      .sp-prof-page {
        min-height: calc(100vh - 70px);
        background-color: #faf9f6;
        color: #1c2523;
        padding: 40px 20px 76px;
      }

      .sp-container {
        max-width: 1080px;
        margin: 0 auto;
      }

      /* BUTTONS */
      .sp-btn-primary {
        padding: 11px 20px;
        border-radius: 10px;
        border: 1.5px solid #183f39;
        background-color: #183f39;
        color: #ffffff;
        font-size: 0.9rem;
        font-weight: 600;
        cursor: pointer;
        white-space: nowrap;
      }

      .sp-btn-primary:hover:not(:disabled) {
        background-color: #24574f;
      }

      .sp-btn-primary:disabled {
        opacity: 0.65;
        cursor: not-allowed;
      }

      .sp-btn-secondary {
        padding: 11px 18px;
        border-radius: 10px;
        border: 1px solid #cbd5cf;
        background-color: #ffffff;
        color: #183f39;
        font-size: 0.9rem;
        font-weight: 600;
        cursor: pointer;
        white-space: nowrap;
      }

      .sp-btn-secondary:hover {
        border-color: #183f39;
        background-color: #f4f7f5;
      }

      .sp-btn-danger-outline {
        padding: 11px 18px;
        border-radius: 10px;
        border: 1px solid #fecaca;
        background-color: #fef2f2;
        color: #b91c1c;
        font-size: 0.9rem;
        font-weight: 600;
        cursor: pointer;
        white-space: nowrap;
      }

      .sp-btn-danger-outline:hover {
        background-color: #fee2e2;
      }

      /* TOP BAR */
      .sp-prof-topbar {
        display: flex;
        justify-content: space-between;
        align-items: flex-end;
        flex-wrap: wrap;
        gap: 16px;
        margin-bottom: 28px;
      }

      .sp-pill,
      .sp-kicker {
        display: inline-block;
        font-size: 0.72rem;
        font-weight: 700;
        letter-spacing: 0.08em;
        color: #183f39;
        text-transform: uppercase;
      }

      .sp-pill {
        padding: 5px 13px;
        border-radius: 999px;
        background-color: #e6efe9;
        margin-bottom: 8px;
      }

      .sp-prof-topbar h1 {
        font-family: "Fraunces", Georgia, serif;
        font-size: clamp(2rem, 4vw, 2.75rem);
      }

      .sp-top-actions {
        display: flex;
        gap: 10px;
      }

      .sp-banner {
        padding: 12px 16px;
        border-radius: 10px;
        font-size: 0.9rem;
        font-weight: 600;
        margin-bottom: 20px;
      }

      .sp-banner.success {
        background-color: #e6efe9;
        border: 1px solid #b8d4c5;
        color: #183f39;
      }

      .sp-banner.error {
        background-color: #fef2f2;
        border: 1px solid #fecaca;
        color: #b91c1c;
      }

      /* GRID */
      .sp-prof-grid {
        display: grid;
        grid-template-columns: 0.85fr 1.35fr;
        gap: 24px;
        align-items: start;
      }

      .sp-identity-card,
      .sp-details-card {
        background-color: #ffffff;
        border: 1px solid #e3e0d8;
        border-radius: 16px;
        padding: 28px 30px;
      }

      /* LEFT CARD */
      .sp-identity-card {
        text-align: center;
      }

      .sp-photo-wrap {
        display: flex;
        flex-direction: column;
        align-items: center;
        margin-bottom: 18px;
      }

      .sp-avatar-img,
      .sp-avatar-fallback {
        width: 112px;
        height: 112px;
        border-radius: 50%;
        object-fit: cover;
        border: 3px solid #e6efe9;
        margin-bottom: 12px;
      }

      .sp-avatar-fallback {
        background-color: #183f39;
        color: #ffffff;
        font-family: "Fraunces", Georgia, serif;
        font-size: 2.1rem;
        font-weight: 600;
        display: flex;
        align-items: center;
        justify-content: center;
      }

      .sp-photo-upload-btn {
        padding: 7px 14px;
        border-radius: 999px;
        background-color: #e6efe9;
        color: #183f39;
        font-size: 0.8rem;
        font-weight: 700;
        cursor: pointer;
      }

      .sp-photo-upload-btn:hover {
        background-color: #183f39;
        color: #ffffff;
      }

      .sp-identity-card h2 {
        font-family: "Fraunces", Georgia, serif;
        font-size: 1.45rem;
        margin-bottom: 4px;
      }

      .sp-user-email {
        font-size: 0.88rem;
        color: #5c6e69;
        word-break: break-all;
      }

      .sp-badge-row {
        display: flex;
        justify-content: center;
        flex-wrap: wrap;
        gap: 6px;
        margin-top: 10px;
      }

      .sp-mini-badge {
        padding: 4px 10px;
        border-radius: 999px;
        background-color: #e6efe9;
        color: #183f39;
        font-size: 0.76rem;
        font-weight: 700;
      }

      .sp-user-inst {
        margin-top: 8px;
        font-size: 0.86rem;
        font-weight: 600;
        color: #183f39;
      }

      .sp-user-bio {
        margin-top: 12px;
        font-size: 0.9rem;
        line-height: 1.6;
        color: #4e5d59;
      }

      .sp-mini-stats {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 8px;
        margin: 22px 0;
        padding: 14px 10px;
        border-radius: 12px;
        background-color: #faf9f6;
        border: 1px solid #eae7df;
      }

      .sp-mini-stats strong {
        display: block;
        font-family: "Fraunces", Georgia, serif;
        font-size: 1.25rem;
        color: #183f39;
      }

      .sp-mini-stats span {
        font-size: 0.76rem;
        color: #5c6e69;
      }

      .sp-social-block {
        text-align: left;
        padding-top: 18px;
        border-top: 1px solid #eeece6;
      }

      .sp-social-pills {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        margin-top: 10px;
      }

      .sp-social-link {
        padding: 7px 12px;
        border-radius: 8px;
        background-color: #faf9f6;
        border: 1px solid #cbd5cf;
        color: #183f39;
        font-size: 0.82rem;
        font-weight: 600;
        text-decoration: none;
      }

      .sp-social-link:hover {
        border-color: #183f39;
        background-color: #e6efe9;
      }

      .sp-muted-sm {
        margin-top: 8px;
        font-size: 0.84rem;
        color: #5c6e69;
      }

      /* RIGHT CARD */
      .sp-card-head {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        gap: 14px;
        padding-bottom: 18px;
        margin-bottom: 20px;
        border-bottom: 1px solid #eeece6;
      }

      .sp-card-head h2 {
        font-family: "Fraunces", Georgia, serif;
        font-size: 1.45rem;
        margin-top: 4px;
      }

      .sp-info-rows {
        display: flex;
        flex-direction: column;
        gap: 14px;
      }

      .sp-info-row {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        gap: 16px;
        padding-bottom: 14px;
        border-bottom: 1px solid #f1efe9;
        font-size: 0.94rem;
      }

      .sp-info-row.last {
        border-bottom: none;
      }

      .sp-info-row span {
        color: #5c6e69;
      }

      .sp-info-row strong {
        color: #1c2523;
        text-align: right;
      }

      .sp-quick-nav-row {
        margin-top: 16px;
        padding-top: 18px;
        border-top: 1px solid #eeece6;
        display: flex;
        flex-wrap: wrap;
        gap: 10px;
      }

      /* FORM */
      .sp-edit-form {
        display: flex;
        flex-direction: column;
        gap: 16px;
      }

      .sp-grid-2 {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 14px;
      }

      .sp-field {
        display: flex;
        flex-direction: column;
        gap: 6px;
      }

      .sp-field label {
        font-size: 0.84rem;
        font-weight: 600;
        color: #1c2523;
      }

      .sp-field input,
      .sp-field select,
      .sp-field textarea {
        width: 100%;
        padding: 11px 13px;
        border-radius: 10px;
        border: 1px solid #cbd5cf;
        background-color: #faf9f6;
        font-size: 0.94rem;
        color: #1c2523;
        outline: none;
        font-family: inherit;
        box-sizing: border-box;
      }

      .sp-field input:focus,
      .sp-field select:focus,
      .sp-field textarea:focus {
        border-color: #183f39;
        background-color: #ffffff;
      }

      /* CUSTOM ADD FIELDS */
      .sp-custom-section {
        padding-top: 12px;
        border-top: 1px solid #eeece6;
      }

      .sp-custom-head {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 10px;
        flex-wrap: wrap;
        margin-bottom: 10px;
      }

      .sp-btn-add-field {
        padding: 6px 13px;
        border-radius: 8px;
        border: 1px solid #183f39;
        background-color: #e6efe9;
        color: #183f39;
        font-size: 0.8rem;
        font-weight: 700;
        cursor: pointer;
      }

      .sp-btn-add-field:hover {
        background-color: #183f39;
        color: #ffffff;
      }

      .sp-custom-list {
        display: flex;
        flex-direction: column;
        gap: 10px;
      }

      .sp-custom-row {
        display: grid;
        grid-template-columns: 0.9fr 1.1fr auto;
        gap: 8px;
        align-items: center;
      }

      .sp-custom-row input {
        padding: 10px 12px;
        border-radius: 10px;
        border: 1px solid #cbd5cf;
        background-color: #faf9f6;
        font-size: 0.9rem;
        color: #1c2523;
      }

      .sp-btn-remove-field {
        padding: 10px 12px;
        border-radius: 10px;
        border: 1px solid #fecaca;
        background-color: #fef2f2;
        color: #b91c1c;
        font-weight: 700;
        cursor: pointer;
      }

      .sp-social-inputs {
        padding-top: 12px;
        border-top: 1px solid #eeece6;
        display: flex;
        flex-direction: column;
        gap: 12px;
      }

      .sp-form-btns {
        display: flex;
        gap: 10px;
        margin-top: 6px;
      }

      /* STATE CARD */
      .sp-state-card {
        max-width: 480px;
        margin: 70px auto;
        background-color: #ffffff;
        border: 1px solid #e3e0d8;
        border-radius: 18px;
        padding: 40px 28px;
        text-align: center;
      }

      .sp-state-card h1 {
        font-family: "Fraunces", Georgia, serif;
        font-size: 1.75rem;
        margin-bottom: 10px;
      }

      .sp-state-card p {
        color: #4e5d59;
        margin-bottom: 22px;
        line-height: 1.6;
      }

      .sp-state-btns {
        display: flex;
        justify-content: center;
        flex-wrap: wrap;
        gap: 10px;
      }

      .sp-spinner {
        width: 34px;
        height: 34px;
        margin: 0 auto 14px;
        border: 3px solid #e6efe9;
        border-top-color: #183f39;
        border-radius: 50%;
        animation: spSpin 0.8s linear infinite;
      }

      @keyframes spSpin {
        to {
          transform: rotate(360deg);
        }
      }

      @media (max-width: 840px) {
        .sp-prof-grid {
          grid-template-columns: 1fr;
        }
      }

      @media (max-width: 560px) {
        .sp-grid-2 {
          grid-template-columns: 1fr;
        }

        .sp-custom-row {
          grid-template-columns: 1fr;
        }

        .sp-info-row {
          flex-direction: column;
          gap: 4px;
        }

        .sp-info-row strong {
          text-align: left;
        }

        .sp-identity-card,
        .sp-details-card {
          padding: 22px 18px;
        }
      }
    `}</style>
  );
}
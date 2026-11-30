import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  where,
} from "firebase/firestore";
import { auth, db } from "../firebase";

const getRiskBand = (score) => {
  const n = Number(score) || 0;
  if (n <= 30) return "Low";
  if (n <= 60) return "Moderate";
  if (n <= 85) return "High";
  return "Critical";
};

const getTrend = (current, previous) => {
  if (previous === null || previous === undefined || Number.isNaN(Number(previous))) {
    return "First Assessment";
  }
  const diff = Number(current) - Number(previous);
  if (diff >= 5) return "Worsening";
  if (diff <= -5) return "Improving";
  return "Stable";
};

const formatDate = (value) => {
  if (!value) return "—";
  try {
    const date =
      typeof value?.toDate === "function"
        ? value.toDate()
        : value?.seconds
        ? new Date(value.seconds * 1000)
        : new Date(value);

    if (Number.isNaN(date.getTime())) return "—";

    return date.toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "—";
  }
};

export default function Progress() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);

  const [progress, setProgress] = useState({
    streak: 0,
    goalsCompleted: 0,
    totalGoals: 12,
    moodScore: 0,
    sleepHours: 0,
    activityMinutes: 0,
    meditationMinutes: 0,
    waterGlasses: 0,
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const [distressHistory, setDistressHistory] = useState([]);
  const [distressLoading, setDistressLoading] = useState(false);
  const [showAllHistory, setShowAllHistory] = useState(false);

  // Auth listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  const progressRef = useMemo(
    () => (user?.uid ? doc(db, "progress", user.uid) : null),
    [user]
  );

  // Load saved daily progress
  useEffect(() => {
    if (!progressRef) {
      setLoading(false);
      return;
    }

    let mounted = true;
    (async () => {
      try {
        setLoading(true);
        const snap = await getDoc(progressRef);
        if (snap.exists() && mounted) {
          const d = snap.data();
          setProgress((prev) => ({
            ...prev,
            streak: Number(d.streak ?? prev.streak),
            goalsCompleted: Number(d.goalsCompleted ?? prev.goalsCompleted),
            totalGoals: Number(d.totalGoals ?? prev.totalGoals),
            moodScore: Number(d.moodScore ?? prev.moodScore),
            sleepHours: Number(d.sleepHours ?? prev.sleepHours),
            activityMinutes: Number(d.activityMinutes ?? prev.activityMinutes),
            meditationMinutes: Number(d.meditationMinutes ?? prev.meditationMinutes),
            waterGlasses: Number(d.waterGlasses ?? prev.waterGlasses),
          }));
        }
      } catch (err) {
        console.error("Error loading progress:", err);
      } finally {
        if (mounted) setLoading(false);
      }
    })();

    return () => {
      mounted = false;
    };
  }, [progressRef]);

  // Load PS-94 distress assessments
  useEffect(() => {
    if (!user?.uid) {
      setDistressHistory([]);
      return;
    }

    let mounted = true;
    (async () => {
      try {
        setDistressLoading(true);
        const q = query(
          collection(db, "distressAssessments"),
          where("userId", "==", user.uid),
          orderBy("createdAt", "desc"),
          limit(20)
        );
        const snap = await getDocs(q);
        if (!mounted) return;
        setDistressHistory(snap.docs.map((item) => ({ id: item.id, ...item.data() })));
      } catch (err) {
        console.error("Error loading distress history:", err);
        setDistressHistory([]);
      } finally {
        if (mounted) setDistressLoading(false);
      }
    })();

    return () => {
      mounted = false;
    };
  }, [user]);

  // Update input value safely
  const updateField = (field, rawValue) => {
    let val = Number(rawValue);
    if (Number.isNaN(val)) val = 0;
    val = Math.max(val, 0);

    if (field === "moodScore") val = Math.min(val, 100);
    if (field === "goalsCompleted") {
      val = Math.min(val, Number(progress.totalGoals) || 0);
    }

    setProgress((prev) => ({ ...prev, [field]: val }));
    setSaved(false);
  };

  // Manual save
  const saveProgress = async () => {
    if (!progressRef || saving) return;
    try {
      setSaving(true);
      await setDoc(
        progressRef,
        {
          userId: user.uid,
          streak: Number(progress.streak),
          goalsCompleted: Number(progress.goalsCompleted),
          totalGoals: Number(progress.totalGoals),
          moodScore: Number(progress.moodScore),
          sleepHours: Number(progress.sleepHours),
          activityMinutes: Number(progress.activityMinutes),
          meditationMinutes: Number(progress.meditationMinutes),
          waterGlasses: Number(progress.waterGlasses),
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (err) {
      console.error("Save error:", err);
      alert("Could not save progress. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  // Debounced auto-save
  useEffect(() => {
    if (!user?.uid || loading || !progressRef) return;
    const timer = setTimeout(async () => {
      try {
        await setDoc(
          progressRef,
          {
            userId: user.uid,
            streak: Number(progress.streak),
            goalsCompleted: Number(progress.goalsCompleted),
            totalGoals: Number(progress.totalGoals),
            moodScore: Number(progress.moodScore),
            sleepHours: Number(progress.sleepHours),
            activityMinutes: Number(progress.activityMinutes),
            meditationMinutes: Number(progress.meditationMinutes),
            waterGlasses: Number(progress.waterGlasses),
            updatedAt: serverTimestamp(),
          },
          { merge: true }
        );
      } catch (err) {
        console.error("Auto-save error:", err);
      }
    }, 1200);

    return () => clearTimeout(timer);
  }, [progress, user, loading, progressRef]);

  // Derived scores
  const goalPct =
    progress.totalGoals > 0
      ? Math.min(100, Math.max(0, Math.round((progress.goalsCompleted / progress.totalGoals) * 100)))
      : 0;

  const wellnessScore = Math.min(
    100,
    Math.max(
      0,
      Math.round(
        Number(progress.moodScore) * 0.4 +
          Math.min((Number(progress.sleepHours) / 8) * 100, 100) * 0.2 +
          Math.min((Number(progress.activityMinutes) / 30) * 100, 100) * 0.15 +
          Math.min((Number(progress.meditationMinutes) / 10) * 100, 100) * 0.1 +
          Math.min((Number(progress.waterGlasses) / 8) * 100, 100) * 0.15
      )
    )
  );

  // Latest PS-94 record
  const currentDistress = distressHistory[0] || null;
  const previousDistress = distressHistory[1] || null;
  const currentScore = currentDistress ? Number(currentDistress.score ?? 0) : 0;
  const prevScore =
    currentDistress?.previousScore !== undefined && currentDistress?.previousScore !== null
      ? Number(currentDistress.previousScore)
      : previousDistress
      ? Number(previousDistress.score ?? 0)
      : null;

  const currentBand = currentDistress
    ? currentDistress.riskBand || getRiskBand(currentScore)
    : null;
  const currentTrend = currentDistress
    ? currentDistress.trend || getTrend(currentScore, prevScore)
    : null;
  const scoreChange = prevScore !== null ? currentScore - prevScore : null;

  const visibleHistory = showAllHistory
    ? distressHistory
    : distressHistory.slice(0, 4);

  if (authReady && !user) {
    return (
      <div className="sp-prog-page">
        <div className="sp-login-box">
          <span className="sp-pill">ACCOUNT REQUIRED</span>
          <h1>Sign in to view your progress</h1>
          <p>
            Log in to track your daily wellness habits and longitudinal distress
            assessments.
          </p>
          <button
            type="button"
            className="sp-btn-primary"
            onClick={() => navigate("/login")}
          >
            Sign in →
          </button>
        </div>
        <ProgressStyles />
      </div>
    );
  }

  return (
    <div className="sp-prog-page">
      <div className="sp-container">
        {/* HEADER */}
        <header className="sp-prog-header">
          <div>
            <span className="sp-pill">PERSONAL WELLNESS &amp; MONITORING</span>
            <h1>My Progress</h1>
            <p>
              Track your daily habits, goals, and longitudinal distress check-ins
              in one place.
            </p>
          </div>

          <div className="sp-header-btns">
            <button
              type="button"
              className="sp-btn-secondary"
              onClick={() => navigate("/victim-case-dashboard")}
            >
              Case Dashboard
            </button>
            <button
              type="button"
              className="sp-btn-primary"
              onClick={() => navigate("/assessment")}
            >
              + New Assessment
            </button>
          </div>
        </header>

        {/* TOP 4 SUMMARY METRICS */}
        <section className="sp-kpi-grid">
          <div className="sp-kpi-card">
            <span className="sp-kicker">CURRENT STREAK</span>
            <strong>{progress.streak} days</strong>
            <small>Consecutive active days</small>
          </div>

          <div className="sp-kpi-card">
            <span className="sp-kicker">GOALS COMPLETED</span>
            <strong>
              {progress.goalsCompleted} / {progress.totalGoals}
            </strong>
            <div className="sp-bar-track">
              <div className="sp-bar-fill" style={{ width: `${goalPct}%` }} />
            </div>
            <small>{goalPct}% completed</small>
          </div>

          <div className="sp-kpi-card">
            <span className="sp-kicker">MOOD SCORE</span>
            <strong>{progress.moodScore}%</strong>
            <small>Self-reported daily mood</small>
          </div>

          <div className="sp-kpi-card">
            <span className="sp-kicker">WELLNESS INDEX</span>
            <strong>{wellnessScore}%</strong>
            <small>Calculated from daily inputs</small>
          </div>
        </section>

        {/* DAILY WELLNESS INPUTS */}
        <section className="sp-panel">
          <div className="sp-panel-head">
            <div>
              <span className="sp-kicker">DAILY CHECK-IN</span>
              <h2>Update Daily Habits</h2>
            </div>
            <span className="sp-sync-tag">
              {loading ? "Loading..." : saved ? "✓ Saved" : "Auto-sync active"}
            </span>
          </div>

          <div className="sp-inputs-grid">
            <div className="sp-field">
              <label>Current Streak (days)</label>
              <input
                type="number"
                min="0"
                value={progress.streak}
                onChange={(e) => updateField("streak", e.target.value)}
              />
            </div>

            <div className="sp-field">
              <label>Goals Completed</label>
              <input
                type="number"
                min="0"
                max={progress.totalGoals}
                value={progress.goalsCompleted}
                onChange={(e) => updateField("goalsCompleted", e.target.value)}
              />
            </div>

            <div className="sp-field">
              <label>Total Goals Target</label>
              <input
                type="number"
                min="1"
                value={progress.totalGoals}
                onChange={(e) => updateField("totalGoals", e.target.value)}
              />
            </div>

            <div className="sp-field">
              <label>Mood Score (0–100%)</label>
              <input
                type="number"
                min="0"
                max="100"
                value={progress.moodScore}
                onChange={(e) => updateField("moodScore", e.target.value)}
              />
            </div>

            <div className="sp-field">
              <label>Sleep (hours)</label>
              <input
                type="number"
                min="0"
                max="24"
                step="0.5"
                value={progress.sleepHours}
                onChange={(e) => updateField("sleepHours", e.target.value)}
              />
            </div>

            <div className="sp-field">
              <label>Physical Activity (mins)</label>
              <input
                type="number"
                min="0"
                value={progress.activityMinutes}
                onChange={(e) => updateField("activityMinutes", e.target.value)}
              />
            </div>

            <div className="sp-field">
              <label>Mindfulness / Meditation (mins)</label>
              <input
                type="number"
                min="0"
                value={progress.meditationMinutes}
                onChange={(e) => updateField("meditationMinutes", e.target.value)}
              />
            </div>

            <div className="sp-field">
              <label>Water Intake (glasses)</label>
              <input
                type="number"
                min="0"
                value={progress.waterGlasses}
                onChange={(e) => updateField("waterGlasses", e.target.value)}
              />
            </div>
          </div>

          <div className="sp-save-row">
            <button
              type="button"
              className="sp-btn-primary"
              onClick={saveProgress}
              disabled={saving}
            >
              {saving ? "Saving..." : "Save Progress"}
            </button>
            {saved && <span className="sp-saved-msg">✓ Changes saved</span>}
          </div>
        </section>

        {/* PS-94 DISTRESS MONITORING */}
        <section className="sp-panel">
          <div className="sp-panel-head">
            <div>
              <span className="sp-kicker">PS-94 MONITORING</span>
              <h2>Distress History &amp; Trend</h2>
            </div>

            <button
              type="button"
              className="sp-btn-secondary"
              onClick={() => navigate("/distress-prediction")}
            >
              View Prediction →
            </button>
          </div>

          {distressLoading ? (
            <p className="sp-muted">Loading distress records...</p>
          ) : !currentDistress ? (
            <div className="sp-empty-box">
              <p>No distress assessments recorded yet.</p>
              <button
                type="button"
                className="sp-btn-primary"
                onClick={() => navigate("/assessment")}
              >
                Take First Assessment →
              </button>
            </div>
          ) : (
            <>
              <div className="sp-distress-summary">
                <div>
                  <span className="sp-kicker">LATEST SCORE</span>
                  <strong>{currentScore}/100</strong>
                </div>

                <div>
                  <span className="sp-kicker">RISK BAND</span>
                  <span className={`sp-risk-tag ${currentBand.toLowerCase()}`}>
                    {currentBand}
                  </span>
                </div>

                <div>
                  <span className="sp-kicker">CHANGE</span>
                  <strong>
                    {scoreChange === null
                      ? "—"
                      : `${scoreChange > 0 ? "+" : ""}${scoreChange}`}
                  </strong>
                </div>

                <div>
                  <span className="sp-kicker">TREND</span>
                  <strong>{currentTrend}</strong>
                </div>
              </div>

              {/* HISTORY LIST */}
              <div className="sp-history-list">
                {visibleHistory.map((rec, idx) => {
                  const s = Number(rec.score ?? 0);
                  const band = rec.riskBand || getRiskBand(s);
                  const prev =
                    rec.previousScore !== undefined && rec.previousScore !== null
                      ? Number(rec.previousScore)
                      : idx < distressHistory.length - 1
                      ? Number(distressHistory[idx + 1].score ?? 0)
                      : null;
                  const tr = rec.trend || getTrend(s, prev);

                  return (
                    <div key={rec.id || idx} className="sp-history-row">
                      <span className="sp-h-date">{formatDate(rec.createdAt)}</span>
                      <strong className="sp-h-score">{s}/100</strong>
                      <span className={`sp-risk-tag ${band.toLowerCase()}`}>
                        {band}
                      </span>
                      <span className="sp-h-trend">{tr}</span>
                    </div>
                  );
                })}
              </div>

              {distressHistory.length > 4 && (
                <div className="sp-seemore-wrap">
                  <button
                    type="button"
                    className="sp-btn-seemore"
                    onClick={() => setShowAllHistory((prev) => !prev)}
                  >
                    {showAllHistory
                      ? "Show less −"
                      : `See more (${distressHistory.length - 4} older) +`}
                  </button>
                </div>
              )}
            </>
          )}
        </section>
      </div>

      <ProgressStyles />
    </div>
  );
}

function ProgressStyles() {
  return (
    <style>{`
      .sp-prog-page {
        min-height: calc(100vh - 70px);
        background-color: #faf9f6;
        color: #1c2523;
        padding: 44px 20px 76px;
      }

      .sp-container {
        max-width: 1080px;
        margin: 0 auto;
      }

      .sp-btn-primary {
        padding: 12px 20px;
        border-radius: 10px;
        border: 1.5px solid #183f39;
        background-color: #183f39;
        color: #ffffff;
        font-size: 0.92rem;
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

      .sp-btn-seemore {
        padding: 9px 16px;
        border-radius: 9px;
        border: 1px solid #183f39;
        background-color: #e6efe9;
        color: #183f39;
        font-size: 0.85rem;
        font-weight: 600;
        cursor: pointer;
      }

      /* HEADER */
      .sp-prog-header {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        gap: 20px;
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
        padding: 5px 12px;
        border-radius: 999px;
        background-color: #e6efe9;
        margin-bottom: 10px;
      }

      .sp-prog-header h1 {
        font-family: "Fraunces", Georgia, serif;
        font-size: clamp(2rem, 4vw, 2.8rem);
        margin-bottom: 8px;
      }

      .sp-prog-header p {
        font-size: 0.98rem;
        color: #4e5d59;
      }

      .sp-header-btns {
        display: flex;
        gap: 10px;
        flex-wrap: wrap;
      }

      /* KPI GRID */
      .sp-kpi-grid {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 16px;
        margin-bottom: 24px;
      }

      .sp-kpi-card {
        background-color: #ffffff;
        border: 1px solid #e3e0d8;
        border-radius: 14px;
        padding: 20px;
      }

      .sp-kpi-card strong {
        display: block;
        font-family: "Fraunces", Georgia, serif;
        font-size: 1.85rem;
        color: #1c2523;
        margin: 8px 0 4px;
      }

      .sp-kpi-card small {
        font-size: 0.82rem;
        color: #5c6e69;
      }

      .sp-bar-track {
        height: 6px;
        border-radius: 999px;
        background-color: #eeece6;
        overflow: hidden;
        margin: 8px 0;
      }

      .sp-bar-fill {
        height: 100%;
        background-color: #183f39;
        transition: width 0.25s ease;
      }

      /* PANELS */
      .sp-panel {
        background-color: #ffffff;
        border: 1px solid #e3e0d8;
        border-radius: 16px;
        padding: 26px 28px;
        margin-bottom: 24px;
      }

      .sp-panel-head {
        display: flex;
        justify-content: space-between;
        align-items: center;
        flex-wrap: wrap;
        gap: 12px;
        padding-bottom: 16px;
        margin-bottom: 20px;
        border-bottom: 1px solid #eeece6;
      }

      .sp-panel-head h2 {
        font-family: "Fraunces", Georgia, serif;
        font-size: 1.4rem;
        margin-top: 4px;
      }

      .sp-sync-tag {
        padding: 5px 11px;
        border-radius: 999px;
        background-color: #e6efe9;
        color: #183f39;
        font-size: 0.78rem;
        font-weight: 600;
      }

      /* INPUTS */
      .sp-inputs-grid {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 16px;
      }

      .sp-field {
        display: flex;
        flex-direction: column;
        gap: 6px;
      }

      .sp-field label {
        font-size: 0.83rem;
        font-weight: 600;
        color: #1c2523;
      }

      .sp-field input {
        width: 100%;
        padding: 11px 12px;
        border-radius: 9px;
        border: 1px solid #cbd5cf;
        background-color: #faf9f6;
        font-size: 0.95rem;
        color: #1c2523;
        outline: none;
      }

      .sp-field input:focus {
        border-color: #183f39;
        background-color: #ffffff;
      }

      .sp-save-row {
        margin-top: 22px;
        display: flex;
        align-items: center;
        gap: 14px;
      }

      .sp-saved-msg {
        font-size: 0.88rem;
        font-weight: 600;
        color: #183f39;
      }

      /* DISTRESS SUMMARY & HISTORY */
      .sp-distress-summary {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 14px;
        padding: 16px 18px;
        border-radius: 12px;
        background-color: #faf9f6;
        border: 1px solid #eae7df;
        margin-bottom: 18px;
      }

      .sp-distress-summary strong {
        display: block;
        font-size: 1.25rem;
        margin-top: 4px;
      }

      .sp-risk-tag {
        display: inline-block;
        margin-top: 4px;
        padding: 3px 10px;
        border-radius: 999px;
        font-size: 0.78rem;
        font-weight: 700;
        background-color: #f3f1ec;
        color: #4e5d59;
      }

      .sp-risk-tag.low {
        background-color: #e6efe9;
        color: #183f39;
      }
      .sp-risk-tag.moderate {
        background-color: #fef3c7;
        color: #92400e;
      }
      .sp-risk-tag.high {
        background-color: #ffedd5;
        color: #9a3412;
      }
      .sp-risk-tag.critical {
        background-color: #fee2e2;
        color: #991b1b;
      }

      .sp-history-list {
        border: 1px solid #eae7df;
        border-radius: 12px;
        overflow: hidden;
      }

      .sp-history-row {
        display: grid;
        grid-template-columns: 2fr 1fr 1fr 1.2fr;
        align-items: center;
        gap: 10px;
        padding: 13px 16px;
        border-bottom: 1px solid #eeece6;
        font-size: 0.9rem;
      }

      .sp-history-row:last-child {
        border-bottom: none;
      }

      .sp-h-date {
        color: #5c6e69;
        font-size: 0.85rem;
      }

      .sp-h-trend {
        font-weight: 600;
        color: #183f39;
      }

      .sp-seemore-wrap {
        margin-top: 14px;
        text-align: center;
      }

      .sp-empty-box {
        text-align: center;
        padding: 28px 16px;
      }

      .sp-empty-box p {
        color: #5c6e69;
        margin-bottom: 14px;
      }

      .sp-muted {
        color: #5c6e69;
        font-size: 0.92rem;
      }

      /* LOGIN CARD */
      .sp-login-box {
        max-width: 460px;
        margin: 80px auto;
        background-color: #ffffff;
        border: 1px solid #e3e0d8;
        border-radius: 18px;
        padding: 36px 28px;
        text-align: center;
      }

      .sp-login-box h1 {
        font-family: "Fraunces", Georgia, serif;
        font-size: 1.65rem;
        margin-bottom: 10px;
      }

      .sp-login-box p {
        color: #4e5d59;
        margin-bottom: 22px;
        line-height: 1.6;
      }

      @media (max-width: 900px) {
        .sp-kpi-grid,
        .sp-inputs-grid,
        .sp-distress-summary {
          grid-template-columns: repeat(2, 1fr);
        }

        .sp-prog-header {
          flex-direction: column;
        }
      }

      @media (max-width: 600px) {
        .sp-kpi-grid,
        .sp-inputs-grid,
        .sp-distress-summary {
          grid-template-columns: 1fr;
        }

        .sp-history-row {
          grid-template-columns: 1fr 1fr;
          gap: 6px;
        }

        .sp-panel {
          padding: 20px 18px;
        }
      }
    `}</style>
  );
}
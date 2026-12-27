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
    return "First Check-in";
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
    });
  } catch {
    return "—";
  }
};

// Simple tap options (No typing needed for user)
const MOOD_OPTIONS = [
  { label: "Good", value: 85 },
  { label: "Okay", value: 60 },
  { label: "Stressed", value: 40 },
  { label: "Low", value: 25 },
];

const SLEEP_OPTIONS = [
  { label: "Less than 5h", value: 4 },
  { label: "5–6 hrs", value: 5.5 },
  { label: "7–8 hrs", value: 7.5 },
  { label: "8+ hrs", value: 8.5 },
];

const ACTIVITY_OPTIONS = [
  { label: "None", value: 0 },
  { label: "15 mins", value: 15 },
  { label: "30+ mins", value: 30 },
];

const WATER_OPTIONS = [
  { label: "Low", value: 3 },
  { label: "Medium", value: 6 },
  { label: "Good", value: 8 },
];

export default function Progress() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);

  const [progress, setProgress] = useState({
    moodScore: 60,
    sleepHours: 7.5,
    activityMinutes: 15,
    meditationMinutes: 5,
    waterGlasses: 6,
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [showGraph, setShowGraph] = useState(true);

  const [distressHistory, setDistressHistory] = useState([]);
  const [distressLoading, setDistressLoading] = useState(false);
  const [showAllHistory, setShowAllHistory] = useState(false);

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

  // Load check-in history from assessments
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
          limit(15)
        );
        const snap = await getDocs(q);
        if (!mounted) return;
        setDistressHistory(snap.docs.map((item) => ({ id: item.id, ...item.data() })));
      } catch (err) {
        console.error("Error loading history:", err);
        setDistressHistory([]);
      } finally {
        if (mounted) setDistressLoading(false);
      }
    })();

    return () => {
      mounted = false;
    };
  }, [user]);

  const selectOption = (field, value) => {
    setProgress((prev) => ({ ...prev, [field]: value }));
    setSaved(false);
  };

  const saveProgress = async () => {
    if (!progressRef || saving) return;
    try {
      setSaving(true);
      await setDoc(
        progressRef,
        {
          userId: user.uid,
          ...progress,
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

  // Automatic Wellness Score Calculation
  const wellnessScore = Math.min(
    100,
    Math.max(
      0,
      Math.round(
        Number(progress.moodScore) * 0.4 +
          Math.min((Number(progress.sleepHours) / 8) * 100, 100) * 0.25 +
          Math.min((Number(progress.activityMinutes) / 30) * 100, 100) * 0.2 +
          Math.min((Number(progress.waterGlasses) / 8) * 100, 100) * 0.15
      )
    )
  );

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

  // Automatic Prediction based on tapped options + assessment history
  const autoPrediction = useMemo(() => {
    const tips = [];
    let status = "Good Balance";
    let statusLevel = "low";

    if (wellnessScore < 45 || (currentDistress && currentScore > 60)) {
      status = "Needs Attention";
      statusLevel = "high";
    } else if (wellnessScore < 70 || (currentDistress && currentScore > 30)) {
      status = "Moderate — Keep Improving";
      statusLevel = "moderate";
    }

    if (progress.sleepHours < 6) {
      tips.push("Your sleep looks low today. Aim for 7–8 hours tonight to recharge.");
    }
    if (progress.waterGlasses <= 3) {
      tips.push("Water intake is low. Drink a glass of water now to support focus.");
    }
    if (progress.activityMinutes === 0) {
      tips.push("A short 15-minute walk can quickly boost your mood and energy.");
    }
    if (progress.moodScore <= 40) {
      tips.push("Feeling stressed or low? Talking to a mentor or trying calm breathing can help.");
    }
    if (currentTrend === "Improving") {
      tips.push("Your recent check-in score is improving compared to before.");
    } else if (currentTrend === "Worsening") {
      tips.push("Your stress score went up slightly. Consider booking a quick support chat.");
    }

    if (tips.length === 0) {
      tips.push("You are doing well today. Keep up this steady routine.");
    }

    return { status, statusLevel, tips };
  }, [wellnessScore, progress, currentDistress, currentScore, currentTrend]);

  // Graph data (auto switches between assessment history or today's habit balance)
  const graphData = useMemo(() => {
    if (distressHistory.length > 0) {
      return [...distressHistory].reverse().map((rec, i) => ({
        label: formatDate(rec.createdAt) || `#${i + 1}`,
        value: Math.min(100, Math.max(0, Number(rec.score ?? 0))),
      }));
    }
    return [
      { label: "Mood", value: Math.min(100, progress.moodScore) },
      { label: "Sleep", value: Math.min(100, Math.round((progress.sleepHours / 8) * 100)) },
      { label: "Activity", value: Math.min(100, Math.round((progress.activityMinutes / 30) * 100)) },
      { label: "Water", value: Math.min(100, Math.round((progress.waterGlasses / 8) * 100)) },
    ];
  }, [distressHistory, progress]);

  const visibleHistory = showAllHistory ? distressHistory : distressHistory.slice(0, 4);

  if (authReady && !user) {
    return (
      <div className="sp-prog-page">
        <div className="sp-login-box">
          <span className="sp-pill">ACCOUNT REQUIRED</span>
          <h1>Sign in to view your progress</h1>
          <p>Log in to see your automatic wellness summary and check-in history.</p>
          <button type="button" className="sp-btn-primary" onClick={() => navigate("/login")}>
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
            <span className="sp-pill">PERSONAL WELLNESS</span>
            <h1>My Progress</h1>
            <p>Just tap how you feel today — the app calculates your summary automatically.</p>
          </div>

          <div className="sp-header-btns">
            <button
              type="button"
              className="sp-btn-secondary"
              onClick={() => setShowGraph((prev) => !prev)}
            >
              {showGraph ? "Hide Graph" : "Show Graph"}
            </button>
            <button
              type="button"
              className="sp-btn-primary"
              onClick={() => navigate("/assessment")}
            >
              + New Check-in
            </button>
          </div>
        </header>

        {/* AUTOMATIC PREDICTION BOX */}
        <section className="sp-panel sp-auto-box">
          <div className="sp-auto-head">
            <div>
              <span className="sp-kicker">AUTOMATIC INSIGHT</span>
              <h2>Your Wellness Score: {wellnessScore}%</h2>
            </div>
            <span className={`sp-risk-tag ${autoPrediction.statusLevel}`}>
              {autoPrediction.status}
            </span>
          </div>
          <ul className="sp-tips-list">
            {autoPrediction.tips.map((tip, idx) => (
              <li key={idx}>{tip}</li>
            ))}
          </ul>
        </section>

        {/* QUICK TAP CHECK-IN (NO TYPING NEEDED) */}
        <section className="sp-panel">
          <div className="sp-panel-head">
            <div>
              <span className="sp-kicker">QUICK DAILY CHECK-IN</span>
              <h2>Tap to Update Today</h2>
            </div>
            <span className="sp-sync-tag">
              {loading ? "Loading..." : saved ? "✓ Saved" : "No typing needed"}
            </span>
          </div>

          <div className="sp-tap-groups">
            <div className="sp-tap-row">
              <span className="sp-tap-label">How is your mood today?</span>
              <div className="sp-chip-list">
                {MOOD_OPTIONS.map((opt) => (
                  <button
                    key={opt.label}
                    type="button"
                    className={`sp-chip ${progress.moodScore === opt.value ? "active" : ""}`}
                    onClick={() => selectOption("moodScore", opt.value)}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="sp-tap-row">
              <span className="sp-tap-label">How much did you sleep?</span>
              <div className="sp-chip-list">
                {SLEEP_OPTIONS.map((opt) => (
                  <button
                    key={opt.label}
                    type="button"
                    className={`sp-chip ${progress.sleepHours === opt.value ? "active" : ""}`}
                    onClick={() => selectOption("sleepHours", opt.value)}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="sp-tap-row">
              <span className="sp-tap-label">Walk or exercise today?</span>
              <div className="sp-chip-list">
                {ACTIVITY_OPTIONS.map((opt) => (
                  <button
                    key={opt.label}
                    type="button"
                    className={`sp-chip ${progress.activityMinutes === opt.value ? "active" : ""}`}
                    onClick={() => selectOption("activityMinutes", opt.value)}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="sp-tap-row">
              <span className="sp-tap-label">Water intake?</span>
              <div className="sp-chip-list">
                {WATER_OPTIONS.map((opt) => (
                  <button
                    key={opt.label}
                    type="button"
                    className={`sp-chip ${progress.waterGlasses === opt.value ? "active" : ""}`}
                    onClick={() => selectOption("waterGlasses", opt.value)}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="sp-save-row">
            <button
              type="button"
              className="sp-btn-primary"
              onClick={saveProgress}
              disabled={saving}
            >
              {saving ? "Saving..." : "Save Today's Check-in"}
            </button>
            {saved && <span className="sp-saved-msg">✓ Saved</span>}
          </div>
        </section>

        {/* TOGGLEABLE GRAPH */}
        {showGraph && (
          <section className="sp-panel">
            <div className="sp-panel-head">
              <div>
                <span className="sp-kicker">VISUAL TREND</span>
                <h2>
                  {distressHistory.length > 0
                    ? "Check-in Score History"
                    : "Today's Habit Balance (%)"}
                </h2>
              </div>
              <button
                type="button"
                className="sp-btn-secondary"
                onClick={() => setShowGraph(false)}
              >
                Hide Graph
              </button>
            </div>

            <div className="sp-bar-chart">
              {graphData.map((pt, i) => (
                <div key={i} className="sp-chart-col">
                  <span className="sp-chart-val">{pt.value}</span>
                  <div className="sp-chart-track">
                    <div
                      className="sp-chart-bar"
                      style={{ height: `${Math.max(4, pt.value)}%` }}
                    />
                  </div>
                  <span className="sp-chart-label">{pt.label}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* PAST CHECK-IN HISTORY */}
        <section className="sp-panel">
          <div className="sp-panel-head">
            <div>
              <span className="sp-kicker">HISTORY</span>
              <h2>Previous Check-ins</h2>
            </div>
            <button
              type="button"
              className="sp-btn-secondary"
              onClick={() => navigate("/assessment")}
            >
              Take Check-in →
            </button>
          </div>

          {distressLoading ? (
            <p className="sp-muted">Loading history...</p>
          ) : distressHistory.length === 0 ? (
            <div className="sp-empty-box">
              <p>No check-ins recorded yet. Complete a quick check-in to see your trend here.</p>
            </div>
          ) : (
            <>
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
                      <span className={`sp-risk-tag ${band.toLowerCase()}`}>{band}</span>
                      <span className="sp-h-trend">{tr}</span>
                    </div>
                  );
                })}
              </div>

              {distressHistory.length > 4 && (
                <div className="sp-seemore-wrap">
                  <button
                    type="button"
                    className="sp-btn-secondary"
                    onClick={() => setShowAllHistory((prev) => !prev)}
                  >
                    {showAllHistory ? "Show less" : `Show ${distressHistory.length - 4} more`}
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
        background-color: #f7f8f6;
        color: #1c2523;
        padding: 40px 20px 72px;
      }

      .sp-container {
        max-width: 960px;
        margin: 0 auto;
      }

      .sp-btn-primary {
        padding: 11px 20px;
        border-radius: 8px;
        border: 1px solid #183f39;
        background-color: #183f39;
        color: #ffffff;
        font-size: 0.92rem;
        font-weight: 600;
        cursor: pointer;
        white-space: nowrap;
      }

      .sp-btn-primary:hover:not(:disabled) {
        background-color: #12312c;
      }

      .sp-btn-secondary {
        padding: 10px 18px;
        border-radius: 8px;
        border: 1px solid #c5ccc7;
        background-color: #ffffff;
        color: #183f39;
        font-size: 0.9rem;
        font-weight: 600;
        cursor: pointer;
        white-space: nowrap;
      }

      .sp-btn-secondary:hover {
        border-color: #183f39;
        background-color: #eef0ed;
      }

      .sp-prog-header {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        gap: 20px;
        margin-bottom: 24px;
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
        padding: 4px 10px;
        border-radius: 6px;
        background-color: #e6efe9;
        margin-bottom: 8px;
      }

      .sp-prog-header h1 {
        font-family: "Fraunces", Georgia, serif;
        font-size: clamp(1.9rem, 3.5vw, 2.4rem);
        margin-bottom: 6px;
      }

      .sp-prog-header p {
        font-size: 0.95rem;
        color: #4e5d59;
      }

      .sp-header-btns {
        display: flex;
        gap: 10px;
        flex-wrap: wrap;
      }

      .sp-panel {
        background-color: #ffffff;
        border: 1px solid #dde1de;
        border-radius: 10px;
        padding: 24px;
        margin-bottom: 20px;
      }

      .sp-auto-box {
        background-color: #f4f7f5;
        border-color: #c5d4cb;
      }

      .sp-panel-head,
      .sp-auto-head {
        display: flex;
        justify-content: space-between;
        align-items: center;
        flex-wrap: wrap;
        gap: 12px;
        padding-bottom: 14px;
        margin-bottom: 18px;
        border-bottom: 1px solid #eef0ed;
      }

      .sp-panel-head h2,
      .sp-auto-head h2 {
        font-family: "Fraunces", Georgia, serif;
        font-size: 1.35rem;
        margin-top: 2px;
      }

      .sp-tips-list {
        padding-left: 18px;
        display: flex;
        flex-direction: column;
        gap: 8px;
        color: #1c2523;
        font-size: 0.94rem;
        line-height: 1.6;
      }

      .sp-sync-tag {
        padding: 4px 10px;
        border-radius: 6px;
        background-color: #e6efe9;
        color: #183f39;
        font-size: 0.78rem;
        font-weight: 600;
      }

      /* TAP CHIPS */
      .sp-tap-groups {
        display: flex;
        flex-direction: column;
        gap: 18px;
      }

      .sp-tap-row {
        display: flex;
        flex-direction: column;
        gap: 8px;
      }

      .sp-tap-label {
        font-size: 0.9rem;
        font-weight: 600;
        color: #1c2523;
      }

      .sp-chip-list {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
      }

      .sp-chip {
        padding: 9px 16px;
        border-radius: 8px;
        border: 1px solid #c5ccc7;
        background-color: #f7f8f6;
        color: #1c2523;
        font-size: 0.88rem;
        font-weight: 500;
        cursor: pointer;
      }

      .sp-chip:hover {
        border-color: #183f39;
      }

      .sp-chip.active {
        background-color: #183f39;
        border-color: #183f39;
        color: #ffffff;
        font-weight: 600;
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

      /* CHART */
      .sp-bar-chart {
        display: flex;
        align-items: flex-end;
        justify-content: space-around;
        gap: 12px;
        height: 190px;
        padding: 16px 10px 6px;
        background-color: #f7f8f6;
        border: 1px solid #dde1de;
        border-radius: 8px;
      }

      .sp-chart-col {
        flex: 1;
        display: flex;
        flex-direction: column;
        align-items: center;
        height: 100%;
        justify-content: flex-end;
        gap: 6px;
      }

      .sp-chart-val {
        font-size: 0.78rem;
        font-weight: 600;
        color: #183f39;
      }

      .sp-chart-track {
        width: 100%;
        max-width: 46px;
        height: 125px;
        background-color: #e4e8e5;
        border-radius: 4px;
        display: flex;
        align-items: flex-end;
        overflow: hidden;
      }

      .sp-chart-bar {
        width: 100%;
        background-color: #183f39;
        border-radius: 4px 4px 0 0;
        transition: height 0.25s ease;
      }

      .sp-chart-label {
        font-size: 0.75rem;
        color: #4e5d59;
        text-align: center;
      }

      /* BADGES & HISTORY */
      .sp-risk-tag {
        display: inline-block;
        padding: 4px 10px;
        border-radius: 6px;
        font-size: 0.78rem;
        font-weight: 700;
        background-color: #eef0ed;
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
      .sp-risk-tag.high,
      .sp-risk-tag.critical {
        background-color: #fee2e2;
        color: #991b1b;
      }

      .sp-history-list {
        border: 1px solid #dde1de;
        border-radius: 8px;
        overflow: hidden;
      }

      .sp-history-row {
        display: grid;
        grid-template-columns: 2fr 1fr 1fr 1.2fr;
        align-items: center;
        gap: 10px;
        padding: 12px 16px;
        border-bottom: 1px solid #eef0ed;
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
        padding: 20px;
        color: #5c6e69;
      }

      .sp-muted {
        color: #5c6e69;
        font-size: 0.92rem;
      }

      .sp-login-box {
        max-width: 440px;
        margin: 80px auto;
        background-color: #ffffff;
        border: 1px solid #dde1de;
        border-radius: 10px;
        padding: 36px 28px;
        text-align: center;
      }

      .sp-login-box h1 {
        font-family: "Fraunces", Georgia, serif;
        font-size: 1.6rem;
        margin-bottom: 10px;
      }

      .sp-login-box p {
        color: #4e5d59;
        margin-bottom: 20px;
      }

      @media (max-width: 768px) {
        .sp-prog-header {
          flex-direction: column;
        }
        .sp-history-row {
          grid-template-columns: 1fr 1fr;
          gap: 6px;
        }
        .sp-panel {
          padding: 18px;
        }
      }
    `}</style>
  );
}

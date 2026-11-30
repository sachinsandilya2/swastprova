import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import { collection, getDocs, limit, query, where } from "firebase/firestore";
import { auth, db } from "../firebase";

const RISK_BANDS = {
  LOW: {
    min: 0,
    max: 30,
    label: "Low",
    description:
      "Current distress indicators are relatively low. Continue regular follow-up and self-care.",
  },
  MODERATE: {
    min: 31,
    max: 60,
    label: "Moderate",
    description:
      "Some meaningful distress indicators are present. Continued monitoring and support may be helpful.",
  },
  HIGH: {
    min: 61,
    max: 85,
    label: "High",
    description:
      "Elevated distress indicators detected. Timely human support and follow-up are recommended.",
  },
  CRITICAL: {
    min: 86,
    max: 100,
    label: "Critical",
    description:
      "Very high distress indicators detected. Immediate safety review and appropriate support should be considered.",
  },
};

const getRiskBand = (score) => {
  const value = Number(score) || 0;
  if (value <= 30) return RISK_BANDS.LOW;
  if (value <= 60) return RISK_BANDS.MODERATE;
  if (value <= 85) return RISK_BANDS.HIGH;
  return RISK_BANDS.CRITICAL;
};

const getTrend = (current, previous) => {
  if (previous === null || previous === undefined) {
    return {
      label: "First Assessment",
      direction: "neutral",
      icon: "•",
      description: "No previous assessment available for comparison yet.",
    };
  }

  const change = Number(current) - Number(previous);

  if (change > 3) {
    return {
      label: "Worsening",
      direction: "up",
      icon: "↗",
      description:
        "The distress score has increased compared with your previous assessment.",
    };
  }

  if (change < -3) {
    return {
      label: "Improving",
      direction: "down",
      icon: "↘",
      description:
        "The distress score has decreased compared with your previous assessment.",
    };
  }

  return {
    label: "Stable",
    direction: "stable",
    icon: "→",
    description:
      "The distress score has remained relatively stable compared with your previous assessment.",
  };
};

const getPrediction = (current, previous) => {
  const currentScore = Number(current) || 0;

  if (previous === null || previous === undefined) {
    if (currentScore >= 86) {
      return {
        level: "Critical",
        title: "Immediate review recommended",
        message:
          "The current assessment is in the Critical range. Human safety review and appropriate support pathways should be prioritized.",
      };
    }

    if (currentScore >= 61) {
      return {
        level: "High",
        title: "Elevated escalation risk",
        message:
          "The current assessment is in the High range. Timely follow-up and human support are recommended.",
      };
    }

    return {
      level: "Monitoring",
      title: "Continue monitoring",
      message:
        "This is your first recorded assessment. Future check-ins will help identify changes over time.",
    };
  }

  const change = currentScore - Number(previous);

  if (currentScore >= 86 || change >= 15) {
    return {
      level: "Critical",
      title: "High escalation concern",
      message:
        "The current score or recent increase indicates a significant escalation signal. Human review and support should be prioritized.",
    };
  }

  if (currentScore >= 61 || change >= 8) {
    return {
      level: "High",
      title: "Elevated escalation risk",
      message:
        "The score or recent trend indicates increased distress. Follow-up and appropriate support are recommended.",
    };
  }

  if (change > 3) {
    return {
      level: "Moderate",
      title: "Early worsening signal",
      message:
        "The score has increased compared with your previous assessment. Continued monitoring is recommended.",
    };
  }

  if (change < -3) {
    return {
      level: "Low",
      title: "Positive change observed",
      message:
        "The score has decreased compared with your previous assessment. Continue follow-up to confirm the trend.",
    };
  }

  return {
    level: "Monitoring",
    title: "No major escalation detected",
    message:
      "Available assessment data does not show a major recent escalation. Continue scheduled monitoring.",
  };
};

const getSafetyPriority = (assessment) => {
  if (!assessment) return "Routine";
  if (
    assessment.safetyFlag === true ||
    assessment.emergency === true ||
    assessment.riskBand === "Critical"
  ) {
    return "Immediate";
  }
  if (assessment.riskBand === "High") return "Priority";
  if (assessment.riskBand === "Moderate") return "Monitor";
  return "Routine";
};

const formatDate = (value) => {
  if (!value) return "Not available";

  try {
    if (typeof value?.toDate === "function") {
      return value.toDate().toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    }

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "Not available";

    return date.toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "Not available";
  }
};

const getIndicatorLabel = (key) => {
  const labels = {
    stress: "Stress",
    fear: "Fear",
    anxiety: "Anxiety",
    sleep: "Sleep difficulty",
    socialIsolation: "Social isolation",
    trauma: "Trauma indicators",
    urgency: "Urgency",
    threat: "Threat indicators",
    unsafe: "Safety concern",
    incident: "Incident context",
  };

  return labels[key] || key;
};

const getScoreColorClass = (score) => {
  if (score <= 30) return "low";
  if (score <= 60) return "moderate";
  if (score <= 85) return "high";
  return "critical";
};

export default function DistressPrediction() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  const [assessments, setAssessments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showAllHistory, setShowAllHistory] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const loadAssessments = async () => {
      if (!user) {
        setAssessments([]);
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");

        const assessmentsRef = collection(db, "distressAssessments");
        const q = query(
          assessmentsRef,
          where("userId", "==", user.uid),
          limit(50)
        );

        const snapshot = await getDocs(q);
        const records = snapshot.docs.map((item) => ({
          id: item.id,
          ...item.data(),
        }));

        records.sort((a, b) => {
          const getTime = (record) => {
            if (record?.createdAt?.toMillis) return record.createdAt.toMillis();
            if (record?.createdAt?.seconds) return record.createdAt.seconds * 1000;
            const parsed = new Date(record?.createdAt || 0).getTime();
            return Number.isNaN(parsed) ? 0 : parsed;
          };

          return getTime(b) - getTime(a);
        });

        setAssessments(records);
      } catch (err) {
        console.error("DISTRESS PREDICTION LOAD ERROR:", err);
        setError(
          "Unable to load your distress monitoring data. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    loadAssessments();
  }, [user]);

  const latestAssessment = assessments[0] || null;
  const previousAssessment = assessments[1] || null;

  const currentScore = Number(latestAssessment?.score) || 0;
  const previousScore =
    previousAssessment?.score !== undefined &&
    previousAssessment?.score !== null
      ? Number(previousAssessment.score)
      : null;

  const scoreChange =
    previousScore === null ? null : currentScore - previousScore;

  const riskBand = useMemo(() => getRiskBand(currentScore), [currentScore]);
  const trend = useMemo(
    () => getTrend(currentScore, previousScore),
    [currentScore, previousScore]
  );
  const prediction = useMemo(
    () => getPrediction(currentScore, previousScore),
    [currentScore, previousScore]
  );
  const safetyPriority = useMemo(
    () => getSafetyPriority(latestAssessment),
    [latestAssessment]
  );

  const scoreColorClass = getScoreColorClass(currentScore);

  const indicatorEntries = useMemo(() => {
    if (!latestAssessment?.indicators) return [];
    return Object.entries(latestAssessment.indicators)
      .filter(
        ([, value]) =>
          value !== null &&
          value !== undefined &&
          value !== "" &&
          value !== false
      )
      .slice(0, 8);
  }, [latestAssessment]);

  const recommendedActions = useMemo(() => {
    if (Array.isArray(latestAssessment?.recommendedActions)) {
      return latestAssessment.recommendedActions.filter(Boolean);
    }
    if (latestAssessment?.recommendedAction) {
      return [latestAssessment.recommendedAction];
    }
    if (currentScore >= 86) {
      return [
        "Prioritize immediate safety review.",
        "Consider Emergency Support if there is immediate danger.",
        "Consider Protection Support where threat or intimidation is present.",
        "Connect with an appropriate human professional.",
      ];
    }
    if (currentScore >= 61) {
      return [
        "Schedule timely follow-up monitoring.",
        "Consider connecting with a psychologist or trained support professional.",
        "Review protection or safety options if threats are reported.",
      ];
    }
    if (currentScore >= 31) {
      return [
        "Continue regular distress monitoring.",
        "Consider speaking with a psychologist or support professional.",
        "Complete the next follow-up assessment.",
      ];
    }
    return [
      "Continue regular monitoring.",
      "Maintain available support connections.",
      "Complete future follow-up assessments to identify changes over time.",
    ];
  }, [latestAssessment, currentScore]);

  const visibleHistory = showAllHistory
    ? assessments
    : assessments.slice(0, 5);

  if (authLoading || loading) {
    return (
      <div className="dp-page">
        <div className="dp-state-card">
          <div className="dp-spinner" />
          <p>
            {authLoading
              ? "Loading distress monitoring..."
              : "Analyzing your monitoring history..."}
          </p>
        </div>
        <PredictionStyles />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="dp-page">
        <div className="dp-state-card">
          <span className="dp-pill">PROTECTED ACCESS</span>
          <h1>Login Required</h1>
          <p>
            Please sign in to view your dynamic distress monitoring, trend
            analysis, and assessment history.
          </p>
          <div className="dp-state-btns">
            <button
              className="dp-btn-primary"
              onClick={() => navigate("/login")}
            >
              Sign in to Continue →
            </button>
            <button
              className="dp-btn-secondary"
              onClick={() => navigate("/assessment")}
            >
              Take Assessment
            </button>
          </div>
        </div>
        <PredictionStyles />
      </div>
    );
  }

  return (
    <div className="dp-page">
      <div className="dp-container">
        {/* ================= HEADER ================= */}
        <header className="dp-header">
          <div>
            <span className="dp-eyebrow">
              SWASTPROVA &bull; PS-94 MONITORING
            </span>
            <h1>Distress Prediction</h1>
            <p>
              Understand how distress indicators are changing over time and
              identify early escalation signals.
            </p>
          </div>

          <div className="dp-header-actions">
            <button
              className="dp-btn-secondary"
              onClick={() => navigate("/progress")}
            >
              ← Back to Progress
            </button>
            <button
              className="dp-btn-primary"
              onClick={() => navigate("/assessment")}
            >
              + New Assessment
            </button>
          </div>
        </header>

        {error && (
          <div className="dp-error" role="alert">
            <strong>Data loading issue:</strong> {error}
          </div>
        )}

        {!latestAssessment ? (
          <div className="dp-state-card">
            <span className="dp-pill">NO HISTORY YET</span>
            <h2>No assessment history yet</h2>
            <p>
              Complete your first assessment to start dynamic distress
              monitoring and longitudinal trend analysis.
            </p>
            <button
              className="dp-btn-primary"
              onClick={() => navigate("/assessment")}
            >
              Start Assessment →
            </button>
          </div>
        ) : (
          <>
            {/* ================= MAIN OVERVIEW ================= */}
            <section className="dp-main-grid">
              {/* CURRENT DISTRESS SCORE */}
              <div className="dp-card">
                <div className="dp-card-head">
                  <div>
                    <span className="dp-kicker">CURRENT DISTRESS SCORE</span>
                    <h2>Dynamic Distress Level</h2>
                  </div>
                  <span className="dp-live-pill">
                    <i /> Monitoring
                  </span>
                </div>

                <div className="dp-score-area">
                  <div className={`dp-score-ring ${scoreColorClass}`}>
                    <strong>{currentScore}</strong>
                    <small>/ 100</small>
                  </div>

                  <div className="dp-score-info">
                    <span className={`dp-risk-pill ${scoreColorClass}`}>
                      {riskBand.label} Risk
                    </span>
                    <h3>{riskBand.label} Distress Range</h3>
                    <p>{riskBand.description}</p>
                    <small className="dp-timestamp">
                      Last assessment:{" "}
                      <strong>{formatDate(latestAssessment.createdAt)}</strong>
                    </small>
                  </div>
                </div>

                <div className="dp-scale">
                  <div className="dp-scale-bar">
                    <div className="dp-scale-low" />
                    <div className="dp-scale-moderate" />
                    <div className="dp-scale-high" />
                    <div className="dp-scale-critical" />
                  </div>
                  <div className="dp-scale-labels">
                    <span>0 &bull; Low</span>
                    <span>30 &bull; Moderate</span>
                    <span>60 &bull; High</span>
                    <span>85–100 &bull; Critical</span>
                  </div>
                </div>
              </div>

              {/* ESCALATION ANALYSIS */}
              <div className={`dp-card dp-pred-card ${scoreColorClass}`}>
                <span className="dp-kicker">ESCALATION ANALYSIS</span>
                <h2>{prediction.title}</h2>
                <p>{prediction.message}</p>

                <div className="dp-pred-status">
                  <span>Prediction Signal Level</span>
                  <strong>{prediction.level}</strong>
                </div>

                <div className="dp-note-box">
                  This is a prototype risk-estimation signal based on assessment
                  data and score trends. It is not a clinical diagnosis.
                </div>
              </div>
            </section>

            {/* ================= LONGITUDINAL METRICS ================= */}
            <section className="dp-section">
              <div className="dp-sec-head">
                <div>
                  <span className="dp-kicker">LONGITUDINAL MONITORING</span>
                  <h2>Change Over Time</h2>
                </div>
                <span className="dp-count-pill">
                  {assessments.length} assessment
                  {assessments.length === 1 ? "" : "s"} recorded
                </span>
              </div>

              <div className="dp-stat-grid">
                <div className="dp-stat-card">
                  <span>Current Score</span>
                  <strong>{currentScore}</strong>
                  <small>Latest distress indicator</small>
                </div>

                <div className="dp-stat-card">
                  <span>Previous Score</span>
                  <strong>
                    {previousScore === null ? "—" : previousScore}
                  </strong>
                  <small>
                    {previousScore === null
                      ? "No previous assessment"
                      : "Previous recorded score"}
                  </small>
                </div>

                <div className="dp-stat-card">
                  <span>Score Change</span>
                  <strong>
                    {scoreChange === null
                      ? "—"
                      : `${scoreChange > 0 ? "+" : ""}${scoreChange}`}
                  </strong>
                  <small>
                    {scoreChange === null
                      ? "Waiting for comparison"
                      : "Compared with previous"}
                  </small>
                </div>

                <div className="dp-stat-card">
                  <span>Current Trend</span>
                  <strong>
                    {trend.icon} {trend.label}
                  </strong>
                  <small>{trend.description}</small>
                </div>
              </div>
            </section>

            {/* ================= SCORE HISTORY CHART ================= */}
            <section className="dp-section">
              <div className="dp-sec-head">
                <div>
                  <span className="dp-kicker">SCORE HISTORY</span>
                  <h2>Distress Trend</h2>
                </div>
              </div>

              <div className="dp-card">
                {assessments.length === 1 ? (
                  <div className="dp-baseline-note">
                    <h3>Baseline assessment recorded</h3>
                    <p>
                      Your initial score is <strong>{currentScore}</strong>.
                      Complete future follow-up assessments to visualize a
                      longitudinal trend.
                    </p>
                  </div>
                ) : (
                  <div className="dp-chart">
                    {[...assessments]
                      .reverse()
                      .slice(-8)
                      .map((item, index) => {
                        const score = Math.min(
                          100,
                          Math.max(0, Number(item.score) || 0)
                        );
                        const band = getRiskBand(score);

                        return (
                          <div
                            className="dp-chart-item"
                            key={item.id || index}
                          >
                            <span className="dp-chart-val">{score}</span>
                            <div className="dp-chart-col">
                              <div
                                className={`dp-chart-bar ${getScoreColorClass(
                                  score
                                )}`}
                                style={{ height: `${Math.max(score, 6)}%` }}
                              />
                            </div>
                            <div className="dp-chart-lbl">
                              <strong>{band.label}</strong>
                              <span>
                                {formatDate(item.createdAt)
                                  .split(",")[0]
                                  .replace(/\s\d{4}/, "")}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                  </div>
                )}

                <div className="dp-trend-summary">
                  <strong>
                    Current trend: {trend.icon} {trend.label}
                  </strong>
                  <p>{trend.description}</p>
                </div>
              </div>
            </section>

            {/* ================= EXPLAINABLE INDICATORS & SAFETY ================= */}
            <section className="dp-two-col">
              {/* ASSESSMENT INDICATORS */}
              <div className="dp-card">
                <div className="dp-card-head">
                  <div>
                    <span className="dp-kicker">EXPLAINABLE OUTPUT</span>
                    <h2>Assessment Indicators</h2>
                  </div>
                </div>

                {indicatorEntries.length > 0 ? (
                  <div className="dp-ind-list">
                    {indicatorEntries.map(([key, value]) => {
                      const numericValue =
                        typeof value === "number" ? value : null;

                      return (
                        <div className="dp-ind-row" key={key}>
                          <span className="dp-ind-name">
                            {getIndicatorLabel(key)}
                          </span>

                          <div className="dp-ind-val">
                            {numericValue !== null ? (
                              <>
                                <div className="dp-mini-track">
                                  <div
                                    style={{
                                      width: `${Math.min(
                                        100,
                                        Math.max(0, numericValue)
                                      )}%`,
                                    }}
                                  />
                                </div>
                                <strong>{numericValue}</strong>
                              </>
                            ) : (
                              <strong>{String(value)}</strong>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="dp-muted">
                    Detailed indicator breakdown is not available for this
                    record.
                  </p>
                )}

                <div className="dp-note-box">
                  <strong>Why this matters:</strong> Scores are never treated
                  as black-box decisions. These indicators provide context for
                  human review and support.
                </div>
              </div>

              {/* SAFETY PRIORITY */}
              <div
                className={`dp-card ${
                  safetyPriority === "Immediate" ? "dp-border-alert" : ""
                }`}
              >
                <div className="dp-card-head">
                  <div>
                    <span className="dp-kicker">SAFETY PRIORITY</span>
                    <h2>Safety Review</h2>
                  </div>
                  <span
                    className={`dp-priority-pill ${safetyPriority.toLowerCase()}`}
                  >
                    {safetyPriority}
                  </span>
                </div>

                {latestAssessment.safetyFlag && (
                  <div className="dp-safety-callout">
                    <strong>Safety indicator detected</strong>
                    <p>
                      This assessment contains a safety-related flag and
                      should be reviewed alongside a qualified professional or
                      authorized support channel.
                    </p>
                  </div>
                )}

                <div className="dp-safety-copy">
                  {safetyPriority === "Immediate" ? (
                    <>
                      <strong>Immediate attention recommended</strong>
                      <p>
                        If there is immediate physical danger, use the Emergency
                        Support pathway. Where threats or intimidation exist,
                        review Protection Support.
                      </p>
                    </>
                  ) : safetyPriority === "Priority" ? (
                    <>
                      <strong>Priority follow-up recommended</strong>
                      <p>
                        Consider timely human support and review available
                        safety or protection pathways where relevant.
                      </p>
                    </>
                  ) : (
                    <>
                      <strong>Continue regular monitoring</strong>
                      <p>
                        Keep completing follow-up check-ins so meaningful
                        changes can be spotted early.
                      </p>
                    </>
                  )}
                </div>
              </div>
            </section>

            {/* ================= RECOMMENDED SUPPORT PATHWAY ================= */}
            <section className="dp-section">
              <div className="dp-sec-head">
                <div>
                  <span className="dp-kicker">NEXT STEP</span>
                  <h2>Recommended Support Pathway</h2>
                </div>
              </div>

              <div className="dp-card">
                <div className="dp-action-rows">
                  {recommendedActions.map((action, index) => (
                    <div
                      className="dp-action-row"
                      key={`${action}-${index}`}
                    >
                      <span className="dp-step-num">0{index + 1}</span>
                      <p>{action}</p>
                    </div>
                  ))}
                </div>

                <div className="dp-action-btns">
                  {currentScore >= 86 && (
                    <button
                      className="dp-btn-danger"
                      onClick={() => navigate("/emergency-support")}
                    >
                      Emergency Support →
                    </button>
                  )}

                  {(currentScore >= 61 || latestAssessment?.safetyFlag) && (
                    <button
                      className="dp-btn-secondary"
                      onClick={() => navigate("/protection-support")}
                    >
                      Protection Support →
                    </button>
                  )}

                  {currentScore >= 31 && (
                    <button
                      className="dp-btn-primary"
                      onClick={() => navigate("/psychologists")}
                    >
                      Talk to Psychologist →
                    </button>
                  )}

                  <button
                    className="dp-btn-secondary"
                    onClick={() => navigate("/assessment")}
                  >
                    Take Follow-up Assessment
                  </button>
                </div>
              </div>
            </section>

            {/* ================= RECENT ASSESSMENTS ================= */}
            <section className="dp-section">
              <div className="dp-sec-head">
                <div>
                  <span className="dp-kicker">MONITORING HISTORY</span>
                  <h2>Recent Assessments</h2>
                </div>
              </div>

              <div className="dp-history-list">
                {visibleHistory.map((item, index) => {
                  const score = Number(item.score) || 0;
                  const band = getRiskBand(score);
                  const previous =
                    assessments[index + 1]?.score !== undefined
                      ? Number(assessments[index + 1].score)
                      : null;
                  const itemTrend = getTrend(score, previous);

                  return (
                    <div className="dp-history-row" key={item.id || index}>
                      <span className="dp-h-date">
                        {formatDate(item.createdAt)}
                      </span>
                      <strong className="dp-h-score">{score}/100</strong>
                      <span
                        className={`dp-risk-pill small ${getScoreColorClass(
                          score
                        )}`}
                      >
                        {band.label}
                      </span>
                      <span className={`dp-h-trend ${itemTrend.direction}`}>
                        {itemTrend.icon} {itemTrend.label}
                      </span>
                    </div>
                  );
                })}
              </div>

              {assessments.length > 5 && (
                <div className="dp-seemore-wrap">
                  <button
                    type="button"
                    className="dp-btn-seemore"
                    onClick={() => setShowAllHistory((prev) => !prev)}
                  >
                    {showAllHistory
                      ? "Show less −"
                      : `See more (${assessments.length - 5} older) +`}
                  </button>
                </div>
              )}
            </section>

            {/* ================= RESPONSIBLE AI FOOTER ================= */}
            <section className="dp-responsible-box">
              <span className="dp-kicker light">RESPONSIBLE AI</span>
              <h3>Screening and monitoring, not medical diagnosis</h3>
              <p>
                Swastprova uses assessment responses and longitudinal trend
                signals to support early identification of distress escalation.
                It does not provide a medical or psychiatric diagnosis. Final
                decisions should involve qualified human professionals and
                authorized authorities.
              </p>
            </section>
          </>
        )}
      </div>

      <PredictionStyles />
    </div>
  );
}

function PredictionStyles() {
  return (
    <style>{`
      .dp-page {
        min-height: calc(100vh - 70px);
        background-color: #faf9f6;
        color: #1c2523;
        padding: 40px 20px 76px;
      }

      .dp-container {
        max-width: 1120px;
        margin: 0 auto;
      }

      /* BUTTONS */
      .dp-btn-primary {
        padding: 12px 20px;
        border-radius: 10px;
        border: 1.5px solid #183f39;
        background-color: #183f39;
        color: #ffffff;
        font-size: 0.9rem;
        font-weight: 600;
        cursor: pointer;
        white-space: nowrap;
      }

      .dp-btn-primary:hover {
        background-color: #24574f;
      }

      .dp-btn-secondary {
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

      .dp-btn-secondary:hover {
        border-color: #183f39;
        background-color: #f4f7f5;
      }

      .dp-btn-danger {
        padding: 12px 20px;
        border-radius: 10px;
        border: none;
        background-color: #b91c1c;
        color: #ffffff;
        font-size: 0.9rem;
        font-weight: 600;
        cursor: pointer;
        white-space: nowrap;
      }

      .dp-btn-seemore {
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
      .dp-header {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        gap: 24px;
        margin-bottom: 28px;
      }

      .dp-eyebrow,
      .dp-kicker {
        display: block;
        font-size: 0.74rem;
        font-weight: 700;
        letter-spacing: 0.08em;
        color: #183f39;
        text-transform: uppercase;
      }

      .dp-kicker.light {
        color: #a8cbc1;
      }

      .dp-header h1 {
        font-family: "Fraunces", Georgia, serif;
        font-size: clamp(2rem, 4vw, 2.85rem);
        margin: 8px 0;
      }

      .dp-header p {
        max-width: 640px;
        font-size: 0.98rem;
        line-height: 1.65;
        color: #4e5d59;
      }

      .dp-header-actions {
        display: flex;
        gap: 10px;
        flex-wrap: wrap;
      }

      .dp-error {
        padding: 14px 16px;
        margin-bottom: 20px;
        border-radius: 12px;
        background-color: #fef2f2;
        border: 1px solid #fecaca;
        color: #b91c1c;
        font-size: 0.92rem;
      }

      /* MAIN GRID */
      .dp-main-grid {
        display: grid;
        grid-template-columns: 1.35fr 0.95fr;
        gap: 18px;
      }

      .dp-card {
        background-color: #ffffff;
        border: 1px solid #e3e0d8;
        border-radius: 16px;
        padding: 24px 26px;
      }

      .dp-border-alert {
        border-color: #fca5a5;
      }

      .dp-card-head,
      .dp-sec-head {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        gap: 12px;
      }

      .dp-card-head h2,
      .dp-sec-head h2 {
        font-family: "Fraunces", Georgia, serif;
        font-size: 1.35rem;
        margin-top: 4px;
      }

      .dp-live-pill,
      .dp-count-pill {
        display: inline-flex;
        align-items: center;
        gap: 7px;
        padding: 5px 11px;
        border-radius: 999px;
        background-color: #e6efe9;
        color: #183f39;
        font-size: 0.78rem;
        font-weight: 600;
      }

      .dp-live-pill i {
        width: 7px;
        height: 7px;
        border-radius: 50%;
        background-color: #183f39;
      }

      .dp-score-area {
        display: flex;
        align-items: center;
        gap: 24px;
        margin: 24px 0;
      }

      .dp-score-ring {
        width: 126px;
        height: 126px;
        min-width: 126px;
        border-radius: 50%;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        background-color: #f3f1ec;
      }

      .dp-score-ring strong {
        font-family: "Fraunces", Georgia, serif;
        font-size: 2.4rem;
        line-height: 1;
      }

      .dp-score-ring small {
        font-size: 0.78rem;
        margin-top: 4px;
        opacity: 0.75;
      }

      .dp-score-ring.low {
        background-color: #e6efe9;
        color: #183f39;
      }
      .dp-score-ring.moderate {
        background-color: #fef3c7;
        color: #92400e;
      }
      .dp-score-ring.high {
        background-color: #ffedd5;
        color: #9a3412;
      }
      .dp-score-ring.critical {
        background-color: #fee2e2;
        color: #991b1b;
      }

      .dp-risk-pill {
        display: inline-block;
        padding: 4px 10px;
        border-radius: 999px;
        font-size: 0.76rem;
        font-weight: 700;
        margin-bottom: 8px;
      }

      .dp-risk-pill.small {
        margin-bottom: 0;
      }

      .dp-risk-pill.low {
        background-color: #e6efe9;
        color: #183f39;
      }
      .dp-risk-pill.moderate {
        background-color: #fef3c7;
        color: #92400e;
      }
      .dp-risk-pill.high {
        background-color: #ffedd5;
        color: #9a3412;
      }
      .dp-risk-pill.critical {
        background-color: #fee2e2;
        color: #991b1b;
      }

      .dp-score-info h3 {
        font-size: 1.12rem;
        margin-bottom: 6px;
      }

      .dp-score-info p {
        font-size: 0.9rem;
        line-height: 1.6;
        color: #4e5d59;
        margin-bottom: 10px;
      }

      .dp-timestamp {
        font-size: 0.82rem;
        color: #5c6e69;
      }

      /* SCALE BAR */
      .dp-scale-bar {
        display: flex;
        height: 8px;
        border-radius: 999px;
        overflow: hidden;
      }

      .dp-scale-low {
        width: 30%;
        background-color: #183f39;
      }
      .dp-scale-moderate {
        width: 30%;
        background-color: #d97706;
      }
      .dp-scale-high {
        width: 25%;
        background-color: #ea580c;
      }
      .dp-scale-critical {
        width: 15%;
        background-color: #b91c1c;
      }

      .dp-scale-labels {
        display: flex;
        justify-content: space-between;
        margin-top: 8px;
        font-size: 0.76rem;
        color: #5c6e69;
      }

      /* PREDICTION CARD */
      .dp-pred-card.high,
      .dp-pred-card.critical {
        border-color: #fca5a5;
        background-color: #fffafa;
      }

      .dp-pred-card h2 {
        font-family: "Fraunces", Georgia, serif;
        font-size: 1.35rem;
        margin: 8px 0 10px;
      }

      .dp-pred-card > p {
        font-size: 0.92rem;
        line-height: 1.65;
        color: #4e5d59;
      }

      .dp-pred-status {
        margin: 20px 0 14px;
        padding: 13px 16px;
        border-radius: 10px;
        background-color: #faf9f6;
        border: 1px solid #eae7df;
        display: flex;
        justify-content: space-between;
        align-items: center;
        font-size: 0.9rem;
      }

      .dp-pred-status strong {
        color: #183f39;
      }

      .dp-note-box {
        padding: 12px 14px;
        border-radius: 10px;
        background-color: #f3f1ec;
        color: #4e5d59;
        font-size: 0.84rem;
        line-height: 1.55;
      }

      /* SECTIONS */
      .dp-section {
        margin-top: 28px;
      }

      .dp-sec-head {
        align-items: flex-end;
        margin-bottom: 14px;
      }

      .dp-stat-grid {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 14px;
      }

      .dp-stat-card {
        background-color: #ffffff;
        border: 1px solid #e3e0d8;
        border-radius: 14px;
        padding: 18px 20px;
      }

      .dp-stat-card span {
        display: block;
        font-size: 0.78rem;
        font-weight: 700;
        color: #5c6e69;
      }

      .dp-stat-card strong {
        display: block;
        font-family: "Fraunces", Georgia, serif;
        font-size: 1.65rem;
        margin: 6px 0 4px;
      }

      .dp-stat-card small {
        font-size: 0.82rem;
        line-height: 1.45;
        color: #5c6e69;
      }

      /* CHART */
      .dp-chart {
        min-height: 220px;
        display: flex;
        align-items: flex-end;
        gap: 14px;
        padding: 20px 10px 12px;
        border-bottom: 1px solid #eeece6;
      }

      .dp-chart-item {
        flex: 1;
        display: flex;
        flex-direction: column;
        align-items: center;
      }

      .dp-chart-val {
        font-size: 0.82rem;
        font-weight: 700;
        margin-bottom: 6px;
      }

      .dp-chart-col {
        width: min(44px, 75%);
        height: 140px;
        border-radius: 8px 8px 3px 3px;
        background-color: #f3f1ec;
        display: flex;
        align-items: flex-end;
        overflow: hidden;
      }

      .dp-chart-bar {
        width: 100%;
        border-radius: 8px 8px 0 0;
      }

      .dp-chart-bar.low {
        background-color: #183f39;
      }
      .dp-chart-bar.moderate {
        background-color: #d97706;
      }
      .dp-chart-bar.high {
        background-color: #ea580c;
      }
      .dp-chart-bar.critical {
        background-color: #b91c1c;
      }

      .dp-chart-lbl {
        margin-top: 8px;
        text-align: center;
      }

      .dp-chart-lbl strong {
        display: block;
        font-size: 0.76rem;
      }

      .dp-chart-lbl span {
        font-size: 0.72rem;
        color: #5c6e69;
      }

      .dp-trend-summary,
      .dp-baseline-note {
        margin-top: 16px;
        padding: 14px 16px;
        border-radius: 10px;
        background-color: #faf9f6;
        border: 1px solid #eae7df;
      }

      .dp-trend-summary strong,
      .dp-baseline-note h3 {
        font-size: 0.95rem;
        margin-bottom: 4px;
      }

      .dp-trend-summary p,
      .dp-baseline-note p {
        font-size: 0.88rem;
        color: #4e5d59;
      }

      /* TWO COLUMN */
      .dp-two-col {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 18px;
        margin-top: 28px;
      }

      .dp-ind-list {
        margin: 16px 0;
        display: flex;
        flex-direction: column;
        gap: 10px;
      }

      .dp-ind-row {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding-bottom: 8px;
        border-bottom: 1px solid #f1efe9;
        font-size: 0.9rem;
      }

      .dp-ind-val {
        display: flex;
        align-items: center;
        gap: 10px;
      }

      .dp-mini-track {
        width: 72px;
        height: 6px;
        border-radius: 999px;
        background-color: #eeece6;
        overflow: hidden;
      }

      .dp-mini-track div {
        height: 100%;
        background-color: #183f39;
      }

      .dp-priority-pill {
        padding: 4px 11px;
        border-radius: 999px;
        font-size: 0.78rem;
        font-weight: 700;
        background-color: #f3f1ec;
      }

      .dp-priority-pill.immediate {
        background-color: #fee2e2;
        color: #991b1b;
      }
      .dp-priority-pill.priority {
        background-color: #ffedd5;
        color: #9a3412;
      }
      .dp-priority-pill.monitor {
        background-color: #fef3c7;
        color: #92400e;
      }

      .dp-safety-callout {
        margin: 16px 0;
        padding: 14px 16px;
        border-radius: 10px;
        background-color: #fef2f2;
        border: 1px solid #fecaca;
        color: #991b1b;
      }

      .dp-safety-callout strong {
        display: block;
        font-size: 0.92rem;
        margin-bottom: 4px;
      }

      .dp-safety-callout p {
        font-size: 0.86rem;
        line-height: 1.55;
      }

      .dp-safety-copy {
        margin-top: 16px;
      }

      .dp-safety-copy strong {
        display: block;
        font-size: 0.96rem;
        margin-bottom: 5px;
      }

      .dp-safety-copy p {
        font-size: 0.9rem;
        line-height: 1.6;
        color: #4e5d59;
      }

      .dp-muted {
        margin: 16px 0;
        font-size: 0.9rem;
        color: #5c6e69;
      }

      /* ACTIONS */
      .dp-action-rows {
        display: flex;
        flex-direction: column;
        gap: 10px;
        margin-bottom: 18px;
      }

      .dp-action-row {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 12px 14px;
        border-radius: 10px;
        background-color: #faf9f6;
        border: 1px solid #eae7df;
      }

      .dp-step-num {
        width: 28px;
        height: 28px;
        min-width: 28px;
        border-radius: 7px;
        background-color: #e6efe9;
        color: #183f39;
        font-size: 0.78rem;
        font-weight: 700;
        display: flex;
        align-items: center;
        justify-content: center;
      }

      .dp-action-row p {
        font-size: 0.92rem;
        color: #1c2523;
      }

      .dp-action-btns {
        display: flex;
        flex-wrap: wrap;
        gap: 10px;
        padding-top: 16px;
        border-top: 1px solid #eeece6;
      }

      /* HISTORY */
      .dp-history-list {
        background-color: #ffffff;
        border: 1px solid #e3e0d8;
        border-radius: 14px;
        overflow: hidden;
      }

      .dp-history-row {
        display: grid;
        grid-template-columns: 2fr 1fr 1fr 1.2fr;
        align-items: center;
        gap: 10px;
        padding: 14px 18px;
        border-bottom: 1px solid #eeece6;
        font-size: 0.9rem;
      }

      .dp-history-row:last-child {
        border-bottom: none;
      }

      .dp-h-date {
        color: #5c6e69;
        font-size: 0.85rem;
      }

      .dp-h-trend {
        font-weight: 600;
      }
      .dp-h-trend.up {
        color: #b91c1c;
      }
      .dp-h-trend.down {
        color: #183f39;
      }

      .dp-seemore-wrap {
        margin-top: 14px;
        text-align: center;
      }

      /* RESPONSIBLE AI */
      .dp-responsible-box {
        margin-top: 30px;
        padding: 26px 30px;
        border-radius: 16px;
        background-color: #183f39;
        color: #ffffff;
      }

      .dp-responsible-box h3 {
        font-family: "Fraunces", Georgia, serif;
        font-size: 1.28rem;
        color: #ffffff;
        margin: 6px 0 8px;
      }

      .dp-responsible-box p {
        font-size: 0.9rem;
        line-height: 1.65;
        color: #d6e4de;
        max-width: 780px;
      }

      /* STATE CARDS */
      .dp-state-card {
        max-width: 500px;
        margin: 70px auto;
        padding: 38px 26px;
        text-align: center;
        background-color: #ffffff;
        border: 1px solid #e3e0d8;
        border-radius: 18px;
      }

      .dp-pill {
        display: inline-block;
        padding: 5px 12px;
        border-radius: 999px;
        background-color: #e6efe9;
        color: #183f39;
        font-size: 0.74rem;
        font-weight: 700;
        margin-bottom: 12px;
      }

      .dp-state-card h1,
      .dp-state-card h2 {
        font-family: "Fraunces", Georgia, serif;
        margin-bottom: 10px;
      }

      .dp-state-card p {
        color: #4e5d59;
        margin-bottom: 22px;
        line-height: 1.6;
      }

      .dp-state-btns {
        display: flex;
        justify-content: center;
        gap: 10px;
        flex-wrap: wrap;
      }

      .dp-spinner {
        width: 36px;
        height: 36px;
        margin: 0 auto 14px;
        border: 3px solid #e6efe9;
        border-top-color: #183f39;
        border-radius: 50%;
        animation: dpSpin 0.8s linear infinite;
      }

      @keyframes dpSpin {
        to {
          transform: rotate(360deg);
        }
      }

      @media (max-width: 900px) {
        .dp-main-grid,
        .dp-two-col {
          grid-template-columns: 1fr;
        }

        .dp-stat-grid {
          grid-template-columns: repeat(2, 1fr);
        }

        .dp-header {
          flex-direction: column;
        }
      }

      @media (max-width: 600px) {
        .dp-score-area {
          flex-direction: column;
          text-align: center;
        }

        .dp-stat-grid {
          grid-template-columns: 1fr;
        }

        .dp-history-row {
          grid-template-columns: 1fr 1fr;
          gap: 6px;
        }

        .dp-action-btns button {
          width: 100%;
        }
      }
    `}</style>
  );
}
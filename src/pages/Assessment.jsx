import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import { collection, getDocs, limit, query, where } from "firebase/firestore";
import { auth, db } from "../firebase";

const getRiskBand = (score) => {
  const value = Number(score) || 0;
  if (value <= 30) return "Low";
  if (value <= 60) return "Moderate";
  if (value <= 85) return "High";
  return "Critical";
};

const getRiskClass = (risk) => {
  const value = String(risk || "").toLowerCase();
  if (value === "critical") return "critical";
  if (value === "high") return "high";
  if (value === "moderate") return "moderate";
  return "low";
};

const getTrend = (current, previous) => {
  if (previous === null || previous === undefined) {
    return { label: "First Assessment", icon: "•", className: "neutral" };
  }

  const change = Number(current) - Number(previous);

  if (change > 3) {
    return { label: "Worsening", icon: "↗", className: "up" };
  }
  if (change < -3) {
    return { label: "Improving", icon: "↘", className: "down" };
  }
  return { label: "Stable", icon: "→", className: "stable" };
};

const getPrediction = (current, previous) => {
  const score = Number(current) || 0;

  if (score >= 86) {
    return {
      level: "Critical",
      title: "Immediate Review Recommended",
      text: "The current distress indicator is in the Critical range. Human safety review and appropriate support pathways should be prioritized.",
    };
  }

  if (previous !== null && previous !== undefined) {
    const change = score - Number(previous);

    if (change >= 15) {
      return {
        level: "High",
        title: "Significant Escalation Signal",
        text: "The distress score has increased substantially compared with the previous assessment. Timely human review is recommended.",
      };
    }

    if (change >= 8 || score >= 61) {
      return {
        level: "High",
        title: "Elevated Escalation Risk",
        text: "The current score or recent trend indicates elevated distress. Follow-up and appropriate human support are recommended.",
      };
    }

    if (change < -3) {
      return {
        level: "Positive",
        title: "Positive Change Observed",
        text: "The current score has decreased compared with the previous assessment. Continue monitoring to confirm the trend.",
      };
    }
  }

  if (score >= 61) {
    return {
      level: "High",
      title: "Elevated Distress",
      text: "The current assessment indicates elevated distress. Continued monitoring and timely support may be appropriate.",
    };
  }

  return {
    level: "Monitoring",
    title: "Continue Monitoring",
    text: "The available assessment data does not indicate a major escalation. Continue scheduled monitoring and follow-up.",
  };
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

const getDateValue = (record) => {
  if (record?.createdAt?.toMillis) return record.createdAt.toMillis();
  if (record?.createdAt?.seconds) return record.createdAt.seconds * 1000;
  const parsed = new Date(record?.createdAt || 0).getTime();
  return Number.isNaN(parsed) ? 0 : parsed;
};

const getIncidentLabel = (value) => {
  const labels = {
    "Caste-based discrimination": "Caste-based Discrimination",
    "Abuse / Violence": "Abuse / Violence",
    "Threat / Intimidation": "Threat / Intimidation",
    "Social Boycott": "Social Boycott",
    "Sexual Violence": "Sexual Violence",
    "Murder / Grievous Hurt": "Murder / Grievous Hurt",
    "Arson / Property Damage": "Arson / Property Damage",
    Other: "Other",
  };
  return labels[value] || value || "Not specified";
};

const normalizeStatus = (value, fallback = "Pending") => {
  if (!value) return fallback;
  return String(value)
    .replace(/_/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
};

export default function VictimCaseDashboard() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [assessments, setAssessments] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showFullSummary, setShowFullSummary] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const loadCaseData = async () => {
      if (!user) {
        setAssessments([]);
        setAlerts([]);
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");

        const assessmentRef = collection(db, "distressAssessments");
        const assessmentQuery = query(
          assessmentRef,
          where("userId", "==", user.uid),
          limit(50)
        );
        const assessmentSnapshot = await getDocs(assessmentQuery);
        const records = assessmentSnapshot.docs.map((item) => ({
          id: item.id,
          ...item.data(),
        }));
        records.sort((a, b) => getDateValue(b) - getDateValue(a));
        setAssessments(records);

        const alertRef = collection(db, "alerts");
        const alertQuery = query(
          alertRef,
          where("userId", "==", user.uid),
          limit(50)
        );
        const alertSnapshot = await getDocs(alertQuery);
        const alertRecords = alertSnapshot.docs.map((item) => ({
          id: item.id,
          ...item.data(),
        }));
        alertRecords.sort((a, b) => getDateValue(b) - getDateValue(a));
        setAlerts(alertRecords);
      } catch (err) {
        console.error("CASE DASHBOARD ERROR:", err);
        setError("Unable to load case monitoring data. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    loadCaseData();
  }, [user]);

  const latest = assessments[0] || null;
  const previous = assessments[1] || null;

  const currentScore = Number(latest?.score ?? latest?.distressScore) || 0;
  const previousScore =
    previous?.score !== undefined && previous?.score !== null
      ? Number(previous.score)
      : previous?.distressScore !== undefined && previous?.distressScore !== null
      ? Number(previous.distressScore)
      : null;

  const riskBand = getRiskBand(currentScore);
  const riskClass = getRiskClass(riskBand);
  const trend = getTrend(currentScore, previousScore);
  const prediction = getPrediction(currentScore, previousScore);
  const scoreChange =
    previousScore === null ? null : currentScore - previousScore;

  const incidentContext = latest?.incidentContext || {};
  const incidentType =
    incidentContext?.incidentType || latest?.incidentType || "Not specified";
  const facingThreat =
    incidentContext?.facingThreat || latest?.facingThreat || "";
  const feelsUnsafe =
    incidentContext?.feelsUnsafe || latest?.feelsUnsafe || "";
  const description =
    incidentContext?.description ||
    latest?.summary ||
    latest?.description ||
    "No additional incident description was recorded.";

  const safetyFlag =
    latest?.safetyFlag === true ||
    latest?.emergency === true ||
    (facingThreat === "yes" && feelsUnsafe === "yes");

  const safetyPriority = useMemo(() => {
    if (safetyFlag || riskBand === "Critical") return "Immediate";
    if (riskBand === "High") return "Priority";
    if (riskBand === "Moderate") return "Monitor";
    return "Routine";
  }, [safetyFlag, riskBand]);

  const latestAlert = useMemo(() => {
    if (!latest || alerts.length === 0) return null;

    const linkedAlert = alerts.find(
      (alert) => alert.assessmentId === latest.id
    );
    if (linkedAlert) return linkedAlert;

    const sameScoreAlert = alerts.find(
      (alert) =>
        Number(alert.score) === Number(latest.score) &&
        getDateValue(alert) >= getDateValue(latest) - 24 * 60 * 60 * 1000
    );
    return sameScoreAlert || null;
  }, [latest, alerts]);

  const reviewRequired = useMemo(() => {
    if (latest?.reviewRequired !== undefined)
      return latest.reviewRequired === true;
    if (latestAlert?.reviewRequired !== undefined)
      return latestAlert.reviewRequired === true;
    return riskBand === "High" || riskBand === "Critical" || safetyFlag;
  }, [latest, latestAlert, riskBand, safetyFlag]);

  const reviewStatus = useMemo(() => {
    return normalizeStatus(
      latest?.reviewStatus || latestAlert?.reviewStatus,
      reviewRequired ? "Pending" : "Not Required"
    );
  }, [latest, latestAlert, reviewRequired]);

  const supportRecommendation = useMemo(() => {
    return (
      latest?.supportRecommendation ||
      latestAlert?.supportRecommendation ||
      (riskBand === "Critical"
        ? "Immediate human review and appropriate safety/support pathways should be considered."
        : riskBand === "High"
        ? "Human review, timely support and closer follow-up are recommended."
        : safetyFlag
        ? "Safety concern detected. Appropriate human review and protection/support pathway should be considered."
        : riskBand === "Moderate"
        ? "Consider follow-up monitoring and appropriate support review."
        : "Continue periodic monitoring.")
    );
  }, [latest, latestAlert, riskBand, safetyFlag]);

  const supportPath = useMemo(() => {
    return (
      latest?.supportPath ||
      latestAlert?.supportPath ||
      (riskBand === "Critical"
        ? "Emergency Support + Human Review"
        : safetyFlag || riskBand === "High"
        ? "Protection Support + Human Review"
        : riskBand === "Moderate"
        ? "Psychologist / Support Review"
        : "Routine Monitoring")
    );
  }, [latest, latestAlert, riskBand, safetyFlag]);

  const supportStatus = useMemo(() => {
    return normalizeStatus(
      latest?.supportStatus || latestAlert?.supportStatus,
      reviewRequired ? "Recommended" : "Not Required"
    );
  }, [latest, latestAlert, reviewRequired]);

  const followUpRequired = useMemo(() => {
    if (latest?.followUpRequired !== undefined)
      return latest.followUpRequired === true;
    if (latestAlert?.followUpRequired !== undefined)
      return latestAlert.followUpRequired === true;
    return (
      riskBand === "Moderate" ||
      riskBand === "High" ||
      riskBand === "Critical" ||
      safetyFlag
    );
  }, [latest, latestAlert, riskBand, safetyFlag]);

  const followUpStatus = useMemo(() => {
    return normalizeStatus(
      latest?.followUpStatus || latestAlert?.followUpStatus,
      followUpRequired
        ? assessments.length > 1
          ? "In Progress"
          : "Pending"
        : "Not Required"
    );
  }, [latest, latestAlert, followUpRequired, assessments.length]);

  const alertStatus = useMemo(() => {
    return normalizeStatus(
      latestAlert?.status,
      latestAlert ? "New" : reviewRequired ? "Recommended" : "No Alert"
    );
  }, [latestAlert, reviewRequired]);

  const caseId = useMemo(() => {
    if (latest?.caseId) return latest.caseId;
    if (latest?.incidentContext?.caseId) return latest.incidentContext.caseId;
    if (latest?.id) return `SWP-${latest.id.slice(0, 8).toUpperCase()}`;
    if (user?.uid) return `SWP-${user.uid.slice(0, 8).toUpperCase()}`;
    return "SWP-PENDING";
  }, [latest, user]);

  const interventionStatus = useMemo(() => {
    if (!latest) return "Not started";
    if (latest.interventionStatus || latest.supportStatus) {
      return latest.interventionStatus || latest.supportStatus;
    }
    if (riskBand === "Critical") return "Immediate review recommended";
    if (riskBand === "High") return "Priority follow-up recommended";
    if (riskBand === "Moderate") return "Monitoring and support";
    return "Regular monitoring";
  }, [latest, riskBand]);

  if (authLoading || loading) {
    return (
      <div className="vcd-page">
        <div className="vcd-state-card">
          <div className="vcd-spinner" />
          <p>
            {authLoading
              ? "Verifying session..."
              : "Loading case monitoring records..."}
          </p>
        </div>
        <DashboardStyles />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="vcd-page">
        <div className="vcd-state-card">
          <span className="vcd-pill">PROTECTED ACCESS</span>
          <h1>Login Required</h1>
          <p>
            Please sign in to access your case monitoring dashboard and
            longitudinal distress records.
          </p>
          <button
            className="vcd-btn-primary"
            onClick={() => navigate("/login")}
          >
            Sign in to Continue →
          </button>
        </div>
        <DashboardStyles />
      </div>
    );
  }

  const isLongDescription = description.length > 180;
  const visibleDescription =
    isLongDescription && !showFullSummary
      ? `${description.slice(0, 180)}...`
      : description;

  return (
    <div className="vcd-page">
      <div className="vcd-container">
        {/* ================= HEADER ================= */}
        <header className="vcd-header">
          <div>
            <span className="vcd-eyebrow">
              SWASTPROVA &bull; PS-94 CASE MONITORING
            </span>
            <h1>Victim Case Dashboard</h1>
            <p>
              Consolidated view of distress monitoring, incident context, risk
              trends, and human-in-the-loop support pathways.
            </p>
          </div>

          <div className="vcd-header-actions">
            <button
              className="vcd-btn-secondary"
              onClick={() => navigate("/progress")}
            >
              ← Progress
            </button>
            <button
              className="vcd-btn-primary"
              onClick={() => navigate("/assessment")}
            >
              + New Assessment
            </button>
          </div>
        </header>

        {error && (
          <div className="vcd-error" role="alert">
            <strong>Unable to load monitoring data:</strong> {error}
          </div>
        )}

        {!latest ? (
          <div className="vcd-state-card">
            <span className="vcd-pill">NO RECORDS YET</span>
            <h2>No Case Monitoring Data</h2>
            <p>
              Complete an assessment first. Your assessment result will
              generate the monitoring record displayed on this dashboard.
            </p>
            <button
              className="vcd-btn-primary"
              onClick={() => navigate("/assessment")}
            >
              Start Assessment →
            </button>
          </div>
        ) : (
          <>
            {/* ================= CASE ID BAR ================= */}
            <section className="vcd-case-bar">
              <div className="vcd-case-id">
                <span>CASE REFERENCE ID</span>
                <strong>{caseId}</strong>
              </div>

              <div className="vcd-case-meta">
                <div>
                  <span>Last Assessment</span>
                  <strong>{formatDate(latest.createdAt)}</strong>
                </div>

                <div>
                  <span>Monitoring Records</span>
                  <strong>{assessments.length}</strong>
                </div>

                <div>
                  <span>Safety Priority</span>
                  <strong
                    className={`vcd-priority ${safetyPriority.toLowerCase()}`}
                  >
                    {safetyPriority}
                  </strong>
                </div>
              </div>
            </section>

            {/* ================= TOP OVERVIEW ================= */}
            <section className="vcd-overview-grid">
              {/* CURRENT DISTRESS */}
              <div className="vcd-card">
                <div className="vcd-card-head">
                  <div>
                    <span className="vcd-kicker">CURRENT STATUS</span>
                    <h2>Current Distress</h2>
                  </div>
                  <span className="vcd-active-pill">
                    <i /> Active Monitoring
                  </span>
                </div>

                <div className="vcd-risk-main">
                  <div className={`vcd-score-ring ${riskClass}`}>
                    {currentScore}
                    <small>/100</small>
                  </div>

                  <div>
                    <span className={`vcd-risk-pill ${riskClass}`}>
                      {riskBand} Risk
                    </span>
                    <h3>{riskBand} Distress Range</h3>
                    <p>
                      Calculated from your latest assessment score and
                      configured monitoring thresholds.
                    </p>
                  </div>
                </div>

                <div className="vcd-scale-track">
                  <div
                    className={`vcd-scale-fill ${riskClass}`}
                    style={{
                      width: `${Math.min(100, Math.max(3, currentScore))}%`,
                    }}
                  />
                </div>

                <div className="vcd-scale-labels">
                  <span>Low (0–30)</span>
                  <span>Moderate (31–60)</span>
                  <span>High (61–85)</span>
                  <span>Critical (86+)</span>
                </div>
              </div>

              {/* LONGITUDINAL TREND */}
              <div className="vcd-card">
                <div className="vcd-card-head">
                  <div>
                    <span className="vcd-kicker">LONGITUDINAL TREND</span>
                    <h2>Change Over Time</h2>
                  </div>
                  <span className={`vcd-trend-badge ${trend.className}`}>
                    {trend.icon} {trend.label}
                  </span>
                </div>

                <div className="vcd-trend-delta">
                  {scoreChange === null
                    ? "—"
                    : `${scoreChange > 0 ? "+" : ""}${scoreChange}`}
                </div>

                <div className="vcd-compare-box">
                  <div>
                    <span>Previous Score</span>
                    <strong>
                      {previousScore === null ? "—" : previousScore}
                    </strong>
                  </div>
                  <span className="vcd-compare-arrow">→</span>
                  <div>
                    <span>Current Score</span>
                    <strong>{currentScore}</strong>
                  </div>
                </div>

                <p className="vcd-muted-note">
                  {previousScore === null
                    ? "Future follow-up assessments will build a longitudinal comparison trend."
                    : trend.label === "Worsening"
                    ? "Score has increased compared to your previous recorded assessment."
                    : trend.label === "Improving"
                    ? "Score has decreased compared to your previous recorded assessment."
                    : "Distress indicators remain relatively stable."}
                </p>
              </div>
            </section>

            {/* ================= INCIDENT CONTEXT ================= */}
            <section className="vcd-section">
              <div className="vcd-sec-head">
                <div>
                  <span className="vcd-kicker">DOMAIN CONTEXT</span>
                  <h2>Incident Context</h2>
                </div>
                <span className="vcd-tag-subtle">Assessment Record</span>
              </div>

              <div className="vcd-context-card">
                <div className="vcd-context-top">
                  <div className="vcd-context-cell">
                    <span>Incident Type</span>
                    <strong>{getIncidentLabel(incidentType)}</strong>
                  </div>

                  <div className="vcd-context-cell">
                    <span>Threat Reported</span>
                    <strong>
                      {facingThreat
                        ? facingThreat === "yes"
                          ? "Yes"
                          : "No"
                        : "Not recorded"}
                    </strong>
                  </div>

                  <div className="vcd-context-cell">
                    <span>Feels Unsafe</span>
                    <strong>
                      {feelsUnsafe
                        ? feelsUnsafe === "yes"
                          ? "Yes"
                          : "No"
                        : "Not recorded"}
                    </strong>
                  </div>
                </div>

                <div className="vcd-context-summary">
                  <span>Situation Summary</span>
                  <p>{visibleDescription}</p>
                  {isLongDescription && (
                    <button
                      type="button"
                      className="vcd-seemore-link"
                      onClick={() => setShowFullSummary((prev) => !prev)}
                    >
                      {showFullSummary ? "Show less −" : "See more +"}
                    </button>
                  )}
                </div>
              </div>
            </section>

            {/* ================= EARLY WARNING PREDICTION ================= */}
            <section className="vcd-section">
              <div className="vcd-sec-head">
                <div>
                  <span className="vcd-kicker">EARLY WARNING</span>
                  <h2>Distress Escalation Prediction</h2>
                </div>
                <button
                  className="vcd-text-action"
                  onClick={() => navigate("/distress-prediction")}
                >
                  View Detailed Analysis →
                </button>
              </div>

              <div
                className={`vcd-prediction-card ${getRiskClass(
                  prediction.level
                )}`}
              >
                <div className="vcd-prediction-copy">
                  <span className="vcd-kicker">PREDICTION SIGNAL</span>
                  <h3>{prediction.title}</h3>
                  <p>{prediction.text}</p>
                </div>

                <div className="vcd-prediction-pill">
                  <span>Signal Level</span>
                  <strong>{prediction.level}</strong>
                </div>
              </div>

              <p className="vcd-disclaimer-strip">
                Note: This early-warning signal is generated from assessment
                trends and is not a clinical diagnosis. Human review remains
                essential.
              </p>
            </section>

            {/* ================= HUMAN REVIEW WORKFLOW ================= */}
            <section className="vcd-section">
              <div className="vcd-sec-head">
                <div>
                  <span className="vcd-kicker">
                    HUMAN-IN-THE-LOOP WORKFLOW
                  </span>
                  <h2>Human Review &amp; Support Pathway</h2>
                </div>
                <span
                  className={`vcd-status-pill ${
                    reviewRequired ? "alert" : "ok"
                  }`}
                >
                  {reviewRequired ? "Review Required" : "Routine Monitoring"}
                </span>
              </div>

              <div className="vcd-workflow-list">
                {/* STEP 01 */}
                <div className="vcd-wf-row">
                  <div className="vcd-wf-num">01</div>
                  <div className="vcd-wf-body">
                    <div className="vcd-wf-top">
                      <div>
                        <span className="vcd-kicker">HUMAN REVIEW</span>
                        <h3>Review Status</h3>
                      </div>
                      <span
                        className={`vcd-wf-badge ${
                          reviewRequired ? "pending" : "neutral"
                        }`}
                      >
                        {reviewStatus}
                      </span>
                    </div>

                    <p>
                      {reviewRequired
                        ? "This assessment generated a signal that warrants review by a qualified human professional or authorized support team."
                        : "No immediate human review is required based on current monitoring records."}
                    </p>

                    <div className="vcd-wf-meta">
                      <span>
                        Review Required:{" "}
                        <strong>{reviewRequired ? "Yes" : "No"}</strong>
                      </span>
                      <span>
                        Alert Status: <strong>{alertStatus}</strong>
                      </span>
                    </div>
                  </div>
                </div>

                {/* STEP 02 */}
                <div className="vcd-wf-row">
                  <div className="vcd-wf-num">02</div>
                  <div className="vcd-wf-body">
                    <div className="vcd-wf-top">
                      <div>
                        <span className="vcd-kicker">
                          SUPPORT RECOMMENDATION
                        </span>
                        <h3>Recommended Next Step</h3>
                      </div>
                      <span className="vcd-wf-badge info">{supportStatus}</span>
                    </div>

                    <div className="vcd-rec-box">
                      <p>{supportRecommendation}</p>
                      <small>
                        Recommended Support Path: <strong>{supportPath}</strong>
                      </small>
                    </div>
                  </div>
                </div>

                {/* STEP 03 */}
                <div className="vcd-wf-row last">
                  <div className="vcd-wf-num">03</div>
                  <div className="vcd-wf-body">
                    <div className="vcd-wf-top">
                      <div>
                        <span className="vcd-kicker">FOLLOW-UP</span>
                        <h3>Follow-up Assessment</h3>
                      </div>
                      <span
                        className={`vcd-wf-badge ${
                          followUpRequired ? "warn" : "neutral"
                        }`}
                      >
                        {followUpStatus}
                      </span>
                    </div>

                    <p>
                      {followUpRequired
                        ? "A follow-up assessment is recommended so current indicators can be compared against earlier records."
                        : "No immediate follow-up required. Continue periodic check-ins."}
                    </p>

                    <div className="vcd-wf-actions">
                      {followUpRequired && (
                        <button
                          className="vcd-btn-primary"
                          onClick={() => navigate("/assessment")}
                        >
                          Start Follow-up →
                        </button>
                      )}
                      <button
                        className="vcd-btn-secondary"
                        onClick={() => navigate("/progress")}
                      >
                        View History
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {latestAlert && (
                <div className="vcd-alert-link-card">
                  <div>
                    <span className="vcd-kicker">
                      ASSESSMENT → ALERT CONNECTION
                    </span>
                    <h3>Monitoring alert linked to current assessment</h3>
                    <p>
                      This alert carries the human-review, support, and
                      follow-up recommendations generated from your latest
                      assessment.
                    </p>
                  </div>
                  <div className="vcd-alert-ids">
                    <span>
                      Alert ID: <strong>{latestAlert.id}</strong>
                    </span>
                    <span>
                      Assessment ID:{" "}
                      <strong>
                        {latestAlert.assessmentId || latest.id}
                      </strong>
                    </span>
                  </div>
                </div>
              )}
            </section>

            {/* ================= SAFETY & INTERVENTION ================= */}
            <section className="vcd-two-col">
              {/* SAFETY STATUS */}
              <div className="vcd-card">
                <div className="vcd-card-head">
                  <div>
                    <span className="vcd-kicker">SAFETY REVIEW</span>
                    <h2>Safety Status</h2>
                  </div>
                  <span
                    className={`vcd-priority-tag ${safetyPriority.toLowerCase()}`}
                  >
                    {safetyPriority} Priority
                  </span>
                </div>

                {safetyFlag ? (
                  <div className="vcd-callout danger">
                    <strong>Safety indicator detected</strong>
                    <p>
                      Threat or unsafe conditions were reported. Please review
                      protection and emergency support resources below.
                    </p>
                  </div>
                ) : (
                  <div className="vcd-callout safe">
                    <strong>No immediate safety flag recorded</strong>
                    <p>
                      Continue periodic monitoring and update your check-in if
                      your situation changes.
                    </p>
                  </div>
                )}

                <div className="vcd-card-btns">
                  {(safetyFlag ||
                    riskBand === "High" ||
                    riskBand === "Critical") && (
                    <button
                      className="vcd-btn-secondary"
                      onClick={() => navigate("/protection-support")}
                    >
                      Protection Support →
                    </button>
                  )}

                  {riskBand === "Critical" && (
                    <button
                      className="vcd-btn-danger"
                      onClick={() => navigate("/emergency-support")}
                    >
                      Emergency Support →
                    </button>
                  )}
                </div>
              </div>

              {/* INTERVENTION STATUS */}
              <div className="vcd-card">
                <div className="vcd-card-head">
                  <div>
                    <span className="vcd-kicker">SUPPORT PATHWAY</span>
                    <h2>Intervention Status</h2>
                  </div>
                </div>

                <div className="vcd-intervention-banner">
                  <strong>{interventionStatus}</strong>
                  <p>
                    Support recommendations are reviewed alongside qualified
                    professionals.
                  </p>
                </div>

                <div className="vcd-card-btns">
                  <button
                    className="vcd-btn-primary"
                    onClick={() => navigate("/psychologists")}
                  >
                    Talk to Psychologist →
                  </button>
                  <button
                    className="vcd-btn-secondary"
                    onClick={() => navigate("/livechat")}
                  >
                    Open Swastprova AI
                  </button>
                </div>
              </div>
            </section>
          </>
        )}
      </div>

      <DashboardStyles />
    </div>
  );
}

function DashboardStyles() {
  return (
    <style>{`
      .vcd-page {
        min-height: calc(100vh - 70px);
        background-color: #faf9f6;
        color: #1c2523;
        padding: 40px 20px 76px;
      }

      .vcd-container {
        max-width: 1120px;
        margin: 0 auto;
      }

      .vcd-header {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        flex-wrap: wrap;
        gap: 20px;
        margin-bottom: 28px;
      }

      .vcd-eyebrow,
      .vcd-kicker {
        display: block;
        font-size: 0.72rem;
        font-weight: 700;
        letter-spacing: 0.08em;
        color: #183f39;
        text-transform: uppercase;
        margin-bottom: 6px;
      }

      .vcd-header h1 {
        font-family: "Fraunces", Georgia, serif;
        font-size: clamp(1.9rem, 3.8vw, 2.65rem);
        margin-bottom: 8px;
      }

      .vcd-header p {
        max-width: 640px;
        font-size: 0.96rem;
        line-height: 1.65;
        color: #4e5d59;
      }

      .vcd-header-actions,
      .vcd-card-btns,
      .vcd-wf-actions {
        display: flex;
        flex-wrap: wrap;
        gap: 10px;
      }

      .vcd-btn-primary,
      .vcd-btn-secondary,
      .vcd-btn-danger {
        padding: 11px 18px;
        border-radius: 10px;
        font-size: 0.9rem;
        font-weight: 600;
        cursor: pointer;
        white-space: nowrap;
      }

      .vcd-btn-primary {
        border: 1.5px solid #183f39;
        background-color: #183f39;
        color: #ffffff;
      }

      .vcd-btn-secondary {
        border: 1px solid #cbd5cf;
        background-color: #ffffff;
        color: #183f39;
      }

      .vcd-btn-danger {
        border: none;
        background-color: #b91c1c;
        color: #ffffff;
      }

      .vcd-state-card {
        max-width: 560px;
        margin: 60px auto;
        background: #ffffff;
        border: 1px solid #e3e0d8;
        border-radius: 16px;
        padding: 40px 28px;
        text-align: center;
      }

      .vcd-state-card h1,
      .vcd-state-card h2 {
        font-family: "Fraunces", Georgia, serif;
        margin: 12px 0 8px;
      }

      .vcd-state-card p {
        color: #5c6e69;
        font-size: 0.94rem;
        margin-bottom: 20px;
      }

      .vcd-pill {
        display: inline-block;
        padding: 5px 12px;
        border-radius: 999px;
        background: #e6efe9;
        color: #183f39;
        font-size: 0.72rem;
        font-weight: 700;
        letter-spacing: 0.08em;
      }

      .vcd-spinner {
        width: 34px;
        height: 34px;
        margin: 0 auto 14px;
        border: 3px solid #e6efe9;
        border-top-color: #183f39;
        border-radius: 50%;
        animation: vcdSpin 0.8s linear infinite;
      }

      @keyframes vcdSpin {
        to { transform: rotate(360deg); }
      }

      .vcd-error {
        padding: 14px 16px;
        border-radius: 12px;
        background: #fef2f2;
        border: 1px solid #fecaca;
        color: #b91c1c;
        margin-bottom: 20px;
        font-size: 0.92rem;
      }

      .vcd-case-bar {
        display: flex;
        justify-content: space-between;
        align-items: center;
        flex-wrap: wrap;
        gap: 20px;
        padding: 20px 24px;
        background: #183f39;
        color: #ffffff;
        border-radius: 16px;
        margin-bottom: 24px;
      }

      .vcd-case-id span,
      .vcd-case-meta span {
        display: block;
        font-size: 0.72rem;
        letter-spacing: 0.08em;
        opacity: 0.8;
        margin-bottom: 3px;
      }

      .vcd-case-id strong {
        font-family: "Fraunces", Georgia, serif;
        font-size: 1.45rem;
      }

      .vcd-case-meta {
        display: flex;
        flex-wrap: wrap;
        gap: 24px;
      }

      .vcd-priority.immediate { color: #fca5a5; }
      .vcd-priority.priority { color: #fdba74; }
      .vcd-priority.monitor { color: #fde68a; }
      .vcd-priority.routine { color: #86efac; }

      .vcd-overview-grid,
      .vcd-two-col {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 20px;
        margin-bottom: 28px;
      }

      .vcd-card {
        background: #ffffff;
        border: 1px solid #e3e0d8;
        border-radius: 16px;
        padding: 24px;
      }

      .vcd-card-head,
      .vcd-sec-head {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        flex-wrap: wrap;
        gap: 12px;
        margin-bottom: 18px;
      }

      .vcd-card-head h2,
      .vcd-sec-head h2 {
        font-family: "Fraunces", Georgia, serif;
        font-size: 1.35rem;
      }

      .vcd-active-pill {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 5px 11px;
        border-radius: 999px;
        background: #e6efe9;
        color: #183f39;
        font-size: 0.78rem;
        font-weight: 700;
      }

      .vcd-active-pill i {
        width: 7px;
        height: 7px;
        border-radius: 50%;
        background: #15803d;
      }

      .vcd-risk-main {
        display: flex;
        align-items: center;
        gap: 18px;
        margin-bottom: 18px;
      }

      .vcd-score-ring {
        width: 84px;
        height: 84px;
        min-width: 84px;
        border-radius: 50%;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        font-family: "Fraunces", Georgia, serif;
        font-size: 1.75rem;
        font-weight: 700;
        border: 5px solid #e6efe9;
        color: #183f39;
      }

      .vcd-score-ring small {
        font-size: 0.72rem;
        opacity: 0.7;
      }

      .vcd-score-ring.moderate { border-color: #fde68a; color: #92400e; }
      .vcd-score-ring.high { border-color: #fdba74; color: #9a3412; }
      .vcd-score-ring.critical { border-color: #fca5a5; color: #991b1b; }

      .vcd-risk-pill {
        display: inline-block;
        padding: 3px 10px;
        border-radius: 999px;
        font-size: 0.76rem;
        font-weight: 700;
        margin-bottom: 6px;
        background: #e6efe9;
        color: #183f39;
      }

      .vcd-risk-pill.moderate { background: #fef3c7; color: #92400e; }
      .vcd-risk-pill.high { background: #ffedd5; color: #9a3412; }
      .vcd-risk-pill.critical { background: #fee2e2; color: #991b1b; }

      .vcd-scale-track {
        height: 8px;
        border-radius: 999px;
        background: #eeece6;
        overflow: hidden;
        margin-bottom: 8px;
      }

      .vcd-scale-fill {
        height: 100%;
        border-radius: 999px;
        background: #183f39;
      }

      .vcd-scale-fill.moderate { background: #d97706; }
      .vcd-scale-fill.high { background: #ea580c; }
      .vcd-scale-fill.critical { background: #b91c1c; }

      .vcd-scale-labels {
        display: flex;
        justify-content: space-between;
        font-size: 0.74rem;
        color: #5c6e69;
      }

      .vcd-trend-badge {
        padding: 5px 11px;
        border-radius: 999px;
        font-size: 0.78rem;
        font-weight: 700;
        background: #f3f1ec;
        color: #4e5d59;
      }

      .vcd-trend-badge.up { background: #fee2e2; color: #991b1b; }
      .vcd-trend-badge.down { background: #e6efe9; color: #183f39; }

      .vcd-trend-delta {
        font-family: "Fraunces", Georgia, serif;
        font-size: 2.3rem;
        font-weight: 700;
        color: #183f39;
        margin-bottom: 12px;
      }

      .vcd-compare-box {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 12px 16px;
        border-radius: 12px;
        background: #faf9f6;
        border: 1px solid #eae7df;
        margin-bottom: 12px;
      }

      .vcd-compare-box span {
        display: block;
        font-size: 0.74rem;
        color: #5c6e69;
      }

      .vcd-muted-note {
        font-size: 0.88rem;
        color: #5c6e69;
        line-height: 1.55;
      }

      .vcd-section {
        margin-bottom: 28px;
      }

      .vcd-tag-subtle {
        padding: 4px 10px;
        border-radius: 8px;
        background: #f3f1ec;
        color: #5c6e69;
        font-size: 0.78rem;
        font-weight: 600;
      }

      .vcd-context-card {
        background: #ffffff;
        border: 1px solid #e3e0d8;
        border-radius: 16px;
        padding: 22px 24px;
      }

      .vcd-context-top {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 14px;
        margin-bottom: 16px;
      }

      .vcd-context-cell,
      .vcd-context-summary {
        background: #faf9f6;
        border: 1px solid #eae7df;
        border-radius: 10px;
        padding: 12px 14px;
      }

      .vcd-context-cell span,
      .vcd-context-summary span {
        display: block;
        font-size: 0.72rem;
        font-weight: 700;
        text-transform: uppercase;
        color: #5c6e69;
        margin-bottom: 4px;
      }

      .vcd-seemore-link,
      .vcd-text-action {
        background: transparent;
        border: none;
        color: #183f39;
        font-weight: 700;
        font-size: 0.86rem;
        cursor: pointer;
        padding: 4px 0;
      }

      .vcd-prediction-card {
        display: flex;
        justify-content: space-between;
        align-items: center;
        flex-wrap: wrap;
        gap: 20px;
        padding: 22px 24px;
        border-radius: 16px;
        background: #e6efe9;
        border: 1px solid #c3d9ce;
        margin-bottom: 10px;
      }

      .vcd-prediction-card.high { background: #fff7ed; border-color: #fed7aa; }
      .vcd-prediction-card.critical { background: #fef2f2; border-color: #fecaca; }

      .vcd-prediction-pill {
        padding: 10px 18px;
        border-radius: 12px;
        background: #ffffff;
        text-align: center;
        min-width: 120px;
      }

      .vcd-prediction-pill span {
        display: block;
        font-size: 0.72rem;
        color: #5c6e69;
      }

      .vcd-disclaimer-strip {
        font-size: 0.82rem;
        color: #5c6e69;
      }

      .vcd-status-pill {
        padding: 5px 12px;
        border-radius: 999px;
        font-size: 0.78rem;
        font-weight: 700;
      }

      .vcd-status-pill.alert { background: #fee2e2; color: #991b1b; }
      .vcd-status-pill.ok { background: #e6efe9; color: #183f39; }

      .vcd-workflow-list {
        background: #ffffff;
        border: 1px solid #e3e0d8;
        border-radius: 16px;
        overflow: hidden;
      }

      .vcd-wf-row {
        display: flex;
        gap: 18px;
        padding: 22px 24px;
        border-bottom: 1px solid #eae7df;
      }

      .vcd-wf-row.last { border-bottom: none; }

      .vcd-wf-num {
        width: 36px;
        height: 36px;
        min-width: 36px;
        border-radius: 10px;
        background: #e6efe9;
        color: #183f39;
        font-weight: 700;
        display: flex;
        align-items: center;
        justify-content: center;
      }

      .vcd-wf-body { flex: 1; }

      .vcd-wf-top {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        gap: 12px;
        margin-bottom: 8px;
      }

      .vcd-wf-badge {
        padding: 4px 10px;
        border-radius: 999px;
        font-size: 0.74rem;
        font-weight: 700;
        background: #f3f1ec;
        color: #4e5d59;
      }

      .vcd-wf-badge.pending,
      .vcd-wf-badge.warn { background: #fef3c7; color: #92400e; }
      .vcd-wf-badge.info { background: #e6efe9; color: #183f39; }

      .vcd-wf-meta {
        display: flex;
        flex-wrap: wrap;
        gap: 18px;
        margin-top: 10px;
        font-size: 0.86rem;
        color: #4e5d59;
      }

      .vcd-rec-box {
        background: #faf9f6;
        border: 1px solid #eae7df;
        border-radius: 10px;
        padding: 12px 14px;
      }

      .vcd-rec-box small {
        display: block;
        margin-top: 6px;
        color: #5c6e69;
      }

      .vcd-alert-link-card {
        margin-top: 16px;
        padding: 18px 22px;
        border-radius: 14px;
        background: #fffdf7;
        border: 1px solid #ead7a7;
        display: flex;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 16px;
      }

      .vcd-alert-ids span {
        display: block;
        font-size: 0.82rem;
        color: #4e5d59;
        margin-bottom: 4px;
      }

      .vcd-callout {
        padding: 14px 16px;
        border-radius: 12px;
        margin-bottom: 16px;
      }

      .vcd-callout.danger { background: #fef2f2; border: 1px solid #fecaca; color: #991b1b; }
      .vcd-callout.safe { background: #e6efe9; border: 1px solid #c3d9ce; color: #183f39; }

      .vcd-intervention-banner {
        padding: 16px;
        border-radius: 12px;
        background: #faf9f6;
        border: 1px solid #eae7df;
        margin-bottom: 16px;
      }

      .vcd-priority-tag {
        padding: 4px 10px;
        border-radius: 999px;
        font-size: 0.74rem;
        font-weight: 700;
        background: #e6efe9;
        color: #183f39;
      }

      .vcd-priority-tag.immediate { background: #fee2e2; color: #991b1b; }
      .vcd-priority-tag.priority { background: #ffedd5; color: #9a3412; }

      @media (max-width: 820px) {
        .vcd-overview-grid,
        .vcd-two-col,
        .vcd-context-top {
          grid-template-columns: 1fr;
        }
      }
    `}</style>
  );
}

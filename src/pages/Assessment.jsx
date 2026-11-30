import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  addDoc,
  collection,
  getDocs,
  query,
  serverTimestamp,
  where,
} from "firebase/firestore";
import { auth, db } from "../firebase";

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "https://swastprova-2.onrender.com";

const initialScstForm = {
  relatedIncident: "",
  incidentType: "",
  facingThreat: "",
  feelsUnsafe: "",
  description: "",
};

const initialPersonalForm = {
  situation: "",
};

const incidentTypes = [
  "Caste-based discrimination",
  "Abuse / Violence",
  "Threat / Intimidation",
  "Social Boycott",
  "Sexual Violence",
  "Murder / Grievous Hurt",
  "Arson / Property Damage",
  "Other",
];

export default function Assessment() {
  const navigate = useNavigate();

  const [activeSection, setActiveSection] = useState(null);
  const [scstForm, setScstForm] = useState(initialScstForm);
  const [personalForm, setPersonalForm] = useState(initialPersonalForm);

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [monitoringRecord, setMonitoringRecord] = useState(null);

  /* =========================
     RISK HELPERS
  ========================= */
  const getDistressBand = (score) => {
    const numericScore = Number(score);
    if (Number.isNaN(numericScore)) return "Unknown";
    if (numericScore <= 30) return "Low";
    if (numericScore <= 60) return "Moderate";
    if (numericScore <= 85) return "High";
    return "Critical";
  };

  const getTrend = (previousScore, currentScore) => {
    if (
      previousScore === null ||
      previousScore === undefined ||
      Number.isNaN(Number(previousScore))
    ) {
      return {
        label: "Baseline",
        direction: "baseline",
        change: null,
        description: "No previous assessment is available for comparison.",
      };
    }

    const previous = Number(previousScore);
    const current = Number(currentScore);
    const change = current - previous;

    if (change >= 5) {
      return {
        label: "Worsening",
        direction: "up",
        change,
        description:
          "The current distress score is higher than the previous assessment.",
      };
    }

    if (change <= -5) {
      return {
        label: "Improving",
        direction: "down",
        change,
        description:
          "The current distress score is lower than the previous assessment.",
      };
    }

    return {
      label: "Stable",
      direction: "stable",
      change,
      description:
        "The current distress score is relatively close to the previous assessment.",
    };
  };

  const getPrediction = (score, trend, emergency) => {
    const numericScore = Number(score);

    if (emergency || numericScore >= 86) {
      return {
        level: "Critical Monitoring Priority",
        message:
          "Current indicators suggest that immediate human review and appropriate safety/support pathways should be considered.",
      };
    }

    if (trend.label === "Worsening" && numericScore >= 61) {
      return {
        level: "Elevated Escalation Risk",
        message:
          "The distress level is elevated and the recent trend is worsening. Closer human follow-up is recommended.",
      };
    }

    if (trend.label === "Worsening") {
      return {
        level: "Possible Escalation",
        message:
          "The recent distress trend is worsening. Continued monitoring and support follow-up are recommended.",
      };
    }

    if (numericScore >= 61) {
      return {
        level: "High Monitoring Priority",
        message:
          "The current distress level is elevated. Timely human review and closer follow-up are recommended.",
      };
    }

    if (numericScore >= 31) {
      return {
        level: "Continued Monitoring",
        message:
          "Periodic reassessment and appropriate support follow-up are recommended.",
      };
    }

    return {
      level: "Routine Monitoring",
      message:
        "Continue periodic monitoring and use available support resources when needed.",
    };
  };

  /* =========================
     SUPPORT / REVIEW WORKFLOW
  ========================= */
  const getSupportRecommendation = ({
    riskBand,
    safetyFlag,
    safetyPriority,
  }) => {
    if (safetyFlag || riskBand === "Critical") {
      return {
        reviewRequired: true,
        reviewStatus: "Pending",
        supportRecommendation:
          "Immediate human review and appropriate safety/support pathway should be considered.",
        supportPath: safetyFlag
          ? "Protection Support / Emergency Support"
          : "Emergency Support / Psychologist",
        followUpRequired: true,
        followUpStatus: "Pending",
        priority:
          safetyPriority || (riskBand === "Critical" ? "Critical" : "High"),
      };
    }

    if (riskBand === "High") {
      return {
        reviewRequired: true,
        reviewStatus: "Pending",
        supportRecommendation:
          "Timely human review and closer support follow-up are recommended.",
        supportPath: "Psychologist / Protection Support",
        followUpRequired: true,
        followUpStatus: "Pending",
        priority: safetyPriority || "High",
      };
    }

    if (riskBand === "Moderate") {
      return {
        reviewRequired: true,
        reviewStatus: "Pending",
        supportRecommendation:
          "Support review and periodic follow-up are recommended.",
        supportPath: "Psychologist / Mentorship",
        followUpRequired: true,
        followUpStatus: "Pending",
        priority: safetyPriority || "Moderate",
      };
    }

    return {
      reviewRequired: false,
      reviewStatus: "Not Required",
      supportRecommendation: "Continue periodic monitoring.",
      supportPath: "Routine Monitoring",
      followUpRequired: true,
      followUpStatus: "Scheduled",
      priority: safetyPriority || "Normal",
    };
  };

  /* =========================
     PREVIOUS ASSESSMENT
  ========================= */
  const getPreviousAssessment = async (userId) => {
    if (!userId) return null;

    try {
      const q = query(
        collection(db, "distressAssessments"),
        where("userId", "==", userId)
      );

      const snapshot = await getDocs(q);
      if (snapshot.empty) return null;

      const assessments = snapshot.docs.map((doc) => {
        const data = doc.data();
        let createdTime = 0;

        if (data.createdAt?.toMillis) {
          createdTime = data.createdAt.toMillis();
        } else if (data.createdAt?.seconds) {
          createdTime = data.createdAt.seconds * 1000;
        } else if (data.timestamp) {
          createdTime = new Date(data.timestamp).getTime();
        }

        return {
          id: doc.id,
          ...data,
          _createdTime: createdTime,
        };
      });

      assessments.sort(
        (a, b) => Number(b._createdTime) - Number(a._createdTime)
      );

      return assessments[0] || null;
    } catch (err) {
      console.error("Previous assessment error:", err);
      return null;
    }
  };

  /* =========================
     CREATE ALERT
  ========================= */
  const createRiskAlert = async ({
    userId,
    assessmentId,
    score,
    riskBand,
    safetyFlag,
    safetyPriority,
    reason,
    recommendedAction,
    supportRecommendation,
  }) => {
    if (!userId) return null;

    try {
      const alertType =
        riskBand === "Critical"
          ? "CRITICAL_RISK"
          : riskBand === "High"
          ? "HIGH_RISK"
          : safetyFlag
          ? "SAFETY_ALERT"
          : "MONITORING_ALERT";

      const reviewRequired =
        riskBand === "High" || riskBand === "Critical" || safetyFlag;

      const followUpRequired = riskBand !== "Low" || safetyFlag;

      const alertRef = await addDoc(collection(db, "alerts"), {
        userId,
        assessmentId: assessmentId || null,
        score: Number(score),
        riskLevel: riskBand,
        alertType,
        safetyFlag: Boolean(safetyFlag),
        safetyPriority: safetyPriority || "Normal",
        reason: reason || "Assessment result requires monitoring/review.",
        recommendedAction:
          recommendedAction ||
          "Human review and appropriate support follow-up.",
        reviewRequired,
        reviewStatus: reviewRequired ? "Pending" : "Not Required",
        supportRecommendation:
          supportRecommendation ||
          recommendedAction ||
          "Continue periodic monitoring.",
        supportStatus: reviewRequired ? "Recommended" : "Routine",
        followUpRequired,
        followUpStatus: followUpRequired ? "Pending" : "Not Required",
        status: "New",
        createdAt: serverTimestamp(),
        reviewedBy: null,
        reviewedAt: null,
        supportProvidedBy: null,
        supportProvidedAt: null,
        followUpCompletedAt: null,
      });

      return alertRef.id;
    } catch (err) {
      console.error("Risk alert creation error:", err);
      return null;
    }
  };

  /* =========================
     DYNAMIC MONITORING
  ========================= */
  const createDynamicMonitoringRecord = async ({
    normalizedResult,
    assessmentType,
    incidentContext = {},
  }) => {
    const numericScore = Number(normalizedResult.score);

    if (
      Number.isNaN(numericScore) ||
      numericScore < 0 ||
      numericScore > 100
    ) {
      return null;
    }

    const user = auth.currentUser;

    if (!user) {
      const riskBand = getDistressBand(numericScore);
      const emergency =
        normalizedResult.emergency === true ||
        String(normalizedResult.stage || "")
          .toLowerCase()
          .includes("critical");
      const trend = getTrend(null, numericScore);
      const prediction = getPrediction(numericScore, trend, emergency);
      const safetyFlag = false;
      const safetyPriority =
        riskBand === "Critical"
          ? "Critical"
          : riskBand === "High"
          ? "High"
          : riskBand === "Moderate"
          ? "Moderate"
          : "Normal";

      const workflow = getSupportRecommendation({
        riskBand,
        safetyFlag,
        safetyPriority,
      });

      const localRecord = {
        id: null,
        score: numericScore,
        riskBand,
        previousScore: null,
        scoreChange: null,
        trend: trend.label,
        trendDirection: trend.direction,
        trendDescription: trend.description,
        predictionLevel: prediction.level,
        predictionMessage: prediction.message,
        emergency,
        safetyFlag,
        safetyPriority,
        alertId: null,
        reviewRequired: workflow.reviewRequired,
        reviewStatus: workflow.reviewStatus,
        supportRecommendation: workflow.supportRecommendation,
        supportPath: workflow.supportPath,
        supportStatus: workflow.reviewRequired ? "Recommended" : "Routine",
        followUpRequired: workflow.followUpRequired,
        followUpStatus: workflow.followUpStatus,
        savedToFirebase: false,
      };

      setMonitoringRecord(localRecord);
      return localRecord;
    }

    try {
      const previousAssessment = await getPreviousAssessment(user.uid);
      const previousScore =
        previousAssessment && previousAssessment.score !== undefined
          ? Number(previousAssessment.score)
          : null;

      const trend = getTrend(previousScore, numericScore);
      const emergency =
        normalizedResult.emergency === true ||
        String(normalizedResult.stage || "")
          .toLowerCase()
          .includes("critical");
      const riskBand = getDistressBand(numericScore);

      const safetyFlag =
        incidentContext.facingThreat === "Yes" &&
        incidentContext.feelsUnsafe === "Yes";

      let safetyPriority = "Normal";
      if (safetyFlag && riskBand === "Critical") {
        safetyPriority = "Critical";
      } else if (
        safetyFlag &&
        (riskBand === "High" || riskBand === "Moderate")
      ) {
        safetyPriority = "High";
      } else if (safetyFlag) {
        safetyPriority = "High";
      } else if (riskBand === "Critical") {
        safetyPriority = "Critical";
      } else if (riskBand === "High") {
        safetyPriority = "High";
      } else if (riskBand === "Moderate") {
        safetyPriority = "Moderate";
      }

      const prediction = getPrediction(
        numericScore,
        trend,
        emergency || safetyFlag
      );

      const workflow = getSupportRecommendation({
        riskBand,
        safetyFlag,
        safetyPriority,
      });

      let recommendedAction = "Continue periodic monitoring.";
      if (riskBand === "Moderate") {
        recommendedAction =
          "Consider follow-up monitoring and appropriate support review.";
      }
      if (riskBand === "High") {
        recommendedAction =
          "Human review, timely support and closer follow-up are recommended.";
      }
      if (riskBand === "Critical") {
        recommendedAction =
          "Immediate human review and appropriate safety/support pathways should be considered.";
      }
      if (safetyFlag) {
        recommendedAction =
          "Safety concern detected. Consider immediate human review and appropriate protection/support pathway.";
      }

      const reasonParts = [
        `Current distress score: ${numericScore}/100.`,
        `Risk level: ${riskBand}.`,
      ];

      if (previousScore !== null) {
        reasonParts.push(`Previous score: ${previousScore}/100.`);
        if (trend.change !== null) {
          const sign = trend.change > 0 ? "+" : "";
          reasonParts.push(`Change: ${sign}${trend.change}.`);
        }
        reasonParts.push(`Trend: ${trend.label}.`);
      }

      if (incidentContext.facingThreat === "Yes") {
        reasonParts.push("User reported facing a threat.");
      }
      if (incidentContext.feelsUnsafe === "Yes") {
        reasonParts.push("User reported feeling unsafe.");
      }

      const assessmentRef = await addDoc(
        collection(db, "distressAssessments"),
        {
          userId: user.uid,
          assessmentType,
          score: numericScore,
          riskBand,
          stage: normalizedResult.stage || riskBand,
          previousScore,
          previousAssessmentId: previousAssessment?.id || null,
          scoreChange: trend.change,
          trend: trend.label,
          trendDirection: trend.direction,
          trendDescription: trend.description,
          predictionLevel: prediction.level,
          predictionMessage: prediction.message,
          emergency,
          safetyFlag,
          safetyPriority,
          incidentContext,
          summary: normalizedResult.summary || "",
          indicators: normalizedResult.indicators || [],
          professional: normalizedResult.professional || [],
          recommendedActions: normalizedResult.doNow || [],
          avoid: normalizedResult.avoid || [],
          supportOptions: normalizedResult.support || [],
          reviewRequired: workflow.reviewRequired,
          reviewStatus: workflow.reviewStatus,
          supportRecommendation: workflow.supportRecommendation,
          supportPath: workflow.supportPath,
          supportStatus: workflow.reviewRequired ? "Recommended" : "Routine",
          followUpRequired: workflow.followUpRequired,
          followUpStatus: workflow.followUpStatus,
          createdAt: serverTimestamp(),
          source: "SWASTPROVA Assessment",
          monitoringType: "PS-94 Dynamic Distress Monitoring",
        }
      );

      let alertId = null;
      if (riskBand === "High" || riskBand === "Critical" || safetyFlag) {
        alertId = await createRiskAlert({
          userId: user.uid,
          assessmentId: assessmentRef.id,
          score: numericScore,
          riskBand,
          safetyFlag,
          safetyPriority,
          reason: reasonParts.join(" "),
          recommendedAction,
          supportRecommendation: workflow.supportRecommendation,
        });
      }

      const finalRecord = {
        id: assessmentRef.id,
        score: numericScore,
        riskBand,
        previousScore,
        scoreChange: trend.change,
        trend: trend.label,
        trendDirection: trend.direction,
        trendDescription: trend.description,
        predictionLevel: prediction.level,
        predictionMessage: prediction.message,
        emergency,
        safetyFlag,
        safetyPriority,
        alertId,
        reviewRequired: workflow.reviewRequired,
        reviewStatus: workflow.reviewStatus,
        supportRecommendation: workflow.supportRecommendation,
        supportPath: workflow.supportPath,
        supportStatus: workflow.reviewRequired ? "Recommended" : "Routine",
        followUpRequired: workflow.followUpRequired,
        followUpStatus: workflow.followUpStatus,
        savedToFirebase: true,
      };

      setMonitoringRecord(finalRecord);
      return finalRecord;
    } catch (err) {
      console.error("Dynamic monitoring error:", err);
      return null;
    }
  };

  /* =========================
     FORM HANDLERS
  ========================= */
  const handleScstChange = (e) => {
    const { name, value } = e.target;
    setScstForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handlePersonalChange = (e) => {
    const { name, value } = e.target;
    setPersonalForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const openSection = (section) => {
    setActiveSection(section);
    setResult(null);
    setMonitoringRecord(null);
    setError("");
  };

  /* =========================
     SC/ST SUBMIT
  ========================= */
  const submitScstAssessment = async (e) => {
    e.preventDefault();
    setError("");

    if (!scstForm.relatedIncident) {
      setError(
        "Please select whether the situation is related to an incident."
      );
      return;
    }

    if (scstForm.relatedIncident === "Yes" && !scstForm.incidentType) {
      setError("Please select the incident type.");
      return;
    }

    if (!scstForm.facingThreat) {
      setError("Please select whether you are facing any threat.");
      return;
    }

    if (!scstForm.feelsUnsafe) {
      setError("Please select whether you currently feel unsafe.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/assessment/analyze`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          assessmentType: "scst",
          relatedIncident: scstForm.relatedIncident,
          incidentType: scstForm.incidentType,
          facingThreat: scstForm.facingThreat,
          feelsUnsafe: scstForm.feelsUnsafe,
          description: scstForm.description,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data?.message || data?.error || "Assessment failed."
        );
      }

      setResult(data);

      const normalized = normalizeResult(data);
      await createDynamicMonitoringRecord({
        normalizedResult: normalized,
        assessmentType: "SC/ST Incident Assessment",
        incidentContext: {
          relatedIncident: scstForm.relatedIncident,
          incidentType: scstForm.incidentType,
          facingThreat: scstForm.facingThreat,
          feelsUnsafe: scstForm.feelsUnsafe,
        },
      });
    } catch (err) {
      console.error("SC/ST assessment error:", err);
      setError(err.message || "Unable to complete the assessment.");
    } finally {
      setLoading(false);
    }
  };

  /* =========================
     PERSONAL SUBMIT
  ========================= */
  const submitPersonalAssessment = async (e) => {
    e.preventDefault();
    setError("");

    const text = personalForm.situation.trim();

    if (!text) {
      setError("Please describe your current situation.");
      return;
    }

    if (text.length < 30) {
      setError(
        "Please provide a little more detail so the assessment can be meaningful."
      );
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/assessment/analyze`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          assessmentType: "personal",
          text,
          situation: text,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data?.message || data?.error || "Assessment failed."
        );
      }

      setResult(data);

      const normalized = normalizeResult(data);
      await createDynamicMonitoringRecord({
        normalizedResult: normalized,
        assessmentType: "Personal Distress Assessment",
        incidentContext: {
          situationProvided: true,
        },
      });
    } catch (err) {
      console.error("Personal assessment error:", err);
      setError(err.message || "Unable to complete the assessment.");
    } finally {
      setLoading(false);
    }
  };

  /* =========================
     RESULT HELPERS
  ========================= */
  const getRiskClass = (risk) => {
    switch (String(risk).toLowerCase()) {
      case "low":
        return "low";
      case "moderate":
        return "moderate";
      case "high":
        return "high";
      case "critical":
        return "critical";
      default:
        return "unknown";
    }
  };

  const getTrendClass = (trend) => {
    switch (trend) {
      case "Worsening":
        return "worsening";
      case "Improving":
        return "improving";
      case "Stable":
        return "stable";
      default:
        return "baseline";
    }
  };

  const getValue = (obj, keys, fallback = "") => {
    for (const key of keys) {
      if (obj && obj[key] !== undefined && obj[key] !== null) {
        return obj[key];
      }
    }
    return fallback;
  };

  const getArray = (obj, keys) => {
    for (const key of keys) {
      if (Array.isArray(obj?.[key])) {
        return obj[key];
      }
    }
    return [];
  };

  const normalizeResult = (apiResult) => {
    const source =
      apiResult?.result ||
      apiResult?.analysis ||
      apiResult?.data ||
      apiResult ||
      {};

    const rawScore = getValue(
      source,
      ["distressScore", "distress_score", "score", "mentalHealthScore"],
      0
    );

    const numericScore = Number(rawScore);
    const score = Number.isNaN(numericScore)
      ? 0
      : Math.max(0, Math.min(100, numericScore));

    const stage = getValue(
      source,
      ["stage", "riskLevel", "risk_level", "severity", "distressLevel"],
      getDistressBand(score)
    );

    const summary = getValue(source, ["summary", "message", "overview"], "");

    const emergency =
      Boolean(
        getValue(
          source,
          ["emergency", "emergencyFlag", "emergency_flag", "urgent"],
          false
        )
      ) || String(stage).toLowerCase().includes("critical");

    return {
      score,
      stage,
      summary,
      indicators: getArray(source, ["indicators", "riskIndicators", "signs"]),
      professional: getArray(source, [
        "professional",
        "professionalSupport",
        "professionalRecommendations",
      ]),
      doNow: getArray(source, [
        "doNow",
        "actions",
        "recommendedActions",
        "immediateActions",
      ]),
      avoid: getArray(source, ["avoid", "thingsToAvoid"]),
      support: getArray(source, ["support", "supportOptions", "resources"]),
      emergency,
    };
  };

  /* =========================
     DYNAMIC MONITORING UI
  ========================= */
  const renderDynamicMonitoring = () => {
    if (!monitoringRecord) return null;

    const {
      score,
      riskBand,
      previousScore,
      scoreChange,
      trend,
      trendDescription,
      predictionLevel,
      predictionMessage,
      safetyFlag,
      safetyPriority,
      savedToFirebase,
      alertId,
      reviewRequired,
      reviewStatus,
      supportRecommendation,
      supportPath,
      supportStatus,
      followUpRequired,
      followUpStatus,
    } = monitoringRecord;

    const isHighOrCritical =
      riskBand === "High" || riskBand === "Critical";
    const isCritical = riskBand === "Critical";

    return (
      <div
        className={`sp-card sp-mon-card ${
          isCritical ? "alert-critical" : isHighOrCritical ? "alert-high" : ""
        }`}
      >
        <div className="sp-card-head">
          <div>
            <span className="sp-kicker">PS-94 MONITORING</span>
            <h3>Dynamic Distress Monitoring</h3>
            <p className="sp-sub">
              Current assessment compared against previous records to track
              trends and escalation signals.
            </p>
          </div>
          <span className={`sp-risk-pill ${getRiskClass(riskBand)}`}>
            {riskBand}
          </span>
        </div>

        {isHighOrCritical && (
          <div
            className={`sp-alert-banner ${
              isCritical ? "critical" : "warning"
            }`}
          >
            <strong>
              {isCritical ? "Critical Risk Alert" : "High Risk Alert"}
            </strong>
            <p>
              {isCritical
                ? "Immediate human review and appropriate safety/support pathways should be considered."
                : "Timely human review and closer follow-up may be appropriate."}
            </p>
          </div>
        )}

        {safetyFlag && (
          <div className="sp-alert-banner critical">
            <strong>Safety Concern Detected</strong>
            <p>
              You reported facing a threat and feeling unsafe. This increases
              support priority without altering your numerical distress score.
            </p>
            <small>
              Safety Priority: <strong>{safetyPriority}</strong>
            </small>
          </div>
        )}

        <div className="sp-mon-scores">
          <div className="sp-mon-box">
            <span>Current Score</span>
            <strong>{score}/100</strong>
          </div>

          <div className="sp-mon-box">
            <span>Previous Score</span>
            <strong>
              {previousScore !== null && previousScore !== undefined
                ? `${previousScore}/100`
                : "Baseline"}
            </strong>
          </div>

          <div className="sp-mon-box">
            <span>Score Change</span>
            <strong>
              {scoreChange === null || scoreChange === undefined
                ? "—"
                : scoreChange > 0
                ? `+${scoreChange}`
                : scoreChange}
            </strong>
          </div>
        </div>

        <div className="sp-mon-details">
          <div className="sp-detail-tile">
            <span>Trend</span>
            <span className={`sp-trend-pill ${getTrendClass(trend)}`}>
              {trend}
            </span>
            <p>{trendDescription}</p>
          </div>

          <div className="sp-detail-tile">
            <span>Dynamic Prediction</span>
            <strong>{predictionLevel}</strong>
            <p>{predictionMessage}</p>
          </div>
        </div>

        {/* HUMAN REVIEW & SUPPORT WORKFLOW */}
        <div className="sp-workflow-box">
          <div className="sp-card-head">
            <div>
              <span className="sp-kicker">RESPONSE WORKFLOW</span>
              <h4>Human Review &amp; Support Pathway</h4>
            </div>
            <span
              className={`sp-wf-pill ${
                reviewStatus === "Pending" ? "pending" : "normal"
              }`}
            >
              {reviewStatus}
            </span>
          </div>

          <div className="sp-wf-grid">
            <div className="sp-wf-cell">
              <span>Human Review</span>
              <strong>{reviewRequired ? "Required" : "Not Required"}</strong>
            </div>

            <div className="sp-wf-cell">
              <span>Review Status</span>
              <strong>{reviewStatus}</strong>
            </div>

            <div className="sp-wf-cell">
              <span>Priority</span>
              <strong>{safetyPriority || "Normal"}</strong>
            </div>

            <div className="sp-wf-cell">
              <span>Follow-up</span>
              <strong>
                {followUpRequired ? followUpStatus : "Not Required"}
              </strong>
            </div>
          </div>

          <div className="sp-wf-rec">
            <span>Recommended Support</span>
            <p>
              {supportRecommendation || "Continue periodic monitoring."}
            </p>
          </div>

          <div className="sp-wf-rec">
            <span>Suggested Support Path</span>
            <strong>{supportPath || "Routine Monitoring"}</strong>
            <small>Support status: {supportStatus || "Routine"}</small>
          </div>

          <p className="sp-wf-note">
            <strong>Workflow Note:</strong> This alert is marked for human
            review. Swastprova does not automatically assign a human reviewer or
            provide a medical diagnosis.
          </p>

          {alertId && (
            <p className="sp-alert-ref">
              ✓ Alert created and linked with this assessment.
            </p>
          )}
        </div>

        {savedToFirebase ? (
          <div className="sp-fb-status ok">
            ✓ Dynamic monitoring record, review workflow, and follow-up status
            saved to your account.
          </div>
        ) : (
          <div className="sp-fb-status neutral">
            Sign in to permanently save your monitoring history and alerts.
          </div>
        )}

        <p className="sp-micro-note">
          <strong>Monitoring only:</strong> This score is intended for
          screening, monitoring, and support prioritization. It is not a medical
          diagnosis.
        </p>
      </div>
    );
  };

  /* =========================
     SUPPORT ACTIONS
  ========================= */
  const renderSupportActions = () => {
    if (!monitoringRecord) return null;

    const {
      riskBand,
      safetyFlag,
      supportRecommendation,
      followUpRequired,
    } = monitoringRecord;

    const needsPrioritySupport =
      riskBand === "High" || riskBand === "Critical" || safetyFlag;

    if (!needsPrioritySupport) {
      return (
        <div className="sp-card">
          <span className="sp-kicker">NEXT STEP</span>
          <h3>Continue Monitoring</h3>
          <p className="sp-sub">
            Your current result does not indicate a priority safety alert.
            Periodic monitoring and support remain available.
          </p>

          <div className="sp-btn-row">
            <button
              type="button"
              className="sp-btn-secondary"
              onClick={() => navigate("/progress")}
            >
              View Progress
            </button>

            <button
              type="button"
              className="sp-btn-primary"
              onClick={() => navigate("/psychologists")}
            >
              Talk to Psychologist →
            </button>
          </div>
        </div>
      );
    }

    return (
      <div
        className={`sp-card ${
          riskBand === "Critical" ? "alert-critical" : "alert-high"
        }`}
      >
        <span className="sp-kicker">HUMAN SUPPORT PATHWAY</span>
        <h3>
          {riskBand === "Critical"
            ? "Immediate Human Support"
            : "Timely Human Support"}
        </h3>
        <p className="sp-sub">
          {supportRecommendation ||
            "Human review and appropriate support follow-up are recommended."}
        </p>

        <div className="sp-btn-row">
          <button
            type="button"
            className="sp-btn-primary"
            onClick={() => navigate("/psychologists")}
          >
            Talk to Psychologist →
          </button>

          <button
            type="button"
            className="sp-btn-secondary"
            onClick={() => navigate("/protection-support")}
          >
            Protection Support
          </button>

          {riskBand === "Critical" && (
            <button
              type="button"
              className="sp-btn-danger"
              onClick={() => navigate("/emergency-support")}
            >
              Emergency Support
            </button>
          )}

          <button
            type="button"
            className="sp-btn-secondary"
            onClick={() => navigate("/progress")}
          >
            View Progress
          </button>
        </div>

        {followUpRequired && (
          <p className="sp-followup-banner">
            ✓ Follow-up monitoring is recommended and can be compared with
            future assessments.
          </p>
        )}
      </div>
    );
  };

  /* =========================
     RESULT VIEW
  ========================= */
  const renderResult = () => {
    if (!result) return null;

    const normalized = normalizeResult(result);
    const dynamicRiskBand = getDistressBand(normalized.score);

    const isEmergency =
      normalized.emergency ||
      dynamicRiskBand === "Critical" ||
      String(normalized.stage).toLowerCase().includes("critical");

    return (
      <div className="sp-result-wrap">
        <div className="sp-result-head">
          <span className="sp-pill">ASSESSMENT RESULT</span>
          <h2>Your Current Assessment</h2>
          <p>
            This result is intended for screening and support prioritization.
          </p>
        </div>

        {isEmergency && (
          <div className="sp-urgent-callout">
            <strong>Priority Support Recommended</strong>
            <p>
              Current indicators suggest that timely human review and
              appropriate support pathways should be considered.
            </p>
            <button
              type="button"
              className="sp-btn-danger"
              onClick={() => navigate("/emergency-support")}
            >
              Open Emergency Support →
            </button>
          </div>
        )}

        <div className="sp-score-banner">
          <div>
            <span>Distress Score</span>
            <strong>
              {normalized.score}
              <small>/100</small>
            </strong>
          </div>

          <span className={`sp-risk-pill ${getRiskClass(dynamicRiskBand)}`}>
            {dynamicRiskBand} Risk
          </span>
        </div>

        {renderDynamicMonitoring()}
        {renderSupportActions()}

        {normalized.summary && (
          <div className="sp-card">
            <h3>Assessment Summary</h3>
            <p className="sp-body-copy">{normalized.summary}</p>
          </div>
        )}

        {normalized.indicators.length > 0 && (
          <div className="sp-card">
            <h3>Observed Indicators</h3>
            <ul className="sp-bullet-list">
              {normalized.indicators.map((item, index) => (
                <li key={index}>{item}</li>
              ))}
            </ul>
          </div>
        )}

        {normalized.professional.length > 0 && (
          <div className="sp-card">
            <h3>Professional Support</h3>
            <ul className="sp-bullet-list">
              {normalized.professional.map((item, index) => (
                <li key={index}>{item}</li>
              ))}
            </ul>
          </div>
        )}

        {normalized.doNow.length > 0 && (
          <div className="sp-card">
            <h3>What You Can Do Now</h3>
            <ul className="sp-bullet-list">
              {normalized.doNow.map((item, index) => (
                <li key={index}>{item}</li>
              ))}
            </ul>
          </div>
        )}

        {normalized.avoid.length > 0 && (
          <div className="sp-card">
            <h3>Things to Avoid</h3>
            <ul className="sp-bullet-list muted">
              {normalized.avoid.map((item, index) => (
                <li key={index}>{item}</li>
              ))}
            </ul>
          </div>
        )}

        {normalized.support.length > 0 && (
          <div className="sp-card">
            <h3>Available Support</h3>
            <ul className="sp-bullet-list">
              {normalized.support.map((item, index) => (
                <li key={index}>{item}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="sp-disclaimer">
          <strong>Important:</strong> This assessment is a screening and
          support tool, not a medical diagnosis. Please consult a qualified
          mental-health professional for clinical evaluation or treatment
          decisions.
        </div>

        <button
          type="button"
          className="sp-btn-secondary full"
          onClick={() => {
            setResult(null);
            setMonitoringRecord(null);
            if (activeSection === "personal") {
              setPersonalForm(initialPersonalForm);
            }
          }}
        >
          Take Assessment Again
        </button>
      </div>
    );
  };

  /* =========================
     MAIN UI
  ========================= */
  return (
    <div className="sp-assess-page">
      <div className="sp-assess-container">
        <header className="sp-assess-hero">
          <span className="sp-pill">
            SWASTPROVA &bull; AI-ASSISTED ASSESSMENT
          </span>
          <h1>Understand Your Current Situation</h1>
          <p>
            This assessment helps identify distress indicators, monitor changes
            over time, and connect you with appropriate support pathways.
          </p>
        </header>

        {!result && (
          <>
            <div className="sp-selector-grid">
              <button
                type="button"
                className={`sp-selector-card ${
                  activeSection === "scst" ? "active" : ""
                }`}
                onClick={() => openSection("scst")}
              >
                <span className="sp-kicker">OPTION 01</span>
                <h3>Incident / SC-ST Assessment</h3>
                <p>
                  For users who want to share information related to
                  discrimination, violence, threats, social boycott, or related
                  incidents.
                </p>
              </button>

              <button
                type="button"
                className={`sp-selector-card ${
                  activeSection === "personal" ? "active" : ""
                }`}
                onClick={() => openSection("personal")}
              >
                <span className="sp-kicker">OPTION 02</span>
                <h3>Personal Distress Assessment</h3>
                <p>
                  Describe your current emotional situation and receive a
                  screening-oriented support assessment.
                </p>
              </button>
            </div>

            {error && (
              <div className="sp-error-banner" role="alert">
                {error}
              </div>
            )}

            {activeSection === "scst" && (
              <div className="sp-form-card">
                <h2>Incident Assessment</h2>
                <p className="sp-form-sub">
                  Please answer only what you are comfortable sharing.
                </p>

                <form onSubmit={submitScstAssessment} className="sp-form">
                  <div className="sp-field">
                    <label>
                      Is your current situation related to an incident?
                    </label>
                    <div className="sp-radio-grid">
                      {["Yes", "No"].map((option) => (
                        <label
                          key={option}
                          className={`sp-radio-tile ${
                            scstForm.relatedIncident === option ? "checked" : ""
                          }`}
                        >
                          <input
                            type="radio"
                            name="relatedIncident"
                            value={option}
                            checked={scstForm.relatedIncident === option}
                            onChange={handleScstChange}
                          />
                          <span>{option}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  {scstForm.relatedIncident === "Yes" && (
                    <div className="sp-field">
                      <label htmlFor="incidentType">Incident Type</label>
                      <select
                        id="incidentType"
                        name="incidentType"
                        value={scstForm.incidentType}
                        onChange={handleScstChange}
                      >
                        <option value="">Select incident type</option>
                        {incidentTypes.map((type) => (
                          <option key={type} value={type}>
                            {type}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  <div className="sp-field">
                    <label>Are you currently facing any threat?</label>
                    <div className="sp-radio-grid">
                      {["Yes", "No"].map((option) => (
                        <label
                          key={option}
                          className={`sp-radio-tile ${
                            scstForm.facingThreat === option ? "checked" : ""
                          }`}
                        >
                          <input
                            type="radio"
                            name="facingThreat"
                            value={option}
                            checked={scstForm.facingThreat === option}
                            onChange={handleScstChange}
                          />
                          <span>{option}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div className="sp-field">
                    <label>Do you currently feel unsafe?</label>
                    <div className="sp-radio-grid">
                      {["Yes", "No"].map((option) => (
                        <label
                          key={option}
                          className={`sp-radio-tile ${
                            scstForm.feelsUnsafe === option ? "checked" : ""
                          }`}
                        >
                          <input
                            type="radio"
                            name="feelsUnsafe"
                            value={option}
                            checked={scstForm.feelsUnsafe === option}
                            onChange={handleScstChange}
                          />
                          <span>{option}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div className="sp-field">
                    <label htmlFor="scst-desc">
                      Describe your situation (optional)
                    </label>
                    <textarea
                      id="scst-desc"
                      name="description"
                      value={scstForm.description}
                      onChange={handleScstChange}
                      placeholder="Share anything you feel comfortable sharing..."
                    />
                  </div>

                  <button
                    type="submit"
                    className="sp-btn-primary full"
                    disabled={loading}
                  >
                    {loading ? "Analyzing..." : "Start Assessment →"}
                  </button>
                </form>
              </div>
            )}

            {activeSection === "personal" && (
              <div className="sp-form-card">
                <h2>Personal Distress Assessment</h2>
                <p className="sp-form-sub">
                  Tell us about what you are currently experiencing. There is no
                  right or wrong answer.
                </p>

                <form onSubmit={submitPersonalAssessment} className="sp-form">
                  <div className="sp-field">
                    <label htmlFor="personal-situation">
                      What are you currently experiencing?
                    </label>
                    <textarea
                      id="personal-situation"
                      name="situation"
                      value={personalForm.situation}
                      onChange={handlePersonalChange}
                      placeholder="For example: I have been feeling stressed, isolated, worried, or unable to focus..."
                    />
                  </div>

                  <button
                    type="submit"
                    className="sp-btn-primary full"
                    disabled={loading}
                  >
                    {loading ? "Analyzing..." : "Start Assessment →"}
                  </button>
                </form>
              </div>
            )}
          </>
        )}

        {result && renderResult()}
      </div>

      <style>{`
        .sp-assess-page {
          min-height: calc(100vh - 70px);
          background-color: #faf9f6;
          color: #1c2523;
          padding: 44px 20px 76px;
        }

        .sp-assess-container {
          max-width: 980px;
          margin: 0 auto;
        }

        /* BUTTONS */
        .sp-btn-primary {
          padding: 13px 22px;
          border-radius: 10px;
          border: 1.5px solid #183f39;
          background-color: #183f39;
          color: #ffffff;
          font-size: 0.94rem;
          font-weight: 600;
          cursor: pointer;
          white-space: nowrap;
        }

        .sp-btn-primary:hover:not(:disabled) {
          background-color: #24574f;
        }

        .sp-btn-primary:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .sp-btn-secondary {
          padding: 12px 18px;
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

        .sp-btn-danger {
          padding: 12px 18px;
          border-radius: 10px;
          border: none;
          background-color: #b91c1c;
          color: #ffffff;
          font-size: 0.9rem;
          font-weight: 600;
          cursor: pointer;
          white-space: nowrap;
        }

        .full {
          width: 100%;
        }

        /* HERO */
        .sp-assess-hero {
          text-align: center;
          margin-bottom: 34px;
        }

        .sp-pill,
        .sp-kicker {
          display: inline-block;
          font-size: 0.74rem;
          font-weight: 700;
          letter-spacing: 0.08em;
          color: #183f39;
          text-transform: uppercase;
        }

        .sp-pill {
          padding: 5px 14px;
          border-radius: 999px;
          background-color: #e6efe9;
          margin-bottom: 12px;
        }

        .sp-assess-hero h1 {
          font-family: "Fraunces", Georgia, serif;
          font-size: clamp(2rem, 4.2vw, 2.9rem);
          line-height: 1.15;
          margin-bottom: 12px;
        }

        .sp-assess-hero p {
          max-width: 660px;
          margin: 0 auto;
          font-size: 1rem;
          line-height: 1.65;
          color: #4e5d59;
        }

        /* SELECTOR GRID */
        .sp-selector-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 18px;
          margin-bottom: 24px;
        }

        .sp-selector-card {
          background-color: #ffffff;
          border: 1.5px solid #e3e0d8;
          border-radius: 16px;
          padding: 24px 26px;
          text-align: left;
          cursor: pointer;
          transition: border-color 0.2s ease, box-shadow 0.2s ease;
        }

        .sp-selector-card:hover,
        .sp-selector-card.active {
          border-color: #183f39;
          box-shadow: 0 10px 26px rgba(24, 63, 57, 0.07);
        }

        .sp-selector-card h3 {
          font-family: "Fraunces", Georgia, serif;
          font-size: 1.3rem;
          color: #1c2523;
          margin: 6px 0 8px;
        }

        .sp-selector-card p {
          font-size: 0.92rem;
          line-height: 1.6;
          color: #4e5d59;
        }

        /* FORM CARD */
        .sp-form-card {
          background-color: #ffffff;
          border: 1px solid #e3e0d8;
          border-radius: 18px;
          padding: 30px 32px;
        }

        .sp-form-card h2 {
          font-family: "Fraunces", Georgia, serif;
          font-size: 1.55rem;
          margin-bottom: 6px;
        }

        .sp-form-sub {
          font-size: 0.92rem;
          color: #5c6e69;
          margin-bottom: 24px;
        }

        .sp-form {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .sp-field {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .sp-field > label {
          font-size: 0.9rem;
          font-weight: 600;
          color: #1c2523;
        }

        .sp-field select,
        .sp-field textarea {
          width: 100%;
          padding: 12px 14px;
          border-radius: 10px;
          border: 1px solid #cbd5cf;
          background-color: #faf9f6;
          font-size: 0.95rem;
          color: #1c2523;
          outline: none;
          font-family: inherit;
        }

        .sp-field select:focus,
        .sp-field textarea:focus {
          border-color: #183f39;
          background-color: #ffffff;
          box-shadow: 0 0 0 3px rgba(24, 63, 57, 0.08);
        }

        .sp-field textarea {
          min-height: 130px;
          resize: vertical;
        }

        .sp-radio-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 12px;
        }

        .sp-radio-tile {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 13px 16px;
          border-radius: 10px;
          border: 1px solid #cbd5cf;
          background-color: #faf9f6;
          cursor: pointer;
          font-size: 0.94rem;
          font-weight: 500;
        }

        .sp-radio-tile.checked {
          border-color: #183f39;
          background-color: #e6efe9;
          color: #183f39;
          font-weight: 600;
        }

        .sp-radio-tile input {
          accent-color: #183f39;
        }

        .sp-error-banner {
          padding: 13px 16px;
          border-radius: 10px;
          background-color: #fef2f2;
          border: 1px solid #fecaca;
          color: #b91c1c;
          font-size: 0.9rem;
          margin-bottom: 20px;
        }

        /* RESULT SECTION */
        .sp-result-wrap {
          display: flex;
          flex-direction: column;
          gap: 18px;
        }

        .sp-result-head {
          text-align: center;
          margin-bottom: 8px;
        }

        .sp-result-head h2 {
          font-family: "Fraunces", Georgia, serif;
          font-size: 1.85rem;
          margin: 6px 0;
        }

        .sp-result-head p {
          font-size: 0.94rem;
          color: #5c6e69;
        }

        .sp-urgent-callout {
          padding: 20px 24px;
          border-radius: 14px;
          background-color: #fef2f2;
          border: 1px solid #fecaca;
          color: #991b1b;
        }

        .sp-urgent-callout strong {
          display: block;
          font-size: 1.05rem;
          margin-bottom: 6px;
        }

        .sp-urgent-callout p {
          font-size: 0.92rem;
          line-height: 1.6;
          margin-bottom: 14px;
        }

        .sp-score-banner {
          background-color: #ffffff;
          border: 1px solid #e3e0d8;
          border-radius: 16px;
          padding: 24px 28px;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .sp-score-banner span {
          display: block;
          font-size: 0.85rem;
          color: #5c6e69;
          margin-bottom: 4px;
        }

        .sp-score-banner strong {
          font-family: "Fraunces", Georgia, serif;
          font-size: 2.5rem;
          color: #1c2523;
        }

        .sp-score-banner strong small {
          font-family: "Inter", sans-serif;
          font-size: 1rem;
          color: #5c6e69;
        }

        .sp-risk-pill {
          padding: 6px 14px;
          border-radius: 999px;
          font-size: 0.84rem;
          font-weight: 700;
        }

        .sp-risk-pill.low {
          background-color: #e6efe9;
          color: #183f39;
        }
        .sp-risk-pill.moderate {
          background-color: #fef3c7;
          color: #92400e;
        }
        .sp-risk-pill.high {
          background-color: #ffedd5;
          color: #9a3412;
        }
        .sp-risk-pill.critical {
          background-color: #fee2e2;
          color: #991b1b;
        }
        .sp-risk-pill.unknown {
          background-color: #f3f1ec;
          color: #4e5d59;
        }

        .sp-card {
          background-color: #ffffff;
          border: 1px solid #e3e0d8;
          border-radius: 16px;
          padding: 24px 26px;
        }

        .sp-card.alert-high {
          border-color: #fed7aa;
        }

        .sp-card.alert-critical {
          border-color: #fca5a5;
        }

        .sp-card-head {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 14px;
          margin-bottom: 16px;
        }

        .sp-card h3 {
          font-family: "Fraunces", Georgia, serif;
          font-size: 1.3rem;
          margin: 4px 0 6px;
        }

        .sp-sub {
          font-size: 0.92rem;
          line-height: 1.6;
          color: #4e5d59;
        }

        .sp-alert-banner {
          padding: 14px 16px;
          border-radius: 12px;
          margin-bottom: 16px;
        }

        .sp-alert-banner.warning {
          background-color: #fff7ed;
          border: 1px solid #fed7aa;
          color: #9a3412;
        }

        .sp-alert-banner.critical {
          background-color: #fef2f2;
          border: 1px solid #fecaca;
          color: #991b1b;
        }

        .sp-alert-banner strong {
          display: block;
          margin-bottom: 4px;
        }

        .sp-alert-banner p {
          font-size: 0.9rem;
          line-height: 1.55;
        }

        .sp-alert-banner small {
          display: block;
          margin-top: 6px;
          font-size: 0.84rem;
        }

        .sp-mon-scores {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 12px;
          margin-bottom: 16px;
        }

        .sp-mon-box {
          padding: 15px;
          border-radius: 12px;
          background-color: #faf9f6;
          border: 1px solid #eae7df;
          text-align: center;
        }

        .sp-mon-box span {
          display: block;
          font-size: 0.78rem;
          color: #5c6e69;
          margin-bottom: 4px;
        }

        .sp-mon-box strong {
          font-family: "Fraunces", Georgia, serif;
          font-size: 1.35rem;
        }

        .sp-mon-details {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 14px;
          margin-bottom: 18px;
        }

        .sp-detail-tile {
          padding: 16px;
          border-radius: 12px;
          border: 1px solid #eae7df;
          background-color: #ffffff;
        }

        .sp-detail-tile > span:first-child {
          display: block;
          font-size: 0.78rem;
          font-weight: 700;
          color: #5c6e69;
          margin-bottom: 6px;
        }

        .sp-detail-tile p {
          font-size: 0.88rem;
          line-height: 1.55;
          color: #4e5d59;
          margin-top: 8px;
        }

        .sp-trend-pill {
          display: inline-block;
          padding: 4px 10px;
          border-radius: 999px;
          font-size: 0.8rem;
          font-weight: 700;
        }

        .sp-trend-pill.worsening {
          background-color: #fee2e2;
          color: #991b1b;
        }
        .sp-trend-pill.improving {
          background-color: #e6efe9;
          color: #183f39;
        }
        .sp-trend-pill.stable,
        .sp-trend-pill.baseline {
          background-color: #f3f1ec;
          color: #4e5d59;
        }

        /* WORKFLOW */
        .sp-workflow-box {
          padding: 18px 20px;
          border-radius: 14px;
          background-color: #faf9f6;
          border: 1px solid #eae7df;
          margin-bottom: 16px;
        }

        .sp-workflow-box h4 {
          font-family: "Fraunces", Georgia, serif;
          font-size: 1.15rem;
          margin-top: 3px;
        }

        .sp-wf-pill {
          padding: 4px 11px;
          border-radius: 999px;
          font-size: 0.78rem;
          font-weight: 700;
        }

        .sp-wf-pill.pending {
          background-color: #fef3c7;
          color: #92400e;
        }
        .sp-wf-pill.normal {
          background-color: #e6efe9;
          color: #183f39;
        }

        .sp-wf-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 10px;
          margin-bottom: 14px;
        }

        .sp-wf-cell {
          padding: 12px;
          border-radius: 10px;
          background-color: #ffffff;
          border: 1px solid #eae7df;
        }

        .sp-wf-cell span {
          display: block;
          font-size: 0.74rem;
          color: #5c6e69;
          margin-bottom: 4px;
        }

        .sp-wf-cell strong {
          font-size: 0.88rem;
        }

        .sp-wf-rec {
          padding: 12px 14px;
          border-radius: 10px;
          background-color: #ffffff;
          border: 1px solid #eae7df;
          margin-bottom: 10px;
        }

        .sp-wf-rec span {
          display: block;
          font-size: 0.74rem;
          font-weight: 700;
          color: #5c6e69;
          margin-bottom: 4px;
        }

        .sp-wf-rec p {
          font-size: 0.9rem;
          line-height: 1.55;
        }

        .sp-wf-rec strong {
          display: block;
          font-size: 0.94rem;
          color: #183f39;
        }

        .sp-wf-rec small {
          font-size: 0.82rem;
          color: #5c6e69;
        }

        .sp-wf-note {
          font-size: 0.82rem;
          line-height: 1.55;
          color: #4e5d59;
          margin-top: 10px;
        }

        .sp-alert-ref {
          margin-top: 8px;
          font-size: 0.84rem;
          font-weight: 600;
          color: #183f39;
        }

        .sp-fb-status {
          padding: 11px 14px;
          border-radius: 10px;
          font-size: 0.86rem;
          margin-bottom: 12px;
        }

        .sp-fb-status.ok {
          background-color: #e6efe9;
          color: #183f39;
          font-weight: 600;
        }

        .sp-fb-status.neutral {
          background-color: #f3f1ec;
          color: #4e5d59;
        }

        .sp-micro-note {
          font-size: 0.82rem;
          line-height: 1.55;
          color: #5c6e69;
        }

        .sp-btn-row {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
          margin-top: 16px;
        }

        .sp-followup-banner {
          margin-top: 14px;
          padding: 10px 12px;
          border-radius: 9px;
          background-color: #e6efe9;
          color: #183f39;
          font-size: 0.85rem;
          font-weight: 600;
        }

        .sp-body-copy {
          font-size: 0.95rem;
          line-height: 1.7;
          color: #364542;
        }

        .sp-bullet-list {
          padding-left: 20px;
          display: flex;
          flex-direction: column;
          gap: 8px;
          font-size: 0.94rem;
          line-height: 1.6;
          color: #1c2523;
        }

        .sp-bullet-list.muted {
          color: #4e5d59;
        }

        .sp-disclaimer {
          padding: 15px 18px;
          border-radius: 12px;
          background-color: #f3f1ec;
          border: 1px solid #e3e0d8;
          font-size: 0.84rem;
          line-height: 1.6;
          color: #4e5d59;
        }

        @media (max-width: 760px) {
          .sp-selector-grid,
          .sp-radio-grid,
          .sp-mon-scores,
          .sp-mon-details {
            grid-template-columns: 1fr;
          }

          .sp-wf-grid {
            grid-template-columns: repeat(2, 1fr);
          }

          .sp-score-banner,
          .sp-card-head {
            flex-direction: column;
            align-items: flex-start;
          }

          .sp-form-card,
          .sp-card {
            padding: 20px 18px;
          }
        }
      `}</style>
    </div>
  );
}
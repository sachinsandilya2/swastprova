import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";
import { auth, db } from "../firebase";

const API_URL =
  import.meta.env.VITE_API_URL || "https://swastprova-2.onrender.com";

export default function VoiceAssessment() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);

  const [isRecording, setIsRecording] = useState(false);
  const [audioURL, setAudioURL] = useState("");
  const [audioBlob, setAudioBlob] = useState(null);
  const [recordingTime, setRecordingTime] = useState(0);

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  // Progressive disclosure for detailed voice metrics & indicators
  const [showDetailedMetrics, setShowDetailedMetrics] = useState(false);

  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const timerRef = useRef(null);
  const streamRef = useRef(null);

  // =====================================================
  // FIREBASE AUTH
  // =====================================================
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  // =====================================================
  // CLEANUP ON UNMOUNT
  // =====================================================
  useEffect(() => {
    return () => {
      clearInterval(timerRef.current);
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
      if (audioURL) {
        URL.revokeObjectURL(audioURL);
      }
    };
  }, [audioURL]);

  // =====================================================
  // RECORDING TIMER
  // =====================================================
  useEffect(() => {
    if (isRecording) {
      timerRef.current = setInterval(() => {
        setRecordingTime((prev) => prev + 1);
      }, 1000);
    } else {
      clearInterval(timerRef.current);
    }
    return () => clearInterval(timerRef.current);
  }, [isRecording]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  };

  // =====================================================
  // START RECORDING
  // =====================================================
  const startRecording = async () => {
    try {
      setError("");
      setResult(null);
      setSaved(false);
      setShowDetailedMetrics(false);

      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setError("Your browser does not support microphone recording.");
        return;
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
      });
      streamRef.current = stream;

      let mimeType = "audio/webm";
      if (!MediaRecorder.isTypeSupported("audio/webm")) {
        if (MediaRecorder.isTypeSupported("audio/webm;codecs=opus")) {
          mimeType = "audio/webm;codecs=opus";
        } else if (MediaRecorder.isTypeSupported("audio/mp4")) {
          mimeType = "audio/mp4";
        } else {
          mimeType = "";
        }
      }

      const mediaRecorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);

      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const actualType =
          mediaRecorder.mimeType || mimeType || "audio/webm";
        const blob = new Blob(audioChunksRef.current, {
          type: actualType,
        });
        const url = URL.createObjectURL(blob);

        setAudioBlob(blob);
        setAudioURL(url);

        stream.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      };

      mediaRecorder.start(250);
      setRecordingTime(0);
      setIsRecording(true);
    } catch (err) {
      console.error("Microphone error:", err);
      setError(
        "Microphone permission is required. Please allow microphone access and try again."
      );
    }
  };

  // =====================================================
  // STOP RECORDING
  // =====================================================
  const stopRecording = () => {
    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state !== "inactive"
    ) {
      mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
  };

  // =====================================================
  // RESET
  // =====================================================
  const resetAssessment = () => {
    if (audioURL) {
      URL.revokeObjectURL(audioURL);
    }
    setAudioURL("");
    setAudioBlob(null);
    setRecordingTime(0);
    setResult(null);
    setError("");
    setSaved(false);
    setShowDetailedMetrics(false);
  };

  // =====================================================
  // SAVE RESULT TO FIRESTORE
  // =====================================================
  const saveResultToFirebase = async (data) => {
    if (!user) return;

    try {
      await addDoc(collection(db, "distressAssessments"), {
        userId: user.uid,
        assessmentType: "Voice Assessment",
        source: "Swastprova AI Voice Screening",
        monitoringType: "PS-94 Dynamic Distress Monitoring",
        voiceStressScore: Number(
          data.voiceStressScore ?? data.distressScore ?? 0
        ),
        distressScore: Number(data.distressScore ?? 0),
        riskLevel: data.riskLevel || "Unknown",
        voiceMetrics: data.voiceMetrics || {},
        indicators: Array.isArray(data.indicators) ? data.indicators : [],
        recommendedSupport: Array.isArray(data.recommendedSupport)
          ? data.recommendedSupport
          : [],
        summary: data.summary || "",
        message: data.message || "",
        safetyFlag: Boolean(data.safetyFlag),
        safetyPriority: data.safetyPriority || "Normal",
        createdAt: serverTimestamp(),
      });

      setSaved(true);
    } catch (firebaseError) {
      console.error("Firebase save error:", firebaseError);
      setError(
        "Voice analysis completed, but the result could not be saved to monitoring history."
      );
    }
  };

  // =====================================================
  // ANALYZE VOICE
  // =====================================================
  const analyzeVoice = async () => {
    if (!audioBlob) {
      setError("Please record your voice first.");
      return;
    }

    if (recordingTime < 10) {
      setError(
        "Please record at least 10 seconds of natural speech for a better screening."
      );
      return;
    }

    try {
      setLoading(true);
      setError("");
      setResult(null);
      setSaved(false);

      const formData = new FormData();
      const extension = audioBlob.type.includes("mp4") ? "mp4" : "webm";

      formData.append("audio", audioBlob, `voice-assessment.${extension}`);

      const response = await fetch(`${API_URL}/api/voice-assessment`, {
        method: "POST",
        body: formData,
      });

      let data = null;
      try {
        data = await response.json();
      } catch {
        throw new Error(
          "Invalid response received from voice-analysis server."
        );
      }

      if (!response.ok) {
        throw new Error(
          data?.message ||
            `Voice analysis failed with status ${response.status}.`
        );
      }

      if (!data.success) {
        throw new Error(data.message || "Voice analysis failed.");
      }

      setResult(data);
      await saveResultToFirebase(data);
    } catch (err) {
      console.error("Voice assessment error:", err);
      setError(
        err.message || "Unable to analyze the voice. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const getRiskBadgeClass = (risk) => {
    const value = String(risk || "").toLowerCase();
    if (value === "critical") return "critical";
    if (value === "high") return "high";
    if (value === "moderate") return "moderate";
    if (value === "low") return "low";
    return "neutral";
  };

  const isElevated =
    result &&
    ["high", "critical"].includes(
      String(result.riskLevel || "").toLowerCase()
    );

  const minProgress = Math.min(100, (recordingTime / 10) * 100);

  return (
    <div className="sp-va-page">
      <div className="sp-va-container">
        {/* ================= HEADER ================= */}
        <header className="sp-va-header">
          <div>
            <span className="sp-va-pill">SWASTPROVA AI • VOICE SCREENING</span>
            <h1>Voice Mental Health Assessment</h1>
            <p>
              Record a short natural voice sample. Swastprova AI analyzes
              speech-related cues such as pauses, pacing, pitch variation, and
              vocal energy to provide an early screening indicator.
            </p>
          </div>

          <button
            type="button"
            className="sp-btn-secondary"
            onClick={() => navigate("/health")}
          >
            ← Back to Health
          </button>
        </header>

        {/* ================= PRIVACY NOTICE ================= */}
        <div className="sp-va-notice">
          <strong>Privacy &amp; Clinical Scope:</strong> This is an AI-assisted
          screening tool. It does not diagnose depression, PTSD, anxiety, or
          any medical condition, and should not be treated as clinical proof.
        </div>

        {/* ================= RECORDING WORKSPACE ================= */}
        <section className="sp-va-recorder-card">
          <div className="sp-va-rec-top">
            <div className={`sp-va-mic-badge ${isRecording ? "live" : ""}`}>
              <span className="sp-va-mic-dot" />
              {isRecording ? "RECORDING LIVE" : "MICROPHONE READY"}
            </div>

            <div
              className={`sp-va-timer ${isRecording ? "live" : ""}`}
              aria-live="polite"
            >
              {formatTime(recordingTime)}
            </div>
          </div>

          <div className="sp-va-rec-body">
            {/* VISUAL RED-GREEN MIC BUTTON */}
            <button
              type="button"
              onClick={isRecording ? stopRecording : startRecording}
              className={`sp-va-big-mic ${isRecording ? "recording" : ""}`}
              aria-label={isRecording ? "Stop recording" : "Start recording"}
              title={isRecording ? "Stop Recording" : "Start Recording"}
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
                <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                <line x1="12" x2="12" y1="19" y2="22" />
              </svg>
            </button>

            <h2>
              {isRecording
                ? "Speak naturally at your own pace..."
                : "Tap the mic & record 20–60 seconds"}
            </h2>

            <p>
              {isRecording
                ? "Talk about how your week has been, what is on your mind, or how you are feeling today."
                : "Find a quiet spot and speak naturally for at least 10 seconds."}
            </p>

            {/* MINIMUM 10s PROGRESS BAR WHILE RECORDING */}
            {isRecording && (
              <div className="sp-va-min-wrap">
                <div className="sp-va-min-track">
                  <div
                    className={`sp-va-min-fill ${
                      recordingTime >= 10 ? "ready" : ""
                    }`}
                    style={{ width: `${minProgress}%` }}
                  />
                </div>
                <span className="sp-va-min-label">
                  {recordingTime >= 10
                    ? "✓ Ready — you can stop anytime"
                    : `Minimum 10s needed (${recordingTime}/10s)`}
                </span>
              </div>
            )}

            <div className="sp-va-rec-controls">
              {!isRecording ? (
                <button
                  type="button"
                  className="sp-btn-primary"
                  onClick={startRecording}
                >
                  Start Recording →
                </button>
              ) : (
                <button
                  type="button"
                  className="sp-btn-danger"
                  onClick={stopRecording}
                >
                  Stop Recording
                </button>
              )}
            </div>
          </div>

          {/* PLAYBACK & ANALYZE DRAWER */}
          {audioURL && !isRecording && (
            <div className="sp-va-playback">
              <div className="sp-va-playback-head">
                <strong>Recorded Voice Sample</strong>
                <span>Duration: {formatTime(recordingTime)}</span>
              </div>

              <audio controls src={audioURL} className="sp-va-audio" />

              <div className="sp-va-playback-actions">
                <button
                  type="button"
                  className="sp-btn-primary"
                  onClick={analyzeVoice}
                  disabled={loading}
                >
                  {loading
                    ? "Analyzing Voice Sample..."
                    : "Analyze Voice Sample →"}
                </button>

                <button
                  type="button"
                  className="sp-btn-secondary"
                  onClick={resetAssessment}
                  disabled={loading}
                >
                  Record Again
                </button>
              </div>
            </div>
          )}
        </section>

        {/* ================= ERROR ALERT ================= */}
        {error && (
          <div className="sp-va-error" role="alert">
            {error}
          </div>
        )}

        {/* ================= SCREENING RESULT ================= */}
        {result && (
          <section className="sp-va-result-card">
            <div className="sp-va-result-head">
              <div>
                <span className="sp-va-kicker">SCREENING REPORT</span>
                <h2>Voice Assessment Result</h2>
              </div>

              {saved && (
                <span className="sp-va-saved-badge">✓ Saved to Monitoring</span>
              )}
            </div>

            {/* LINE-BY-LINE SCORE SUMMARY */}
            <div className="sp-va-metrics-rows">
              <div className="sp-va-metric-row">
                <div>
                  <strong>Voice Stress Indicator</strong>
                  <small>Acoustic &amp; vocal tension screening index</small>
                </div>
                <span className="sp-va-score-val">
                  {result.voiceStressScore ?? "—"}
                </span>
              </div>

              <div className="sp-va-metric-row">
                <div>
                  <strong>Dynamic Distress Score</strong>
                  <small>PS-94 longitudinal monitoring indicator</small>
                </div>
                <span className="sp-va-score-val">
                  {result.distressScore ?? "—"}
                </span>
              </div>

              <div className="sp-va-metric-row last">
                <div>
                  <strong>Overall Screening Band</strong>
                  <small>Based on vocal markers and speech patterns</small>
                </div>
                <span
                  className={`sp-va-risk-pill ${getRiskBadgeClass(
                    result.riskLevel
                  )}`}
                >
                  {result.riskLevel || "Unknown"}
                </span>
              </div>
            </div>

            {/* AI SUMMARY */}
            {result.summary && (
              <div className="sp-va-summary-box">
                <strong>Swastprova AI Summary</strong>
                <p>{result.summary}</p>
              </div>
            )}

            {/* RECOMMENDED SUPPORT */}
            {Array.isArray(result.recommendedSupport) &&
              result.recommendedSupport.length > 0 && (
                <div className="sp-va-support-box">
                  <h3>Recommended Next Steps</h3>
                  <ul>
                    {result.recommendedSupport.map((item, index) => (
                      <li key={index}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}

            {/* SEE MORE DRAWER FOR ACOUSTIC METRICS & INDICATORS */}
            {(result.voiceMetrics ||
              (Array.isArray(result.indicators) &&
                result.indicators.length > 0)) && (
              <div className="sp-va-drawer-wrap">
                <button
                  type="button"
                  className="sp-btn-seemore"
                  onClick={() => setShowDetailedMetrics((prev) => !prev)}
                  aria-expanded={showDetailedMetrics}
                >
                  {showDetailedMetrics
                    ? "Hide detailed vocal indicators −"
                    : "See detailed vocal indicators +"}
                </button>

                {showDetailedMetrics && (
                  <div className="sp-va-drawer-content">
                    {result.voiceMetrics &&
                      Object.keys(result.voiceMetrics).length > 0 && (
                        <div className="sp-va-subblock">
                          <h4>Vocal Parameters</h4>
                          <div className="sp-va-param-list">
                            {Object.entries(result.voiceMetrics).map(
                              ([key, value]) => (
                                <div key={key} className="sp-va-param-row">
                                  <span>
                                    {key.replace(/([A-Z])/g, " $1")}
                                  </span>
                                  <strong>{value}</strong>
                                </div>
                              )
                            )}
                          </div>
                        </div>
                      )}

                    {Array.isArray(result.indicators) &&
                      result.indicators.length > 0 && (
                        <div className="sp-va-subblock">
                          <h4>Detected Speech Indicators</h4>
                          <ul>
                            {result.indicators.map((item, index) => (
                              <li key={index}>{item}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                  </div>
                )}
              </div>
            )}

            {/* HIGH / CRITICAL ESCALATION CALLOUT */}
            {isElevated && (
              <div className="sp-va-alert-box">
                <strong>Elevated Distress Indicator</strong>
                <p>
                  This screening indicates elevated distress-related markers.
                  Please consider speaking with a qualified psychologist or
                  reaching out to support services.
                </p>

                <div className="sp-va-alert-btns">
                  <button
                    type="button"
                    className="sp-btn-danger"
                    onClick={() => navigate("/psychologists")}
                  >
                    Talk to Psychologist →
                  </button>
                  <button
                    type="button"
                    className="sp-btn-secondary"
                    onClick={() => navigate("/emergency-support")}
                  >
                    Emergency Support
                  </button>
                  <button
                    type="button"
                    className="sp-btn-secondary"
                    onClick={() => navigate("/protection-support")}
                  >
                    Protection Support
                  </button>
                </div>
              </div>
            )}

            {/* MONITORING ACTIONS */}
            <div className="sp-va-footer-actions">
              <button
                type="button"
                className="sp-btn-primary"
                onClick={() => navigate("/progress")}
              >
                View Distress Progress →
              </button>
              <button
                type="button"
                className="sp-btn-secondary"
                onClick={() => navigate("/distress-prediction")}
              >
                View Prediction
              </button>
              <button
                type="button"
                className="sp-btn-secondary"
                onClick={() => navigate("/victim-case-dashboard")}
              >
                Case Dashboard
              </button>
            </div>

            <p className="sp-va-disclaimer">
              {result.message ||
                "Voice analysis provides an AI-assisted screening indicator and is not a medical diagnosis. Consult a qualified professional for clinical decisions."}
            </p>
          </section>
        )}
      </div>

      <style>{`
        .sp-va-page {
          min-height: calc(100vh - 70px);
          background-color: #faf9f6;
          padding: 44px 20px 76px;
          color: #1c2523;
        }

        .sp-va-container {
          max-width: 900px;
          margin: 0 auto;
        }

        /* BUTTONS */
        .sp-btn-primary {
          padding: 13px 22px;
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

        .sp-btn-secondary:hover:not(:disabled) {
          border-color: #183f39;
          background-color: #f4f7f5;
        }

        .sp-btn-danger {
          padding: 13px 22px;
          border-radius: 10px;
          border: none;
          background-color: #b91c1c;
          color: #ffffff;
          font-size: 0.92rem;
          font-weight: 600;
          cursor: pointer;
          white-space: nowrap;
        }

        .sp-btn-seemore {
          padding: 10px 16px;
          border-radius: 9px;
          border: 1px solid #183f39;
          background-color: #e6efe9;
          color: #183f39;
          font-size: 0.88rem;
          font-weight: 600;
          cursor: pointer;
        }

        /* HEADER */
        .sp-va-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 20px;
          margin-bottom: 24px;
        }

        .sp-va-pill {
          display: inline-block;
          padding: 5px 13px;
          border-radius: 999px;
          background-color: #e6efe9;
          color: #183f39;
          font-size: 0.74rem;
          font-weight: 700;
          letter-spacing: 0.08em;
          margin-bottom: 12px;
        }

        .sp-va-header h1 {
          font-family: "Fraunces", Georgia, serif;
          font-size: clamp(1.9rem, 3.8vw, 2.7rem);
          line-height: 1.15;
          margin-bottom: 10px;
        }

        .sp-va-header p {
          max-width: 650px;
          font-size: 0.98rem;
          line-height: 1.65;
          color: #4e5d59;
        }

        /* NOTICE */
        .sp-va-notice {
          padding: 15px 18px;
          border-radius: 12px;
          background-color: #f3f1ec;
          border: 1px solid #e3e0d8;
          color: #364542;
          font-size: 0.9rem;
          line-height: 1.6;
          margin-bottom: 24px;
        }

        /* RECORDER CARD */
        .sp-va-recorder-card {
          background-color: #ffffff;
          border: 1px solid #e3e0d8;
          border-radius: 18px;
          padding: 28px 30px;
          margin-bottom: 24px;
          box-shadow: 0 8px 24px rgba(24, 63, 57, 0.05);
        }

        .sp-va-rec-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding-bottom: 18px;
          margin-bottom: 24px;
          border-bottom: 1px solid #eeece6;
        }

        .sp-va-mic-badge {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 6px 12px;
          border-radius: 999px;
          background-color: #e6efe9;
          color: #183f39;
          font-size: 0.76rem;
          font-weight: 700;
          letter-spacing: 0.06em;
        }

        .sp-va-mic-badge.live {
          background-color: #fee2e2;
          color: #b91c1c;
        }

        .sp-va-mic-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background-color: currentColor;
        }

        .sp-va-timer {
          font-family: "Fraunces", Georgia, serif;
          font-size: 1.75rem;
          font-weight: 700;
          color: #1c2523;
        }

        .sp-va-timer.live {
          color: #b91c1c;
        }

        .sp-va-rec-body {
          text-align: center;
          display: flex;
          flex-direction: column;
          align-items: center;
        }

        /* BIG RED-GREEN MIC BUTTON */
        .sp-va-big-mic {
          width: 88px;
          height: 88px;
          border-radius: 50%;
          border: 3px solid #ffffff;
          background: linear-gradient(135deg, #183f39 0%, #15803d 100%);
          color: #ffffff;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          margin-bottom: 18px;
          box-shadow: 0 10px 26px rgba(24, 63, 57, 0.25);
          transition: transform 0.2s ease, background 0.2s ease;
        }

        .sp-va-big-mic svg {
          width: 38px;
          height: 38px;
        }

        .sp-va-big-mic:hover {
          transform: scale(1.06);
        }

        .sp-va-big-mic.recording {
          background: linear-gradient(135deg, #dc2626 0%, #15803d 100%);
          animation: spRecPulse 1.5s infinite;
        }

        @keyframes spRecPulse {
          0% {
            transform: scale(1);
            box-shadow: 0 0 0 0 rgba(220, 38, 38, 0.55);
          }
          50% {
            transform: scale(1.06);
            box-shadow: 0 0 0 18px rgba(21, 128, 61, 0);
          }
          100% {
            transform: scale(1);
            box-shadow: 0 0 0 0 rgba(220, 38, 38, 0);
          }
        }

        .sp-va-rec-body h2 {
          font-family: "Fraunces", Georgia, serif;
          font-size: 1.4rem;
          margin-bottom: 8px;
        }

        .sp-va-rec-body p {
          max-width: 520px;
          font-size: 0.95rem;
          color: #4e5d59;
          margin-bottom: 18px;
        }

        /* MINIMUM 10s PROGRESS BAR */
        .sp-va-min-wrap {
          width: 100%;
          max-width: 340px;
          margin-bottom: 20px;
        }

        .sp-va-min-track {
          width: 100%;
          height: 8px;
          border-radius: 999px;
          background-color: #eeece6;
          overflow: hidden;
          margin-bottom: 6px;
        }

        .sp-va-min-fill {
          height: 100%;
          background-color: #dc2626;
          border-radius: 999px;
          transition: width 0.3s linear, background-color 0.3s ease;
        }

        .sp-va-min-fill.ready {
          background-color: #15803d;
        }

        .sp-va-min-label {
          font-size: 0.82rem;
          font-weight: 600;
          color: #5c6e69;
        }

        .sp-va-playback {
          margin-top: 24px;
          padding: 20px;
          border-radius: 14px;
          background-color: #faf9f6;
          border: 1px solid #e3e0d8;
        }

        .sp-va-playback-head {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 12px;
          font-size: 0.9rem;
        }

        .sp-va-playback-head span {
          color: #5c6e69;
          font-size: 0.84rem;
        }

        .sp-va-audio {
          width: 100%;
          margin-bottom: 16px;
        }

        .sp-va-playback-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
        }

        /* ERROR */
        .sp-va-error {
          padding: 14px 16px;
          border-radius: 12px;
          background-color: #fef2f2;
          border: 1px solid #fecaca;
          color: #b91c1c;
          font-size: 0.92rem;
          margin-bottom: 24px;
        }

        /* RESULT CARD */
        .sp-va-result-card {
          background-color: #ffffff;
          border: 1px solid #e3e0d8;
          border-radius: 18px;
          padding: 28px 30px;
        }

        .sp-va-result-head {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          flex-wrap: wrap;
          gap: 12px;
          padding-bottom: 18px;
          margin-bottom: 20px;
          border-bottom: 1px solid #eeece6;
        }

        .sp-va-kicker {
          display: block;
          font-size: 0.72rem;
          font-weight: 700;
          letter-spacing: 0.08em;
          color: #183f39;
          margin-bottom: 4px;
        }

        .sp-va-result-head h2 {
          font-family: "Fraunces", Georgia, serif;
          font-size: 1.5rem;
        }

        .sp-va-saved-badge {
          padding: 5px 12px;
          border-radius: 999px;
          background-color: #e6efe9;
          color: #183f39;
          font-size: 0.8rem;
          font-weight: 700;
        }

        .sp-va-metrics-rows {
          border: 1px solid #eae7df;
          border-radius: 12px;
          overflow: hidden;
          margin-bottom: 20px;
        }

        .sp-va-metric-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          padding: 16px 20px;
          border-bottom: 1px solid #eae7df;
          background-color: #faf9f6;
        }

        .sp-va-metric-row.last {
          border-bottom: none;
        }

        .sp-va-metric-row strong {
          display: block;
          font-size: 0.98rem;
          color: #1c2523;
        }

        .sp-va-metric-row small {
          font-size: 0.84rem;
          color: #5c6e69;
        }

        .sp-va-score-val {
          font-family: "Fraunces", Georgia, serif;
          font-size: 1.65rem;
          font-weight: 700;
          color: #183f39;
        }

        .sp-va-risk-pill {
          padding: 5px 13px;
          border-radius: 999px;
          font-size: 0.84rem;
          font-weight: 700;
        }

        .sp-va-risk-pill.low {
          background-color: #e6efe9;
          color: #183f39;
        }
        .sp-va-risk-pill.moderate {
          background-color: #fef3c7;
          color: #92400e;
        }
        .sp-va-risk-pill.high {
          background-color: #ffedd5;
          color: #9a3412;
        }
        .sp-va-risk-pill.critical {
          background-color: #fee2e2;
          color: #991b1b;
        }
        .sp-va-risk-pill.neutral {
          background-color: #f3f1ec;
          color: #4e5d59;
        }

        .sp-va-summary-box,
        .sp-va-support-box {
          padding: 18px 20px;
          border-radius: 12px;
          margin-bottom: 18px;
        }

        .sp-va-summary-box {
          background-color: #faf9f6;
          border: 1px solid #eae7df;
        }

        .sp-va-summary-box strong {
          display: block;
          font-size: 0.92rem;
          color: #183f39;
          margin-bottom: 6px;
        }

        .sp-va-summary-box p {
          font-size: 0.94rem;
          line-height: 1.65;
          color: #364542;
        }

        .sp-va-support-box {
          background-color: #f2f8f5;
          border: 1px solid #c3d9ce;
        }

        .sp-va-support-box h3 {
          font-size: 1rem;
          color: #183f39;
          margin-bottom: 8px;
        }

        .sp-va-support-box ul {
          padding-left: 20px;
          color: #1c2523;
          font-size: 0.92rem;
          line-height: 1.7;
        }

        .sp-va-drawer-wrap {
          margin-bottom: 20px;
        }

        .sp-va-drawer-content {
          margin-top: 14px;
          padding: 18px;
          border-radius: 12px;
          background-color: #faf9f6;
          border: 1px solid #eae7df;
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .sp-va-subblock h4 {
          font-size: 0.82rem;
          text-transform: uppercase;
          letter-spacing: 0.06em;
          color: #183f39;
          margin-bottom: 8px;
        }

        .sp-va-param-list {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .sp-va-param-row {
          display: flex;
          justify-content: space-between;
          padding: 8px 12px;
          border-radius: 8px;
          background-color: #ffffff;
          border: 1px solid #eeece6;
          font-size: 0.9rem;
          text-transform: capitalize;
        }

        .sp-va-subblock ul {
          padding-left: 20px;
          font-size: 0.9rem;
          line-height: 1.65;
          color: #364542;
        }

        .sp-va-alert-box {
          padding: 18px 20px;
          border-radius: 12px;
          background-color: #fef2f2;
          border: 1px solid #fecaca;
          color: #991b1b;
          margin-bottom: 20px;
        }

        .sp-va-alert-box strong {
          display: block;
          font-size: 0.98rem;
          margin-bottom: 6px;
        }

        .sp-va-alert-box p {
          font-size: 0.92rem;
          line-height: 1.6;
          margin-bottom: 14px;
        }

        .sp-va-alert-btns,
        .sp-va-footer-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
        }

        .sp-va-footer-actions {
          margin-bottom: 18px;
        }

        .sp-va-disclaimer {
          font-size: 0.82rem;
          line-height: 1.6;
          color: #5c6e69;
        }

        @media (max-width: 720px) {
          .sp-va-header {
            flex-direction: column;
          }

          .sp-va-recorder-card,
          .sp-va-result-card {
            padding: 22px 18px;
          }

          .sp-va-playback-actions button,
          .sp-va-footer-actions button,
          .sp-va-alert-btns button {
            width: 100%;
          }
        }
      `}</style>
    </div>
  );
}

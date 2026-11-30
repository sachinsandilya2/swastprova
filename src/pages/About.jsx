import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

const CONTENT = {
  en: {
    pill: "ABOUT SWASTPROVA & OUR WORK",
    heroTitlePrefix: "Healthier Mind.",
    heroTitleAccent: "Stronger Future.",
    heroSubtitle:
      "Swastprova is a compassionate health, mental wellness, and mentorship platform built to ensure no student or individual has to navigate stress, isolation, or crisis alone.",
    pillarsStrip: [
      { num: "01", label: "Mental Wellness & AI Guidance" },
      { num: "02", label: "Verified Mentors & Psychologists" },
      { num: "03", label: "Safety, Protection & Early Monitoring" },
    ],
    founderEyebrow: "THE FOUNDER & VISION",
    founderTitle: "Built from ground reality, driven by human purpose.",
    founderLead:
      "Swastprova was conceived and built by Sachin Kumar (Abhijit) — a Bachelor of Computer Applications (BCA) student and student innovator from Muzaffarpur, Bihar — with a clear mission: bridging the gap between silent emotional struggle and accessible, stigma-free support.",
    founderPara1:
      "Across colleges and communities in India, thousands of students and young adults carry immense academic pressure, career uncertainty, loneliness, and personal distress without knowing whom to trust or where to turn first. Traditional help often feels distant, expensive, or intimidating.",
    founderPara2:
      "Combining software engineering with empathetic design, Sachin built Swastprova as a complete ecosystem — uniting AI-assisted self-reflection, voice and text distress screening, longitudinal progress tracking, verified peer mentorship, clinical psychologists, and statutory protection pathways under one roof.",
    founderQuote: "“Your well-being matters. Learn. Connect. Grow.”",
    founderBadge: "Founder & Lead Builder • Swastprova",
    workEyebrow: "OUR WORK & PLATFORM ECOSYSTEM",
    workTitle: "What we have built at Swastprova",
    workDesc:
      "Click 'See more +' on any pillar below to explore the technology, workflows, and human-centered principles powering Swastprova.",
    seeMore: "See more +",
    showLess: "Show less −",
    workPillars: [
      {
        id: "ai-compass",
        num: "01",
        tag: "24/7 REFLECTION",
        title: "Life Compass AI & Guided Self-Reflection",
        summary:
          "A calm, judgment-free conversational companion designed to help users organize overwhelming thoughts and take practical next steps.",
        details:
          "Unlike generic chatbots, Life Compass AI is tuned for empathetic listening, grounding exercises, and structured clarity. Users can talk through exam stress, self-doubt, or emotional fatigue at any hour while keeping their personal reflections private.",
        highlights: [
          "Available 24/7 in simple, supportive language",
          "Helps break big worries into calm, manageable daily steps",
          "Built with clear safety boundaries and human escalation links",
        ],
      },
      {
        id: "ps94-monitoring",
        num: "02",
        tag: "DYNAMIC SCREENING",
        title: "PS-94 Dynamic Distress & Voice Screening",
        summary:
          "Longitudinal distress tracking across text assessments and AI-assisted voice screening to detect early escalation signals.",
        details:
          "Mental well-being changes over time. Swastprova records baseline and follow-up scores, calculates trend direction (Improving, Stable, Worsening), and surfaces explainable indicators so users and authorized human reviewers can act early.",
        highlights: [
          "Voice Mental Health Assessment analyzing pacing, pauses, and vocal stress cues",
          "Incident & Personal Distress Assessments with longitudinal history charts",
          "Strict Responsible AI guardrails — screening aid, never a substitute for clinical diagnosis",
        ],
      },
      {
        id: "human-network",
        num: "03",
        tag: "VERIFIED CARE",
        title: "Verified Mentors & Clinical Psychologists",
        summary:
          "Direct 1-on-1 session booking with manually verified student mentors and qualified mental health professionals.",
        details:
          "Every mentor and psychologist on Swastprova goes through administrative credential review before appearing in the public directory. Users can compare specializations, experience, and session fees transparently.",
        highlights: [
          "Dedicated onboarding workflows for Mentors and Clinical Psychologists",
          "Admin verification console ensuring trust, safety, and quality",
          "Seamless 1-on-1 appointment scheduling with email confirmations",
        ],
      },
      {
        id: "protection-safety",
        num: "04",
        tag: "SAFETY & RIGHTS",
        title: "Victim, Witness & Crisis Protection Pathways",
        summary:
          "Immediate access to 24/7 national helplines (112, Tele-MANAS 14416), legal aid awareness, and SC/ST statutory protection guidance.",
        details:
          "When distress is linked to threats, harassment, or social boycott, emotional support alone is not enough. Swastprova integrates safety priority flags, NALSA/DLSA free legal aid information, and One Stop Centre shelter guidance.",
        highlights: [
          "One-tap emergency calling for 112, Tele-MANAS (14416), and Ambulance (108)",
          "Bilingual (English & Hindi) Victim & Witness Protection resource directory",
          "Consolidated Case Dashboard linking assessments with human-in-the-loop review",
        ],
      },
    ],
    valuesEyebrow: "CORE PRINCIPLES",
    valuesTitle: "Values that guide every line of code",
    values: [
      {
        num: "01",
        title: "Compassion Without Stigma",
        text: "Every interface, word, and workflow is crafted to make seeking help feel natural, dignified, and safe.",
      },
      {
        num: "02",
        title: "Human-in-the-Loop Responsibility",
        text: "AI assists with early awareness and organization, while qualified humans remain central to care and safety decisions.",
      },
      {
        num: "03",
        title: "Accessibility for Every Student",
        text: "Built to work smoothly on everyday smartphones in both English and Hindi so support reaches beyond metro cities.",
      },
    ],
    ctaEyebrow: "START YOUR JOURNEY",
    ctaTitle: "Take the first step toward clarity and support.",
    ctaDesc:
      "Explore our bilingual wellness library, run a private check-in, or connect with a mentor or psychologist today.",
    ctaPrimary: "Start Self-Assessment →",
    ctaSecondary: "Explore Mentors",
  },

  hi: {
    pill: "SWASTPROVA और हमारे कार्य के बारे में",
    heroTitlePrefix: "स्वस्थ मन।",
    heroTitleAccent: "मजबूत भविष्य।",
    heroSubtitle:
      "Swastprova एक संवेदनशील मानसिक स्वास्थ्य, जागरूकता और मेंटरशिप प्लेटफॉर्म है — जिसे इस उद्देश्य से बनाया गया है कि किसी भी छात्र या युवा को तनाव, अकेलेपन या संकट का सामना अकेले न करना पड़े।",
    pillarsStrip: [
      { num: "01", label: "मानसिक स्वास्थ्य और AI मार्गदर्शन" },
      { num: "02", label: "प्रमाणित मेंटर्स और साइकोलॉजिस्ट" },
      { num: "03", label: "सुरक्षा, संरक्षण और प्रारंभिक निगरानी" },
    ],
    founderEyebrow: "संस्थापक और दृष्टिकोण (FOUNDER & VISION)",
    founderTitle: "ज़मीनी हकीकत से उपजा विचार, मानवीय उद्देश्य से प्रेरित निर्माण।",
    founderLead:
      "Swastprova की परिकल्पना और निर्माण सचिन कुमार (अभिजीत) — मुजफ्फरपुर, बिहार के एक BCA छात्र और युवा इनोवेटर — द्वारा किया गया है, जिसका स्पष्ट लक्ष्य खामोश मानसिक संघर्ष और सुलभ, सम्मानजनक सहायता के बीच की दूरी को मिटाना है।",
    founderPara1:
      "भारत के कॉलेजों और समाज में हजारों छात्र और युवा परीक्षा के भारी दबाव, करियर की अनिश्चितता, अकेलेपन और पारिवारिक तनाव को भीतर ही भीतर सहते रहते हैं, क्योंकि उन्हें समझ नहीं आता कि किस पर भरोसा करें या शुरुआत कहाँ से करें।",
    founderPara2:
      "सॉफ्टवेयर इंजीनियरिंग को संवेदनशील डिज़ाइन के साथ जोड़ते हुए, सचिन ने Swastprova को एक संपूर्ण इकोसिस्टम के रूप में विकसित किया है — जहाँ AI आधारित आत्म-चिंतन, आवाज़ (Voice) और टेक्स्ट तनाव मूल्यांकन, दैनिक प्रगति ट्रैकिंग, प्रमाणित मेंटर्स, क्लिनिकल साइकोलॉजिस्ट और कानूनी सुरक्षा सहायता एक ही मंच पर उपलब्ध हैं।",
    founderQuote: "“आपका मानसिक स्वास्थ्य महत्वपूर्ण है। सीखें। जुड़ें। आगे बढ़ें।”",
    founderBadge: "संस्थापक एवं मुख्य निर्माता • Swastprova",
    workEyebrow: "हमारा कार्य और प्लेटफॉर्म की विशेषताएं",
    workTitle: "Swastprova पर हमने क्या निर्माण किया है",
    workDesc:
      "नीचे किसी भी स्तंभ के सामने 'और पढ़ें (See more +)' पर क्लिक करें और जानें कि Swastprova की तकनीक और कार्यप्रणाली कैसे लोगों की मदद करती है।",
    seeMore: "और पढ़ें (See more) +",
    showLess: "कम दिखाएं −",
    workPillars: [
      {
        id: "ai-compass",
        num: "01",
        tag: "24/7 संवाद साथी",
        title: "Life Compass AI और निर्देशित आत्म-चिंतन",
        summary:
          "एक शांत और बिना किसी जजमेंट के बात करने वाला AI साथी, जो उलझे हुए विचारों को सुलझाने और सही अगला कदम चुनने में मदद करता है।",
        details:
          "सामान्य चैटबॉट्स के विपरीत, Life Compass AI को सहानुभूतिपूर्ण संवाद, ग्राउंडिंग अभ्यास और स्पष्ट मार्गदर्शन के लिए तैयार किया गया है। छात्र रात में भी परीक्षा के तनाव, आत्म-संदेह या मानसिक थकान पर गोपनीय रूप से बात कर सकते हैं।",
        highlights: [
          "24/7 सरल और संवेदनशील भाषा में उपलब्ध",
          "बड़ी चिंताओं को छोटे, व्यावहारिक दैनिक कदमों में बाँटने में सहायक",
          "स्पष्ट सुरक्षा सीमाओं और विशेषज्ञ सहायता लिंक से जुड़ा हुआ",
        ],
      },
      {
        id: "ps94-monitoring",
        num: "02",
        tag: "डायनामिक स्क्रीनिंग",
        title: "PS-94 डायनामिक तनाव और वॉइस स्क्रीनिंग",
        summary:
          "समय के साथ मानसिक स्थिति में होने वाले बदलावों को समझने के लिए टेक्स्ट मूल्यांकन और AI आधारित आवाज़ (Voice) स्क्रीनिंग।",
        details:
          "मानसिक स्थिति समय के साथ बदलती है। Swastprova पिछले और वर्तमान स्कोर की तुलना करके यह दिखाता है कि स्थिति में सुधार हो रहा है या तनाव बढ़ रहा है, ताकि समय रहते सही सहायता मिल सके।",
        highlights: [
          "Voice Assessment जो बोलने की गति, ठहराव और आवाज़ के तनाव संकेतों का विश्लेषण करता है",
          "ऐतिहासिक चार्ट के साथ Incident और Personal Distress मूल्यांकन",
          "जिम्मेदार AI सिद्धांत — यह केवल प्रारंभिक जांच (Screening) है, डॉक्टर का विकल्प नहीं",
        ],
      },
      {
        id: "human-network",
        num: "03",
        tag: "प्रमाणित विशेषज्ञ",
        title: "प्रमाणित मेंटर्स और क्लिनिकल साइकोलॉजिस्ट",
        summary:
          "सत्यापित वरिष्ठ मेंटर्स और योग्य मनोवैज्ञानिकों (Psychologists) के साथ सीधा 1-on-1 सेशन बुक करने की सुविधा।",
        details:
          "Swastprova पर जुड़ने वाले हर मेंटर और साइकोलॉजिस्ट की योग्यता और विवरण की जांच एडमिन टीम द्वारा की जाती है, ताकि उपयोगकर्ताओं को सुरक्षित और विश्वसनीय मार्गदर्शन मिल सके।",
        highlights: [
          "मेंटर्स और साइकोलॉजिस्ट के लिए अलग-अलग ऑनबोर्डिंग और सत्यापन प्रक्रिया",
          "पारदर्शी विशेषज्ञता, अनुभव और सेशन शुल्क की जानकारी",
          "ईमेल कन्फर्मेशन के साथ आसान 1-on-1 अपॉइंटमेंट बुकिंग",
        ],
      },
      {
        id: "protection-safety",
        num: "04",
        tag: "सुरक्षा और अधिकार",
        title: "पीड़ित, गवाह और आपातकालीन सुरक्षा सहायता",
        summary:
          "24/7 राष्ट्रीय हेल्पलाइन (112, Tele-MANAS 14416), निःशुल्क कानूनी सहायता (NALSA) और SC/ST वैधानिक सुरक्षा मार्गदर्शन।",
        details:
          "जब तनाव किसी धमकी, उत्पीड़न या सामाजिक बहिष्कार से जुड़ा हो, तो केवल भावनात्मक सलाह पर्याप्त नहीं होती। Swastprova सुरक्षा प्राथमिकता अलर्ट, कानूनी अधिकारों और आश्रय केंद्रों की जानकारी भी जोड़ता है।",
        highlights: [
          "112, Tele-MANAS (14416) और एम्बुलेंस (108) के लिए त्वरित कॉल सुविधा",
          "हिंदी और अंग्रेजी दोनों भाषाओं में पीड़ित एवं गवाह सुरक्षा मार्गदर्शिका",
          "Human-in-the-Loop समीक्षा के साथ एकीकृत Case Dashboard",
        ],
      },
    ],
    valuesEyebrow: "हमारे मूल सिद्धांत",
    valuesTitle: "वे मूल्य जो हमारे हर कार्य का मार्गदर्शन करते हैं",
    values: [
      {
        num: "01",
        title: "बिना झिझक संवेदनशील सहयोग",
        text: "हर पेज और फीचर को इस तरह डिज़ाइन किया गया है कि मदद मांगना सहज, सम्मानजनक और सुरक्षित महसूस हो।",
      },
      {
        num: "02",
        title: "मानवीय निर्णय सर्वोपरि (Human-in-the-Loop)",
        text: "AI केवल शुरुआती संकेत पहचानने और विचारों को व्यवस्थित करने में मदद करता है; अंतिम सुरक्षा और स्वास्थ्य निर्णय योग्य विशेषज्ञों के हाथ में रहते हैं।",
      },
      {
        num: "03",
        title: "हर छात्र तक सुलभ पहुंच",
        text: "हिंदी और अंग्रेजी दोनों भाषाओं में सामान्य स्मार्टफोन पर भी तेज़ी से काम करने के लिए निर्मित, ताकि छोटे शहरों और गांवों के छात्रों को भी पूरा लाभ मिले।",
      },
    ],
    ctaEyebrow: "अपनी यात्रा शुरू करें",
    ctaTitle: "स्पष्टता और सहयोग की ओर पहला कदम बढ़ाएं।",
    ctaDesc:
      "हमारे द्विभाषी लेख पढ़ें, गोपनीय आत्म-मूल्यांकन करें या आज ही किसी मेंटर या साइकोलॉजिस्ट से जुड़ें।",
    ctaPrimary: "आत्म-मूल्यांकन शुरू करें →",
    ctaSecondary: "मेंटर्स देखें",
  },
};

const About = () => {
  const navigate = useNavigate();
  const [lang, setLang] = useState("en");
  const [expandedPillar, setExpandedPillar] = useState("ai-compass");

  const t = CONTENT[lang];

  return (
    <main className="sp-about-page">
      {/* ================= HERO + LANGUAGE SWITCHER ================= */}
      <section className="sp-about-hero">
        <div className="sp-container">
          <div className="sp-about-topbar">
            <span className="sp-pill">{t.pill}</span>

            <div
              className="sp-lang-switch"
              role="group"
              aria-label="Language switcher"
            >
              <button
                type="button"
                className={`sp-lang-btn ${lang === "en" ? "active" : ""}`}
                onClick={() => setLang("en")}
              >
                English
              </button>
              <button
                type="button"
                className={`sp-lang-btn ${lang === "hi" ? "active" : ""}`}
                onClick={() => setLang("hi")}
              >
                हिंदी
              </button>
            </div>
          </div>

          <h1>
            {t.heroTitlePrefix}{" "}
            <span className="sp-accent">{t.heroTitleAccent}</span>
          </h1>

          <p className="sp-about-lead">{t.heroSubtitle}</p>

          <div className="sp-pillars-strip">
            {t.pillarsStrip.map((item) => (
              <div key={item.num} className="sp-strip-cell">
                <strong>{item.num}</strong>
                <span>{item.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= FOUNDER & STORY ================= */}
      <section className="sp-founder-section">
        <div className="sp-container sp-founder-grid">
          <div className="sp-founder-copy">
            <span className="sp-kicker">{t.founderEyebrow}</span>
            <h2>{t.founderTitle}</h2>
            <p className="sp-founder-lead">{t.founderLead}</p>
            <p>{t.founderPara1}</p>
            <p>{t.founderPara2}</p>
          </div>

          <aside className="sp-founder-card">
            <span className="sp-founder-eyebrow">SWASTPROVA</span>
            <blockquote>{t.founderQuote}</blockquote>
            <div className="sp-founder-divider" />
            <p className="sp-founder-meta">{t.founderBadge}</p>
          </aside>
        </div>
      </section>

      {/* ================= OUR WORK (LINE-BY-LINE + SEE MORE) ================= */}
      <section className="sp-work-section">
        <div className="sp-container">
          <div className="sp-sec-head">
            <span className="sp-kicker">{t.workEyebrow}</span>
            <h2>{t.workTitle}</h2>
            <p>{t.workDesc}</p>
          </div>

          <div className="sp-work-list">
            {t.workPillars.map((pillar) => {
              const isOpen = expandedPillar === pillar.id;

              return (
                <article
                  key={pillar.id}
                  className={`sp-work-row ${isOpen ? "open" : ""}`}
                >
                  <div className="sp-work-main">
                    <div className="sp-work-info">
                      <div className="sp-work-meta">
                        <span className="sp-work-num">{pillar.num}</span>
                        <span className="sp-work-tag">{pillar.tag}</span>
                      </div>
                      <h3>{pillar.title}</h3>
                      <p>{pillar.summary}</p>
                    </div>

                    <div className="sp-work-actions">
                      <button
                        type="button"
                        className="sp-btn-seemore"
                        onClick={() =>
                          setExpandedPillar((prev) =>
                            prev === pillar.id ? null : pillar.id
                          )
                        }
                        aria-expanded={isOpen}
                      >
                        {isOpen ? t.showLess : t.seeMore}
                      </button>
                    </div>
                  </div>

                  {isOpen && (
                    <div className="sp-work-drawer">
                      <p className="sp-work-details">{pillar.details}</p>
                      <ul className="sp-work-highlights">
                        {pillar.highlights.map((pt, idx) => (
                          <li key={idx}>{pt}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================= CORE VALUES ================= */}
      <section className="sp-values-section">
        <div className="sp-container">
          <div className="sp-sec-head">
            <span className="sp-kicker">{t.valuesEyebrow}</span>
            <h2>{t.valuesTitle}</h2>
          </div>

          <div className="sp-values-grid">
            {t.values.map((val) => (
              <div key={val.num} className="sp-value-card">
                <span className="sp-val-num">{val.num}</span>
                <h3>{val.title}</h3>
                <p>{val.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= BOTTOM CTA ================= */}
      <section className="sp-about-cta-wrap">
        <div className="sp-container">
          <div className="sp-about-cta">
            <div>
              <span className="sp-kicker light">{t.ctaEyebrow}</span>
              <h2>{t.ctaTitle}</h2>
              <p>{t.ctaDesc}</p>
            </div>

            <div className="sp-cta-btns">
              <button
                type="button"
                className="sp-btn-light"
                onClick={() => navigate("/assessment")}
              >
                {t.ctaPrimary}
              </button>
              <button
                type="button"
                className="sp-btn-outline-light"
                onClick={() => navigate("/mentors")}
              >
                {t.ctaSecondary}
              </button>
            </div>
          </div>
        </div>
      </section>

      <style>{`
        .sp-about-page {
          min-height: calc(100vh - 70px);
          background-color: #faf9f6;
          color: #1c2523;
        }

        .sp-container {
          width: 90%;
          max-width: 1120px;
          margin: 0 auto;
        }

        /* HERO */
        .sp-about-hero {
          padding: 54px 0 62px;
          background-color: #faf9f6;
          border-bottom: 1px solid #e3e0d8;
        }

        .sp-about-topbar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 14px;
          margin-bottom: 20px;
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
        }

        .sp-kicker.light {
          color: #a8cbc1;
        }

        .sp-lang-switch {
          display: inline-flex;
          background-color: #ffffff;
          border: 1px solid #cbd5cf;
          border-radius: 10px;
          padding: 3px;
          gap: 3px;
        }

        .sp-lang-btn {
          padding: 7px 16px;
          border-radius: 7px;
          border: none;
          background: transparent;
          color: #4e5d59;
          font-size: 0.86rem;
          font-weight: 600;
          cursor: pointer;
        }

        .sp-lang-btn.active {
          background-color: #183f39;
          color: #ffffff;
        }

        .sp-about-hero h1 {
          font-family: "Fraunces", Georgia, serif;
          font-size: clamp(2.2rem, 4.6vw, 3.5rem);
          line-height: 1.12;
          margin-bottom: 16px;
        }

        .sp-accent {
          color: #183f39;
        }

        .sp-about-lead {
          max-width: 720px;
          font-size: 1.04rem;
          line-height: 1.75;
          color: #4e5d59;
          margin-bottom: 34px;
        }

        .sp-pillars-strip {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          background-color: #ffffff;
          border: 1px solid #e3e0d8;
          border-radius: 14px;
          overflow: hidden;
        }

        .sp-strip-cell {
          padding: 18px 22px;
          border-right: 1px solid #eeece6;
        }

        .sp-strip-cell:last-child {
          border-right: none;
        }

        .sp-strip-cell strong {
          display: block;
          font-family: "Fraunces", Georgia, serif;
          font-size: 1.15rem;
          color: #183f39;
          margin-bottom: 4px;
        }

        .sp-strip-cell span {
          font-size: 0.88rem;
          font-weight: 600;
          color: #364542;
        }

        /* FOUNDER SECTION */
        .sp-founder-section {
          padding: 68px 0;
        }

        .sp-founder-grid {
          display: grid;
          grid-template-columns: 1.35fr 0.85fr;
          gap: 36px;
          align-items: center;
        }

        .sp-founder-copy h2 {
          font-family: "Fraunces", Georgia, serif;
          font-size: clamp(1.75rem, 3.2vw, 2.35rem);
          line-height: 1.18;
          margin: 8px 0 16px;
        }

        .sp-founder-lead {
          font-size: 1.02rem;
          font-weight: 600;
          line-height: 1.7;
          color: #1c2523;
          margin-bottom: 14px;
        }

        .sp-founder-copy p {
          font-size: 0.96rem;
          line-height: 1.75;
          color: #4e5d59;
          margin-bottom: 14px;
        }

        .sp-founder-card {
          background-color: #183f39;
          color: #ffffff;
          border-radius: 18px;
          padding: 36px 32px;
        }

        .sp-founder-eyebrow {
          display: block;
          font-size: 0.72rem;
          font-weight: 700;
          letter-spacing: 0.12em;
          color: #a8cbc1;
          margin-bottom: 16px;
        }

        .sp-founder-card blockquote {
          font-family: "Fraunces", Georgia, serif;
          font-size: 1.45rem;
          line-height: 1.35;
          color: #ffffff;
          margin: 0;
        }

        .sp-founder-divider {
          width: 48px;
          height: 3px;
          background-color: #a8cbc1;
          border-radius: 4px;
          margin: 22px 0 16px;
        }

        .sp-founder-meta {
          font-size: 0.86rem;
          color: #d6e4de;
        }

        /* WORK SECTION */
        .sp-work-section {
          padding: 68px 0;
          background-color: #f3f1ec;
          border-top: 1px solid #e3e0d8;
          border-bottom: 1px solid #e3e0d8;
        }

        .sp-sec-head {
          max-width: 720px;
          margin-bottom: 30px;
        }

        .sp-sec-head h2 {
          font-family: "Fraunces", Georgia, serif;
          font-size: clamp(1.7rem, 3.2vw, 2.35rem);
          margin: 8px 0 10px;
        }

        .sp-sec-head p {
          font-size: 0.96rem;
          line-height: 1.7;
          color: #4e5d59;
        }

        .sp-work-list {
          display: flex;
          flex-direction: column;
          gap: 14px;
        }

        .sp-work-row {
          background-color: #ffffff;
          border: 1px solid #e3e0d8;
          border-radius: 16px;
          padding: 24px 28px;
        }

        .sp-work-row:hover,
        .sp-work-row.open {
          border-color: #183f39;
        }

        .sp-work-main {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 24px;
        }

        .sp-work-meta {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 8px;
        }

        .sp-work-num {
          font-size: 0.76rem;
          font-weight: 700;
          padding: 3px 8px;
          border-radius: 6px;
          background-color: #e6efe9;
          color: #183f39;
        }

        .sp-work-tag {
          font-size: 0.74rem;
          font-weight: 700;
          letter-spacing: 0.06em;
          color: #5c6e69;
        }

        .sp-work-info h3 {
          font-family: "Fraunces", Georgia, serif;
          font-size: 1.32rem;
          margin-bottom: 6px;
        }

        .sp-work-info p {
          font-size: 0.94rem;
          line-height: 1.65;
          color: #4e5d59;
        }

        .sp-btn-seemore {
          padding: 11px 18px;
          border-radius: 10px;
          border: 1.5px solid #183f39;
          background-color: #e6efe9;
          color: #183f39;
          font-size: 0.88rem;
          font-weight: 600;
          cursor: pointer;
          white-space: nowrap;
        }

        .sp-btn-seemore:hover {
          background-color: #183f39;
          color: #ffffff;
        }

        .sp-work-drawer {
          margin-top: 20px;
          padding-top: 20px;
          border-top: 1px solid #ece9e1;
        }

        .sp-work-details {
          font-size: 0.94rem;
          line-height: 1.7;
          color: #364542;
          margin-bottom: 14px;
        }

        .sp-work-highlights {
          padding-left: 20px;
          display: flex;
          flex-direction: column;
          gap: 7px;
          font-size: 0.92rem;
          color: #1c2523;
        }

        /* VALUES */
        .sp-values-section {
          padding: 68px 0 36px;
        }

        .sp-values-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 18px;
        }

        .sp-value-card {
          background-color: #ffffff;
          border: 1px solid #e3e0d8;
          border-radius: 16px;
          padding: 26px 24px;
        }

        .sp-val-num {
          display: inline-block;
          font-size: 0.78rem;
          font-weight: 700;
          padding: 3px 9px;
          border-radius: 6px;
          background-color: #e6efe9;
          color: #183f39;
          margin-bottom: 14px;
        }

        .sp-value-card h3 {
          font-family: "Fraunces", Georgia, serif;
          font-size: 1.22rem;
          margin-bottom: 8px;
        }

        .sp-value-card p {
          font-size: 0.92rem;
          line-height: 1.65;
          color: #4e5d59;
        }

        /* CTA */
        .sp-about-cta-wrap {
          padding: 36px 0 76px;
        }

        .sp-about-cta {
          background-color: #183f39;
          color: #ffffff;
          border-radius: 18px;
          padding: 36px 38px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 24px;
        }

        .sp-about-cta h2 {
          font-family: "Fraunces", Georgia, serif;
          font-size: 1.65rem;
          color: #ffffff;
          margin: 6px 0 8px;
        }

        .sp-about-cta p {
          font-size: 0.95rem;
          color: #d6e4de;
          max-width: 580px;
        }

        .sp-cta-btns {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
        }

        .sp-btn-light {
          padding: 13px 20px;
          border-radius: 10px;
          border: none;
          background-color: #ffffff;
          color: #183f39;
          font-weight: 600;
          cursor: pointer;
          white-space: nowrap;
        }

        .sp-btn-outline-light {
          padding: 13px 20px;
          border-radius: 10px;
          border: 1px solid rgba(255, 255, 255, 0.38);
          background: transparent;
          color: #ffffff;
          font-weight: 600;
          cursor: pointer;
          white-space: nowrap;
        }

        @media (max-width: 860px) {
          .sp-founder-grid,
          .sp-values-grid {
            grid-template-columns: 1fr;
          }

          .sp-work-main,
          .sp-about-cta {
            flex-direction: column;
            align-items: flex-start;
          }
        }

        @media (max-width: 640px) {
          .sp-pillars-strip {
            grid-template-columns: 1fr;
          }

          .sp-strip-cell {
            border-right: none;
            border-bottom: 1px solid #eeece6;
          }

          .sp-strip-cell:last-child {
            border-bottom: none;
          }

          .sp-work-row,
          .sp-about-cta {
            padding: 20px 18px;
          }

          .sp-btn-seemore,
          .sp-cta-btns,
          .sp-cta-btns button {
            width: 100%;
          }
        }
      `}</style>
    </main>
  );
};

export default About;
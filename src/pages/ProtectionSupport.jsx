import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

const CONTENT = {
  en: {
    pill: "SAFETY & PROTECTION SUPPORT",
    title: "Victim & Witness Protection Support",
    subtitle:
      "If you are facing threats, intimidation, harassment, social boycott, or feel unsafe, this guide helps you understand your rights and connect with verified safety, legal, and shelter pathways.",
    backBtn: "← Go Back",
    urgentTitle: "Immediate Physical Danger or Threat?",
    urgentText:
      "If you are in immediate danger, contact local police (112) or emergency services right away. Do not wait for an online assessment when urgent physical safety is at risk.",
    urgentBtn: "Get Emergency Help (112 / Helplines) →",
    directoryEyebrow: "PROTECTION & LEGAL PATHWAYS",
    directoryTitle: "Comprehensive support pathways available to you",
    directoryDesc:
      "Each pathway below includes a direct action button on the right, plus a 'See more +' drawer explaining eligibility, legal rights, and step-by-step procedures.",
    seeMore: "See more +",
    showLess: "Show less −",
    whoHeading: "Who is eligible?",
    rightsHeading: "Legal rights & institutional provisions",
    stepsHeading: "Immediate practical steps to take",
    pathways: [
      {
        id: "victim-protection",
        number: "01",
        tag: "PERSONAL SAFETY",
        title: "Victim Protection",
        summary:
          "Structured safety planning, threat monitoring, and institutional escalation for individuals facing retaliation or danger after reporting an incident.",
        btnText: "Start Safety Check-In",
        route: "/assessment",
        eligibility:
          "Any complainant or survivor experiencing direct threats, stalking, coercion, or fear of retaliation from accused persons or their associates.",
        rights:
          "Under Indian criminal procedure and victim protection frameworks, complainants have the right to seek police protection, confidential recording of statements, and protection against intimidation.",
        steps: [
          "Document every threat call, message, or incident with date, time, and screenshots.",
          "Complete a Swastprova Distress & Safety Assessment so high-risk flags are recorded.",
          "Submit a written request for protection to the local Superintendent of Police (SP) or Magistrate.",
          "Inform a trusted family member, mentor, or legal aid advocate about your location.",
        ],
      },
      {
        id: "witness-protection",
        number: "02",
        tag: "CASE INTEGRITY",
        title: "Witness Protection",
        summary:
          "Dedicated protection pathways for witnesses experiencing pressure, bribes, social threats, or intimidation to stay silent or change testimony.",
        btnText: "Request Witness Support",
        route: "/contact",
        eligibility:
          "Any eyewitness or material witness in a criminal or civil proceeding who faces intimidation or threat to life, reputation, or livelihood.",
        rights:
          "Under the Witness Protection Scheme (approved by the Supreme Court of India), witnesses can apply for identity protection, police escort to court, camera-recorded testimony, and threat-level categorization.",
        steps: [
          "File a Witness Protection Application before the Competent Authority (headed by the District & Sessions Judge).",
          "Request in-camera (private) hearing or video-conferencing testimony if facing the accused causes fear.",
          "Report any attempt to pressurize or bribe you immediately to the Investigating Officer and court.",
          "Reach out to Swastprova support to connect with legal assistance.",
        ],
      },
      {
        id: "legal-assistance",
        number: "03",
        tag: "FREE LEGAL AID",
        title: "Legal Assistance & Rights",
        summary:
          "Connect with free government legal aid (NALSA/DLSA) or verified legal professionals to understand FIR registration, bail opposition, and court rights.",
        btnText: "Seek Legal Support",
        route: "/contact",
        eligibility:
          "Women, children, members of SC/ST communities, victims of trafficking/abuse, and individuals below prescribed income limits are entitled to free legal aid.",
        rights:
          "Article 39A of the Constitution and the Legal Services Authorities Act guarantee free legal representation, court fee waivers, and the right to a Zero FIR at any police station regardless of jurisdiction.",
        steps: [
          "Call NALSA National Legal Aid Helpline at 15100 for free legal advice.",
          "Visit your District Legal Services Authority (DLSA) office inside the District Court complex.",
          "Always ask for a free stamped copy of your FIR (a mandatory legal right).",
          "Keep copies of medical reports (MLC), complaints, and police diary numbers safely.",
        ],
      },
      {
        id: "relocation-shelter",
        number: "04",
        tag: "SAFE HOUSING",
        title: "Relocation & Safe Shelter",
        summary:
          "Emergency short-stay homes, One Stop Centres (Sakhi), and temporary relocation guidance when staying at your current address is unsafe.",
        btnText: "Explore Safety Options",
        route: "/contact",
        eligibility:
          "Individuals forced to leave home due to domestic violence, honour-related threats, caste-based social boycott, or severe neighbourhood hostility.",
        rights:
          "Government-run One Stop Centres (Sakhi), Swadhar Greh, and Childline/Youth shelters provide temporary accommodation, food, medical aid, and police coordination.",
        steps: [
          "Call Women Helpline 181 or Emergency 112 to locate the nearest Sakhi One Stop Centre.",
          "Carry essential documents (ID proof, educational certificates, medical records) if relocating.",
          "Request temporary relocation orders through the District Magistrate or Protection Officer.",
          "Avoid sharing your new temporary location publicly on social media.",
        ],
      },
      {
        id: "mental-health",
        number: "05",
        tag: "TRAUMA RECOVERY",
        title: "Trauma & Mental Health Support",
        summary:
          "Confidential emotional stabilization and clinical psychological care for anxiety, nightmares, hypervigilance, and trauma after distressing events.",
        btnText: "Mental Health Check-In",
        route: "/assessment",
        eligibility:
          "Anyone experiencing acute stress, panic, sleep loss, emotional numbness, or fear following harassment, abuse, or prolonged conflict.",
        rights:
          "Emotional trauma after an incident is a normal human response, not a weakness. Confidential counselling helps rebuild safety and emotional stability.",
        steps: [
          "Take a private Swastprova Stress & Trauma Assessment to track your emotional load.",
          "Talk with Swastprova AI late at night when anxiety or overthinking spikes.",
          "Book a confidential session with a verified Swastprova psychologist.",
          "Call Tele-MANAS (14416) anytime for free 24/7 government mental health support.",
        ],
      },
      {
        id: "helpline-assistance",
        number: "06",
        tag: "24/7 HELPLINES",
        title: "Helpline & Institutional Assistance",
        summary:
          "Direct escalation channels and official toll-free helplines for police, women's safety, cybercrime, and human rights commissions.",
        btnText: "Contact Support Team",
        route: "/contact",
        eligibility:
          "Open to all citizens, students, witnesses, and family members seeking immediate institutional guidance.",
        rights:
          "Key National Toll-Free Numbers: Emergency Police/Fire/Ambulance (112), Women Helpline (181), Cybercrime Helpline (1930), Tele-MANAS Mental Health (14416), NALSA Legal Aid (15100).",
        steps: [
          "Save 112, 181, 1930, and 14416 in your phone speed-dial.",
          "For online blackmail, morphing, or cyber harassment, report immediately on cybercrime.gov.in or call 1930.",
          "Use Swastprova's Contact page to reach our support coordination team.",
          "Keep a written log of complaint reference numbers from every call.",
        ],
      },
    ],
    scstTitle: "SC/ST-Related Incident & Atrocity Support",
    scstText:
      "If the reported incident involves caste-based discrimination, abuse, threat, or social boycott, specialized statutory protections apply under the Scheduled Castes and Scheduled Tribes (Prevention of Atrocities) Act. Victims and witnesses are entitled to immediate FIR registration, travelling/maintenance allowance during investigation, travelling expenses for court hearings, socio-economic rehabilitation, and dedicated special court proceedings.",
    scstNote:
      "Important Note: Swastprova helps connect you with information and support pathways. It does not legally determine whether an incident constitutes an offence — formal legal determination is made by authorized police, courts, or legal professionals.",
    privacyTitle: "Privacy, Consent & Digital Safety",
    privacyText:
      "Your safety-related records are handled with strict confidentiality. If someone monitors your phone or browser, consider using private/incognito browsing and sharing sensitive details only through trusted, verified channels.",
  },

  hi: {
    pill: "सुरक्षा और संरक्षण सहायता (SAFETY & PROTECTION)",
    title: "पीड़ित एवं गवाह सुरक्षा सहायता",
    subtitle:
      "यदि आप धमकियों, डराने-धमकाने, उत्पीड़न, सामाजिक बहिष्कार का सामना कर रहे हैं या असुरक्षित महसूस कर रहे हैं, तो यह गाइड आपको आपके कानूनी अधिकारों और सुरक्षित सहायता मार्गों से जोड़ने में मदद करती है।",
    backBtn: "← वापस जाएं",
    urgentTitle: "क्या आप तत्काल शारीरिक खतरे में हैं?",
    urgentText:
      "यदि आप तत्काल खतरे में हैं, तो तुरंत स्थानीय पुलिस (112) या आपातकालीन सेवाओं से संपर्क करें। शारीरिक सुरक्षा को खतरा होने पर ऑनलाइन मूल्यांकन का इंतज़ार न करें।",
    urgentBtn: "आपातकालीन सहायता प्राप्त करें (112) →",
    directoryEyebrow: "सुरक्षा एवं कानूनी सहायता मार्ग",
    directoryTitle: "आपके लिए उपलब्ध प्रमुख सुरक्षा और सहायता विकल्प",
    directoryDesc:
      "नीचे हर सहायता मार्ग के सामने सीधा बटन दिया गया है, और 'और पढ़ें (See more +)' पर क्लिक करके आप पात्रता, कानूनी अधिकार और ज़रूरी कदम विस्तार से पढ़ सकते हैं।",
    seeMore: "और पढ़ें (See more) +",
    showLess: "कम दिखाएं −",
    whoHeading: "यह सहायता किसके लिए है?",
    rightsHeading: "कानूनी अधिकार और सरकारी प्रावधान",
    stepsHeading: "तुरंत उठाने योग्य व्यावहारिक कदम",
    pathways: [
      {
        id: "victim-protection",
        number: "01",
        tag: "व्यक्तिगत सुरक्षा (VICTIM PROTECTION)",
        title: "पीड़ित सुरक्षा सहायता",
        summary:
          "शिकायत दर्ज करने या किसी घटना के बाद बदले की कार्रवाई, पीछा करने या धमकी का सामना कर रहे व्यक्तियों के लिए सुरक्षा योजना और सहायता।",
        btnText: "सुरक्षा जांच शुरू करें",
        route: "/assessment",
        eligibility:
          "कोई भी शिकायतकर्ता या पीड़ित जिसे आरोपी पक्ष या उनके सहयोगियों से सीधी धमकी, दबाव या असुरक्षा का सामना करना पड़ रहा है।",
        rights:
          "भारतीय आपराधिक कानून और पीड़ित सुरक्षा ढांचे के तहत शिकायतकर्ता को पुलिस सुरक्षा मांगने, गोपनीय बयान दर्ज कराने और धमकी से सुरक्षा पाने का अधिकार है।",
        steps: [
          "हर धमकी भरे कॉल, मैसेज या घटना का समय, तारीख और स्क्रीनशॉट सुरक्षित रखें।",
          "Swastprova पर तनाव और सुरक्षा मूल्यांकन पूरा करें ताकि उच्च-जोखिम संकेत रिकॉर्ड हो सकें।",
          "स्थानीय पुलिस अधीक्षक (SP) या मजिस्ट्रेट को सुरक्षा के लिए लिखित आवेदन दें।",
          "अपने स्थान और स्थिति की जानकारी किसी भरोसेमंद परिजन या वकील को ज़रूर दें।",
        ],
      },
      {
        id: "witness-protection",
        number: "02",
        tag: "गवाह सुरक्षा (WITNESS PROTECTION)",
        title: "गवाह सुरक्षा योजना",
        summary:
          "किसी मामले में गवाही देने वाले व्यक्तियों को चुप रहने या बयान बदलने के लिए डराने, धमकाने या दबाव डालने से बचाने हेतु विशेष सहायता।",
        btnText: "गवाह सहायता मांगें",
        route: "/contact",
        eligibility:
          "किसी भी आपराधिक या दीवानी मामले का प्रत्यक्षदर्शी या महत्वपूर्ण गवाह जिसे जान, सम्मान या आजीविका का खतरा हो।",
        rights:
          "सुप्रीम कोर्ट द्वारा अनुमोदित 'Witness Protection Scheme' के तहत गवाह पहचान गोपनीय रखने, कोर्ट तक पुलिस एस्कॉर्ट और इन-कैमरा (बंद कमरे में) गवाही के लिए आवेदन कर सकते हैं।",
        steps: [
          "जिला एवं सत्र न्यायाधीश की अध्यक्षता वाली सक्षम प्राधिकारी (Competent Authority) के समक्ष गवाह सुरक्षा आवेदन दें।",
          "यदि आरोपी के सामने गवाही देने से डर लगता है, तो वीडियो कॉन्फ्रेंसिंग या इन-कैमरा सुनवाई का अनुरोध करें।",
          "दबाव या रिश्वत की किसी भी कोशिश की सूचना तुरंत जांच अधिकारी (IO) और न्यायालय को दें।",
          "कानूनी सहायता से जुड़ने के लिए Swastprova सपोर्ट टीम से संपर्क करें।",
        ],
      },
      {
        id: "legal-assistance",
        number: "03",
        tag: "निःशुल्क कानूनी सहायता (FREE LEGAL AID)",
        title: "कानूनी सहायता और अधिकार",
        summary:
          "FIR दर्ज कराने, जमानत का विरोध करने और अदालती अधिकारों को समझने के लिए निःशुल्क सरकारी कानूनी सहायता (NALSA/DLSA) या वकीलों से जुड़ें।",
        btnText: "कानूनी सहायता लें",
        route: "/contact",
        eligibility:
          "महिलाएं, बच्चे, अनुसूचित जाति/जनजाति (SC/ST) समुदाय के सदस्य, हिंसा पीड़ित और निर्धारित आय सीमा से नीचे के नागरिक निःशुल्क कानूनी सहायता के पात्र हैं।",
        rights:
          "संविधान के अनुच्छेद 39A के तहत निःशुल्क वकील, कोर्ट फीस में छूट और किसी भी पुलिस थाने में 'Zero FIR' दर्ज कराने का कानूनी अधिकार प्राप्त है।",
        steps: [
          "निःशुल्क कानूनी सलाह के लिए राष्ट्रीय विधिक सेवा प्राधिकरण (NALSA) हेल्पलाइन 15100 पर कॉल करें।",
          "अपने जिला न्यायालय परिसर स्थित जिला विधिक सेवा प्राधिकरण (DLSA) कार्यालय से संपर्क करें।",
          "अपनी FIR की निःशुल्क मुहर लगी प्रति (Free Copy) ज़रूर प्राप्त करें — यह आपका कानूनी अधिकार है।",
          "मेडिकल रिपोर्ट (MLC), शिकायत पत्र और रोजनामचा (DD) नंबर की प्रतियां सुरक्षित रखें।",
        ],
      },
      {
        id: "relocation-shelter",
        number: "04",
        tag: "सुरक्षित आश्रय (SAFE SHELTER)",
        title: "अस्थायी स्थानांतरण और सुरक्षित आश्रय",
        summary:
          "जब वर्तमान पते पर रहना असुरक्षित हो, तो सरकारी वन स्टॉप सेंटर (सखी), शॉर्ट-स्टे होम और अस्थायी सुरक्षित आवास की जानकारी प्राप्त करें।",
        btnText: "सुरक्षा विकल्प देखें",
        route: "/contact",
        eligibility:
          "घरेलू हिंसा, सामाजिक बहिष्कार या गंभीर स्थानीय विरोध के कारण घर छोड़ने के लिए मजबूर हुए व्यक्ति।",
        rights:
          "सरकारी वन स्टॉप सेंटर (Sakhi), स्वाधार गृह और संरक्षण अधिकारी अस्थायी आवास, भोजन, चिकित्सा सहायता और पुलिस समन्वय प्रदान करते हैं।",
        steps: [
          "नज़दीकी सखी वन स्टॉप सेंटर की जानकारी के लिए महिला हेल्पलाइन 181 या आपातकालीन नंबर 112 पर कॉल करें।",
          "सुरक्षित स्थान पर जाते समय ज़रूरी दस्तावेज़ (पहचान पत्र, शैक्षणिक प्रमाण पत्र, मेडिकल रिकॉर्ड) साथ रखें।",
          "जिला मजिस्ट्रेट या संरक्षण अधिकारी के माध्यम से अस्थायी सुरक्षा आदेश का अनुरोध करें।",
          "सोशल मीडिया पर अपना नया या अस्थायी पता साझा न करें।",
        ],
      },
      {
        id: "mental-health",
        number: "05",
        tag: "मानसिक स्वास्थ्य एवं ट्रॉमा रिकवरी",
        title: "मानसिक स्वास्थ्य और काउंसलिंग सहायता",
        summary:
          "किसी कठिन या भयावह घटना के बाद होने वाली घबराहट, नींद न आने, डर और मानसिक आघात (Trauma) से उबरने के लिए गोपनीय मनोवैज्ञानिक सहायता।",
        btnText: "मानसिक स्वास्थ्य जांच करें",
        route: "/assessment",
        eligibility:
          "उत्पीड़न, धमकी या लंबे तनाव के बाद घबराहट, बुरे सपने, असुरक्षा या मानसिक थकान महसूस कर रहा कोई भी व्यक्ति।",
        rights:
          "किसी अप्रिय घटना के बाद मानसिक तनाव महसूस होना स्वाभाविक है, कमज़ोरी नहीं। गोपनीय काउंसलिंग आपको फिर से आत्मविश्वास और शांति पाने में मदद करती है।",
        steps: [
          "अपनी मानसिक स्थिति समझने के लिए Swastprova पर निजी Stress & Trauma Assessment लें।",
          "रात में ज़्यादा घबराहट या ओवरथिंकिंग होने पर Swastprova AI से बात करें।",
          "Swastprova के प्रमाणित साइकोलॉजिस्ट के साथ गोपनीय सेशन बुक करें।",
          "24/7 निःशुल्क सरकारी मानसिक स्वास्थ्य सहायता के लिए Tele-MANAS (14416) पर कॉल करें।",
        ],
      },
      {
        id: "helpline-assistance",
        number: "06",
        tag: "24/7 हेल्पलाइन और संस्थागत मदद",
        title: "हेल्पलाइन और आधिकारिक सहायता चैनल",
        summary:
          "पुलिस, महिला सुरक्षा, साइबर क्राइम और मानवाधिकार आयोग के आधिकारिक टोल-फ्री हेल्पलाइन नंबर और त्वरित संपर्क माध्यम।",
        btnText: "सपोर्ट टीम से संपर्क करें",
        route: "/contact",
        eligibility:
          "त्वरित संस्थागत मार्गदर्शन चाहने वाले सभी नागरिकों, छात्रों, गवाहों और परिजनों के लिए उपलब्ध।",
        rights:
          "प्रमुख राष्ट्रीय टोल-फ्री नंबर: आपातकालीन पुलिस/एम्बुलेंस (112), महिला हेल्पलाइन (181), साइबर क्राइम हेल्पलाइन (1930), Tele-MANAS मानसिक स्वास्थ्य (14416), NALSA कानूनी सहायता (15100)।",
        steps: [
          "अपने फोन में 112, 181, 1930 और 14416 नंबर सेव रखें।",
          "ऑनलाइन ब्लैकमेल, फोटो से छेड़छाड़ या साइबर धमकी की स्थिति में तुरंत cybercrime.gov.in पर या 1930 पर रिपोर्ट करें।",
          "सहायता समन्वय के लिए Swastprova के Contact पेज पर संदेश भेजें।",
          "हर कॉल और शिकायत का रेफरेंस नंबर डायरी में नोट करके रखें।",
        ],
      },
    ],
    scstTitle: "SC/ST से जुड़ी घटनाओं और अत्याचार निवारण सहायता",
    scstText:
      "यदि रिपोर्ट की गई घटना जातिगत भेदभाव, दुर्व्यवहार, धमकी या सामाजिक बहिष्कार से जुड़ी है, तो अनुसूचित जाति और अनुसूचित जनजाति (अत्याचार निवारण) अधिनियम के तहत विशेष वैधानिक सुरक्षा लागू होती है। इसके अंतर्गत पीड़ित और गवाह तत्काल FIR दर्ज कराने, जांच व सुनवाई के दौरान यात्रा/भरण-पोषण भत्ता, सामाजिक-आर्थिक पुनर्वास और विशेष न्यायालय में त्वरित सुनवाई के हकदार हैं।",
    scstNote:
      "महत्वपूर्ण नोट: Swastprova आपको सही जानकारी और सहायता मार्गों से जोड़ने में मदद करता है। यह मंच कानूनी रूप से यह तय नहीं करता कि कोई घटना अपराध की श्रेणी में आती है या नहीं — इसका औपचारिक निर्णय अधिकृत पुलिस, न्यायालय या कानूनी विशेषज्ञ द्वारा किया जाता है।",
    privacyTitle: "गोपनीयता, सहमति और डिजिटल सुरक्षा",
    privacyText:
      "आपकी सुरक्षा से जुड़ी जानकारी को सख्त गोपनीयता के साथ संभाला जाता है। यदि आपको संदेह है कि कोई आपके फोन या ब्राउज़र की निगरानी कर रहा है, तो प्राइवेट/Incognito मोड का उपयोग करें और संवेदनशील जानकारी केवल विश्वसनीय व अधिकृत माध्यमों से ही साझा करें।",
  },
};

export default function ProtectionSupport() {
  const navigate = useNavigate();

  const [lang, setLang] = useState("en");
  const [expandedId, setExpandedId] = useState("victim-protection");

  const t = CONTENT[lang];

  const toggleExpand = (id) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  return (
    <div className="sp-prot-page">
      {/* ================= HERO + LANGUAGE SWITCHER ================= */}
      <section className="sp-prot-hero">
        <div className="sp-container">
          <div className="sp-prot-topbar">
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

          <h1>{t.title}</h1>
          <p className="sp-prot-subtitle">{t.subtitle}</p>
        </div>
      </section>

      <div className="sp-container sp-prot-body">
        {/* ================= IMMEDIATE EMERGENCY BANNER ================= */}
        <section className="sp-urgent-banner" role="alert">
          <div>
            <h2>{t.urgentTitle}</h2>
            <p>{t.urgentText}</p>
          </div>
          <button
            type="button"
            className="sp-btn-danger"
            onClick={() => navigate("/emergency-support")}
          >
            {t.urgentBtn}
          </button>
        </section>

        {/* ================= LINE-BY-LINE PROTECTION PATHWAYS ================= */}
        <section className="sp-pathways-section">
          <div className="sp-sec-head">
            <span className="sp-eyebrow">{t.directoryEyebrow}</span>
            <h2>{t.directoryTitle}</h2>
            <p>{t.directoryDesc}</p>
          </div>

          <div className="sp-pathway-list">
            {t.pathways.map((item) => {
              const isOpen = expandedId === item.id;

              return (
                <article
                  key={item.id}
                  className={`sp-pathway-row ${isOpen ? "open" : ""}`}
                >
                  {/* MAIN VISIBLE ROW */}
                  <div className="sp-pw-main">
                    <div className="sp-pw-info">
                      <div className="sp-pw-meta">
                        <span className="sp-pw-num">{item.number}</span>
                        <span className="sp-pw-tag">{item.tag}</span>
                      </div>
                      <h3>{item.title}</h3>
                      <p>{item.summary}</p>
                    </div>

                    <div className="sp-pw-actions">
                      <button
                        type="button"
                        className="sp-btn-primary"
                        onClick={() => navigate(item.route)}
                      >
                        {item.btnText} →
                      </button>

                      <button
                        type="button"
                        className="sp-btn-seemore"
                        onClick={() => toggleExpand(item.id)}
                        aria-expanded={isOpen}
                      >
                        {isOpen ? t.showLess : t.seeMore}
                      </button>
                    </div>
                  </div>

                  {/* EXPANDABLE "SEE MORE" DETAILED DRAWER */}
                  {isOpen && (
                    <div className="sp-pw-drawer">
                      <div className="sp-pw-two-col">
                        <div className="sp-pw-box">
                          <h4>{t.whoHeading}</h4>
                          <p>{item.eligibility}</p>
                        </div>

                        <div className="sp-pw-box">
                          <h4>{t.rightsHeading}</h4>
                          <p>{item.rights}</p>
                        </div>
                      </div>

                      <div className="sp-pw-steps">
                        <h4>{t.stepsHeading}</h4>
                        <ul>
                          {item.steps.map((step, idx) => (
                            <li key={idx}>{step}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </section>

        {/* ================= SC/ST STATUTORY SUPPORT ================= */}
        <section className="sp-scst-card">
          <h2>{t.scstTitle}</h2>
          <p>{t.scstText}</p>
          <div className="sp-scst-note">{t.scstNote}</div>
        </section>

        {/* ================= PRIVACY & DIGITAL SAFETY ================= */}
        <section className="sp-privacy-card">
          <strong>{t.privacyTitle}</strong>
          <p>{t.privacyText}</p>
        </section>

        {/* ================= BACK BUTTON ================= */}
        <div className="sp-back-row">
          <button
            type="button"
            className="sp-btn-secondary"
            onClick={() => navigate(-1)}
          >
            {t.backBtn}
          </button>
        </div>
      </div>

      <style>{`
        .sp-prot-page {
          min-height: calc(100vh - 70px);
          background-color: #faf9f6;
          color: #1c2523;
          padding-bottom: 72px;
        }

        .sp-container {
          width: 90%;
          max-width: 1120px;
          margin: 0 auto;
        }

        /* BUTTONS */
        .sp-btn-primary {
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

        .sp-btn-primary:hover {
          background-color: #24574f;
        }

        .sp-btn-secondary {
          padding: 12px 20px;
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
          padding: 11px 16px;
          border-radius: 10px;
          border: 1px solid #183f39;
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

        .sp-btn-danger:hover {
          background-color: #991b1b;
        }

        /* HERO */
        .sp-prot-hero {
          padding: 50px 0 54px;
          background-color: #faf9f6;
          border-bottom: 1px solid #e3e0d8;
        }

        .sp-prot-topbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 14px;
          margin-bottom: 18px;
        }

        .sp-pill {
          display: inline-block;
          padding: 6px 14px;
          border-radius: 999px;
          background-color: #fee2e2;
          color: #991b1b;
          font-size: 0.76rem;
          font-weight: 700;
          letter-spacing: 0.06em;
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

        .sp-prot-hero h1 {
          font-family: "Fraunces", Georgia, serif;
          font-size: clamp(2rem, 4.2vw, 3.1rem);
          line-height: 1.15;
          margin-bottom: 14px;
        }

        .sp-prot-subtitle {
          max-width: 720px;
          font-size: 1.02rem;
          line-height: 1.7;
          color: #4e5d59;
        }

        .sp-prot-body {
          padding-top: 32px;
        }

        /* URGENT BANNER */
        .sp-urgent-banner {
          background-color: #fef2f2;
          border: 1px solid #fecaca;
          border-radius: 16px;
          padding: 24px 28px;
          margin-bottom: 40px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 24px;
        }

        .sp-urgent-banner h2 {
          font-family: "Fraunces", Georgia, serif;
          font-size: 1.35rem;
          color: #991b1b;
          margin-bottom: 6px;
        }

        .sp-urgent-banner p {
          font-size: 0.94rem;
          line-height: 1.6;
          color: #7f1d1d;
          max-width: 640px;
        }

        /* SECTION HEADER */
        .sp-sec-head {
          max-width: 740px;
          margin-bottom: 28px;
        }

        .sp-eyebrow {
          display: block;
          font-size: 0.74rem;
          font-weight: 700;
          letter-spacing: 0.09em;
          color: #183f39;
          margin-bottom: 8px;
        }

        .sp-sec-head h2 {
          font-family: "Fraunces", Georgia, serif;
          font-size: clamp(1.65rem, 3vw, 2.25rem);
          margin-bottom: 8px;
        }

        .sp-sec-head p {
          font-size: 0.96rem;
          line-height: 1.65;
          color: #4e5d59;
        }

        /* PATHWAY ROWS */
        .sp-pathway-list {
          display: flex;
          flex-direction: column;
          gap: 16px;
          margin-bottom: 36px;
        }

        .sp-pathway-row {
          background-color: #ffffff;
          border: 1px solid #e3e0d8;
          border-radius: 16px;
          padding: 24px 28px;
          transition: border-color 0.2s ease, box-shadow 0.2s ease;
        }

        .sp-pathway-row:hover,
        .sp-pathway-row.open {
          border-color: #183f39;
          box-shadow: 0 8px 24px rgba(24, 63, 57, 0.06);
        }

        .sp-pw-main {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 24px;
        }

        .sp-pw-info {
          flex: 1;
          min-width: 0;
        }

        .sp-pw-meta {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 8px;
        }

        .sp-pw-num {
          font-size: 0.78rem;
          font-weight: 700;
          color: #183f39;
          background-color: #e6efe9;
          padding: 3px 9px;
          border-radius: 6px;
        }

        .sp-pw-tag {
          font-size: 0.74rem;
          font-weight: 700;
          letter-spacing: 0.06em;
          color: #5c6e69;
        }

        .sp-pw-info h3 {
          font-family: "Fraunces", Georgia, serif;
          font-size: 1.32rem;
          margin-bottom: 6px;
        }

        .sp-pw-info p {
          font-size: 0.94rem;
          line-height: 1.65;
          color: #4e5d59;
        }

        .sp-pw-actions {
          display: flex;
          align-items: center;
          gap: 10px;
          flex-shrink: 0;
        }

        /* EXPANDABLE DRAWER */
        .sp-pw-drawer {
          margin-top: 20px;
          padding-top: 20px;
          border-top: 1px solid #ece9e1;
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .sp-pw-two-col {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 16px;
        }

        .sp-pw-box,
        .sp-pw-steps {
          background-color: #faf9f6;
          border: 1px solid #eae7df;
          border-radius: 12px;
          padding: 18px 20px;
        }

        .sp-pw-box h4,
        .sp-pw-steps h4 {
          font-size: 0.84rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          color: #183f39;
          margin-bottom: 8px;
        }

        .sp-pw-box p {
          font-size: 0.92rem;
          line-height: 1.65;
          color: #364542;
        }

        .sp-pw-steps ul {
          padding-left: 20px;
          display: flex;
          flex-direction: column;
          gap: 7px;
        }

        .sp-pw-steps li {
          font-size: 0.92rem;
          line-height: 1.6;
          color: #364542;
        }

        /* SC/ST CARD */
        .sp-scst-card {
          background-color: #fffdf7;
          border: 1px solid #ead7a7;
          border-radius: 16px;
          padding: 26px 28px;
          margin-bottom: 24px;
        }

        .sp-scst-card h2 {
          font-family: "Fraunces", Georgia, serif;
          font-size: 1.35rem;
          color: #1c2523;
          margin-bottom: 10px;
        }

        .sp-scst-card p {
          font-size: 0.94rem;
          line-height: 1.7;
          color: #364542;
          margin-bottom: 14px;
        }

        .sp-scst-note {
          padding: 12px 14px;
          border-radius: 10px;
          background-color: #fef3c7;
          color: #92400e;
          font-size: 0.86rem;
          line-height: 1.6;
        }

        /* PRIVACY CARD */
        .sp-privacy-card {
          background-color: #e6efe9;
          border: 1px solid #c3d9ce;
          border-radius: 14px;
          padding: 18px 22px;
          margin-bottom: 28px;
        }

        .sp-privacy-card strong {
          display: block;
          font-size: 0.94rem;
          color: #183f39;
          margin-bottom: 4px;
        }

        .sp-privacy-card p {
          font-size: 0.9rem;
          line-height: 1.6;
          color: #244740;
        }

        .sp-back-row {
          display: flex;
          justify-content: flex-start;
        }

        /* RESPONSIVE */
        @media (max-width: 860px) {
          .sp-urgent-banner,
          .sp-pw-main {
            flex-direction: column;
            align-items: flex-start;
          }

          .sp-pw-two-col {
            grid-template-columns: 1fr;
          }

          .sp-pw-actions {
            width: 100%;
            flex-wrap: wrap;
          }
        }

        @media (max-width: 600px) {
          .sp-pathway-row,
          .sp-urgent-banner,
          .sp-scst-card {
            padding: 20px 18px;
          }

          .sp-pw-actions button,
          .sp-urgent-banner button {
            width: 100%;
          }
        }
      `}</style>
    </div>
  );
}

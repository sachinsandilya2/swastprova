import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

const CONTENT = {
  en: {
    pill: "EDITORIAL LIBRARY & GUIDES",
    title: "Articles & Wellness Resources",
    subtitle:
      "In-depth, practical guides on managing stress, building confidence, overcoming overthinking, and maintaining healthy study habits — written for students and young adults.",
    searchPlaceholder:
      "Search through articles by topic, keyword, or feeling (e.g., exam stress, sleep, confidence)...",
    clearBtn: "Clear",
    categories: [
      "All",
      "Stress & Anxiety",
      "Self Growth",
      "Study & Focus",
      "Relationships & Support",
    ],
    readMore: "Read Full Article +",
    showLess: "Close Article −",
    keyTakeawayLabel: "Key Takeaway",
    stepsLabel: "Practical Action Steps",
    noMatchTitle: "No articles match your search",
    noMatchDesc: "Try searching with another keyword or reset your filters.",
    resetFilters: "Reset Search & Filters",
    ctaTitle: "Want personalized guidance on what you're going through?",
    ctaDesc:
      "Talk privately with Life Compass AI or book a confidential 1-on-1 session with a verified psychologist.",
    ctaPrimary: "Talk to Life Compass AI →",
    ctaSecondary: "Find Psychologists",
    articles: [
      {
        id: "manage-stress",
        number: "01",
        category: "Stress & Anxiety",
        readTime: "5 min read",
        title: "How to Manage Everyday Stress Without Burning Out",
        summary:
          "Understand why your nervous system gets overloaded during deadlines and learn practical techniques to reset your body and mind in under 10 minutes.",
        sections: [
          {
            heading: "Why stress feels physically exhausting",
            body: "When you face continuous academic, financial, or family pressure, your brain releases cortisol and adrenaline as if you are in physical danger. Over weeks, this constant alert state leads to tight shoulders, shallow breathing, irritability, and mental exhaustion.",
          },
          {
            heading: "Shifting from panic to regulation",
            body: "You cannot think your way out of a stressed nervous system using willpower alone. The fastest way to calm a racing mind is through physical signals — slowing down your exhale, stepping away from bright screens, and breaking a massive task into one tiny 15-minute step.",
          },
        ],
        steps: [
          "Practice physiological sighs: take two quick inhales through your nose followed by one long, slow exhale through your mouth (repeat 4 times).",
          "Write down everything worrying you on paper and circle only the one thing you can act on today.",
          "Protect a 30-minute wind-down buffer before sleep without news, grades, or social media.",
        ],
        takeaway:
          "Stress decreases when you stop trying to solve next month's problems tonight and focus on regulating your body right now.",
      },
      {
        id: "self-confidence",
        number: "02",
        category: "Self Growth",
        readTime: "6 min read",
        title: "Building Genuine Self-Confidence in an Era of Comparison",
        summary:
          "Practical ways to stop measuring your worth against highlight reels, quiet your inner critic, and build self-trust through small kept promises.",
        sections: [
          {
            heading: "The trap of borrowed timelines",
            body: "Comparing your behind-the-scenes struggles with someone else's curated achievements guarantees self-doubt. Everyone starts with different resources, support systems, and pacing.",
          },
          {
            heading: "Confidence comes from evidence, not hype",
            body: "Repeating positive quotes rarely sticks if you do not trust yourself. Real self-esteem grows when you set small, realistic commitments — like studying for 40 minutes or speaking up once in class — and keep them consistently.",
          },
        ],
        steps: [
          "Keep an 'Evidence Journal' where you log three problems you solved or efforts you made each week.",
          "Replace 'I am bad at this' with 'I am still learning the fundamentals of this'.",
          "Curate your social feeds — unfollow accounts that consistently trigger inadequacy.",
        ],
        takeaway:
          "Self-confidence is built quietly every time you keep a small promise to yourself.",
      },
      {
        id: "study-habits",
        number: "03",
        category: "Study & Focus",
        readTime: "6 min read",
        title: "Healthy Study Habits for Long-Term Focus & Mental Balance",
        summary:
          "Evidence-based routines for students to retain more information, avoid late-night exam panic, and protect mental health during intense preparation.",
        sections: [
          {
            heading: "Why 12-hour marathon study sessions backfire",
            body: "Studying without rest degrades memory consolidation. After 50–60 minutes of deep concentration, your brain's prefrontal cortex fatigues, causing you to re-read the same paragraph without absorbing it.",
          },
          {
            heading: "Active recall over passive re-reading",
            body: "Highlighting textbooks feels productive but creates an illusion of mastery. Closing your book and explaining a concept out loud in simple language strengthens neural pathways far faster.",
          },
        ],
        steps: [
          "Use 50/10 study blocks: 50 minutes of phone-free focus followed by 10 minutes of stretching, water, or sunlight.",
          "Sleep at least 7 hours before exams — sleep is when your brain transfers short-term study into long-term memory.",
          "End every study session by writing the exact first task for tomorrow so you never waste energy deciding where to start.",
        ],
        takeaway:
          "Consistent, well-rested focus beats exhausted late-night cramming every single time.",
      },
      {
        id: "overthinking-sleep",
        number: "04",
        category: "Stress & Anxiety",
        readTime: "5 min read",
        title: "Breaking the Nighttime Overthinking & Insomnia Loop",
        summary:
          "Why anxious thoughts get louder the moment you turn off the lights, and how to gently offload mental clutter before bed.",
        sections: [
          {
            heading: "Why the brain replays worries at night",
            body: "During the day, classes, conversations, and tasks keep your attention occupied. At night, when external noise drops, unprocessed worries surface all at once because your brain tries to problem-solve while lying down.",
          },
          {
            heading: "Creating a mental parking lot",
            body: "Your bed should be associated with rest, not problem-solving. Giving your worries a scheduled 10-minute slot earlier in the evening trains your brain that it does not need to stay awake at 1 AM.",
          },
        ],
        steps: [
          "Keep a small notebook beside your bed; write down intrusive tasks so your mind knows they won't be forgotten.",
          "If you cannot sleep after 20 minutes, sit in dim light and read a calm physical book until your eyelids feel heavy.",
          "Avoid caffeine after 3 PM and keep your room cool and dark.",
        ],
        takeaway:
          "You do not need to solve your entire future tonight — give your mind permission to rest until morning.",
      },
      {
        id: "emotional-resilience",
        number: "05",
        category: "Self Growth",
        readTime: "6 min read",
        title: "Understanding & Processing Heavy Emotions Safely",
        summary:
          "How to recognize emotional exhaustion, name what you are truly feeling, and release bottled-up sadness or anger without self-judgment.",
        sections: [
          {
            heading: "Why suppressing emotions makes them heavier",
            body: "Many students are told to 'just stay positive' or 'be strong.' Pushing away disappointment, grief, or frustration does not erase them — it stores tension in the body that eventually surfaces as numbness or sudden burnout.",
          },
          {
            heading: "Emotional granularity",
            body: "Psychologists have found that putting precise words on an emotion — distinguishing between 'I feel overwhelmed', 'I feel lonely', and 'I feel underappreciated' — immediately reduces amygdala reactivity.",
          },
        ],
        steps: [
          "Pause and ask: 'What exact emotion am I feeling right now, and where do I feel it in my body?'",
          "Allow yourself 15 minutes of honest journaling without censoring your words.",
          "Share how you are feeling with one trusted friend, family member, or counselor.",
        ],
        takeaway:
          "Feeling sad, tired, or uncertain does not mean you are failing — it means you are human.",
      },
      {
        id: "loneliness-away-home",
        number: "06",
        category: "Relationships & Support",
        readTime: "5 min read",
        title: "Navigating Loneliness When Living Away From Home",
        summary:
          "Practical ways to build meaningful connections in a new city, hostel, or college when you feel invisible in a crowd.",
        sections: [
          {
            heading: "The quiet reality of student loneliness",
            body: "Being surrounded by hundreds of classmates does not automatically create belonging. Moving away from familiar support networks often triggers homesickness and the belief that everyone else already has their group.",
          },
          {
            heading: "Low-pressure connection",
            body: "Deep friendships rarely start with grand gestures. They grow from repeated, low-pressure interactions — sitting in the same library corner, joining a study group, or asking a classmate a genuine question.",
          },
        ],
        steps: [
          "Schedule a regular 15-minute voice or video call with family or an old friend twice a week.",
          "Initiate one small conversation each day without expecting instant best-friend chemistry.",
          "Connect with Swastprova's peer community or student mentors who understand college transitions.",
        ],
        takeaway:
          "Loneliness is a signal for connection, not proof that something is wrong with you.",
      },
      {
        id: "digital-detox",
        number: "07",
        category: "Study & Focus",
        readTime: "4 min read",
        title: "Reclaiming Your Attention from Doomscrolling & Short Videos",
        summary:
          "How rapid algorithmic feeds fragment your attention span and raise baseline anxiety — and simple boundaries to take back control.",
        sections: [
          {
            heading: "Dopamine fatigue and mental noise",
            body: "Every swipe delivers an unpredictable hit of novelty, training your brain to crave constant stimulation. Afterward, normal activities like reading, lectures, or quiet reflection feel unusually boring or restless.",
          },
          {
            heading: "Friction over willpower",
            body: "Instead of relying on willpower to stop scrolling, add small friction: keep your phone in another room while studying and charge it away from your pillow.",
          },
        ],
        steps: [
          "Keep the first 20 minutes after waking up and the last 30 minutes before bed completely screen-free.",
          "Switch your phone display to grayscale mode during exam weeks to reduce visual pull.",
          "Replace passive scrolling breaks with a 5-minute walk or listening to calm music.",
        ],
        takeaway:
          "Protecting your attention is one of the highest forms of self-care in a noisy world.",
      },
      {
        id: "seeking-professional-help",
        number: "08",
        category: "Relationships & Support",
        readTime: "5 min read",
        title: "When & How to Reach Out to a Psychologist or Counselor",
        summary:
          "Breaking common myths around therapy in India and knowing what actually happens during your first confidential session.",
        sections: [
          {
            heading: "You don't need a crisis to talk to a professional",
            body: "Many people wait until they are completely overwhelmed before seeking support. Talking to a psychologist early is just like visiting a doctor for a persistent fever — it prevents small struggles from becoming heavy burdens.",
          },
          {
            heading: "What happens in your first session",
            body: "A first session is simply a safe, confidential conversation. You share only what you feel comfortable sharing, and the psychologist helps you clarify patterns, coping tools, and realistic next steps.",
          },
        ],
        steps: [
          "Notice early signs: persistent sadness for over 2 weeks, disrupted sleep, loss of interest, or constant dread.",
          "Write down 2–3 things you want help with before your session so you feel prepared.",
          "Explore verified psychologists on Swastprova or call Tele-MANAS (14416) for free 24/7 support.",
        ],
        takeaway:
          "Asking for professional support is a sign of self-awareness and courage.",
      },
    ],
  },

  hi: {
    pill: "ज्ञान और मानसिक स्वास्थ्य लेख (ARTICLES)",
    title: "लेख और मानसिक स्वास्थ्य संसाधन",
    subtitle:
      "तनाव प्रबंधन, आत्मविश्वास बढ़ाने, ओवरथिंकिंग रोकने और स्वस्थ पढ़ाई की आदतें बनाने पर विस्तृत और व्यावहारिक लेख — छात्रों और युवाओं के लिए।",
    searchPlaceholder:
      "लेखों में खोजें (जैसे: तनाव, नींद, आत्मविश्वास, पढ़ाई, अकेलापन)...",
    clearBtn: "साफ़ करें",
    categories: [
      "सभी (All)",
      "तनाव और चिंता",
      "आत्म-विकास",
      "पढ़ाई और एकाग्रता",
      "रिश्ते और सहयोग",
    ],
    readMore: "पूरा लेख पढ़ें +",
    showLess: "लेख बंद करें −",
    keyTakeawayLabel: "मुख्य सीख (Key Takeaway)",
    stepsLabel: "आज ही अपनाने योग्य कदम",
    noMatchTitle: "आपकी खोज से मिलता कोई लेख नहीं मिला",
    noMatchDesc: "कृपया कोई दूसरा शब्द खोजें या फ़िल्टर रीसेट करें।",
    resetFilters: "खोज और फ़िल्टर रीसेट करें",
    ctaTitle: "क्या आप अपनी स्थिति पर व्यक्तिगत मार्गदर्शन चाहते हैं?",
    ctaDesc:
      "Life Compass AI से गोपनीय बातचीत करें या प्रमाणित साइकोलॉजिस्ट के साथ 1-on-1 सेशन बुक करें।",
    ctaPrimary: "Life Compass AI से बात करें →",
    ctaSecondary: "साइकोलॉजिस्ट खोजें",
    articles: [
      {
        id: "manage-stress",
        number: "01",
        category: "तनाव और चिंता",
        readTime: "5 मिनट पढ़ें",
        title: "बिना थके (Burnout) रोज़मर्रा के तनाव को कैसे संभालें",
        summary:
          "समझें कि परीक्षा या काम के दबाव में हमारा नर्वस सिस्टम क्यों थक जाता है और 10 मिनट से कम समय में मन व शरीर को शांत करने के तरीके सीखें।",
        sections: [
          {
            heading: "तनाव शारीरिक रूप से क्यों थका देता है?",
            body: "जब आप लगातार पढ़ाई, करियर या परिवार के दबाव में रहते हैं, तो दिमाग कोर्टिसोल और एड्रेनालाईन हार्मोन छोड़ता है। हफ्तों तक इस अलर्ट मोड में रहने से कंधों में जकड़न, चिड़चिड़ापन, नींद की कमी और मानसिक थकान होने लगती है।",
          },
          {
            heading: "घबराहट से शांति की ओर लौटना",
            body: "तेज़ भागते दिमाग को केवल इच्छाशक्ति से शांत नहीं किया जा सकता। शरीर को शांत करने का सबसे तेज़ तरीका है — सांस छोड़ने की गति धीमी करना, स्क्रीन से दूर हटना और बड़े काम को 15 मिनट के एक छोटे हिस्से में बाँटना।",
          },
        ],
        steps: [
          "फिजियोलॉजिकल साई (Physiological Sigh) करें: नाक से दो बार गहरी सांस लें और मुंह से धीरे-धीरे पूरी सांस बाहर छोड़ें (4 बार दोहराएं)।",
          "जो भी बातें परेशान कर रही हैं उन्हें कागज़ पर लिखें और केवल उस एक काम पर गोला लगाएं जिसे आप आज कर सकते हैं।",
          "सोने से 30 मिनट पहले मोबाइल, सोशल मीडिया और परीक्षा की चिंताओं से दूरी बनाएं।",
        ],
        takeaway:
          "तनाव तब कम होता है जब आप अगले महीने की समस्याएं आज रात हल करने के बजाय अभी अपने शरीर को शांत करते हैं।",
      },
      {
        id: "self-confidence",
        number: "02",
        category: "आत्म-विकास",
        readTime: "6 मिनट पढ़ें",
        title: "तुलना के इस दौर में असली आत्मविश्वास कैसे बनाएं",
        summary:
          "दूसरों की चमक-दमक से अपनी तुलना करना बंद करने, खुद की आलोचना कम करने और छोटे वादों से आत्मविश्वास बढ़ाने के व्यावहारिक तरीके।",
        sections: [
          {
            heading: "दूसरों की टाइमलाइन से तुलना का जाल",
            body: "अपनी पर्दे के पीछे की मेहनत और संघर्ष की तुलना किसी दूसरे की सफलताओं से करना हमेशा आत्म-संदेह पैदा करता है। हर व्यक्ति की परिस्थितियां और गति अलग होती है।",
          },
          {
            heading: "आत्मविश्वास प्रमाण से आता है, केवल दिखावे से नहीं",
            body: "असली आत्मविश्वास तब बढ़ता है जब आप खुद से छोटे, व्यावहारिक वादे करते हैं — जैसे रोज़ 40 मिनट पढ़ाई करना या क्लास में एक सवाल पूछना — और उन्हें निभाते हैं।",
          },
        ],
        steps: [
          "एक 'Evidence Journal' रखें जिसमें हर हफ्ते उन 3 चीज़ों को लिखें जिन्हें आपने मेहनत से संभाला।",
          "'मुझसे यह नहीं होगा' की जगह कहें 'मैं अभी इसकी बुनियादी बातें सीख रहा हूँ'।",
          "उन सोशल मीडिया अकाउंट्स को अनफॉलो करें जो बेवजह हीनभावना पैदा करते हैं।",
        ],
        takeaway:
          "आत्मविश्वास हर उस छोटे वादे से बनता है जिसे आप खुद से करके निभाते हैं।",
      },
      {
        id: "study-habits",
        number: "03",
        category: "पढ़ाई और एकाग्रता",
        readTime: "6 मिनट पढ़ें",
        title: "बेहतर एकाग्रता और मानसिक संतुलन के लिए स्वस्थ पढ़ाई की आदतें",
        summary:
          "छात्रों के लिए वैज्ञानिक तरीके जिनसे वे कम समय में ज़्यादा याद रख सकें और परीक्षा के दौरान मानसिक तनाव से बचे रहें।",
        sections: [
          {
            heading: "12 घंटे लगातार पढ़ना नुकसानदायक क्यों है?",
            body: "बिना आराम के लगातार पढ़ने से दिमाग की याद रखने की क्षमता कम हो जाती है। 50–60 मिनट की गहरी एकाग्रता के बाद दिमाग थकने लगता है और एक ही पैराग्राफ बार-बार पढ़ने पर भी समझ नहीं आता।",
          },
          {
            heading: "बार-बार पढ़ने के बजाय Active Recall अपनाएं",
            body: "किताब बंद करके किसी टॉपिक को सरल भाषा में खुद को समझाने से दिमाग के न्यूरल कनेक्शन कहीं ज़्यादा तेज़ी से मजबूत होते हैं।",
          },
        ],
        steps: [
          "50/10 नियम अपनाएं: 50 मिनट बिना फोन के पढ़ाई और 10 मिनट पानी पीने, टहलने या आंखों को आराम देने का ब्रेक।",
          "परीक्षा से पहले कम से कम 7 घंटे की नींद ज़रूर लें — नींद के दौरान ही दिमाग पढ़ी हुई चीज़ों को स्थायी याददाश्त में बदलता है।",
          "हर दिन पढ़ाई खत्म करते समय अगले दिन का पहला छोटा टारगेट लिखकर रखें।",
        ],
        takeaway:
          "पूरी नींद के साथ की गई नियमित पढ़ाई, रात भर जागकर रटने से हमेशा बेहतर परिणाम देती है।",
      },
      {
        id: "overthinking-sleep",
        number: "04",
        category: "तनाव और चिंता",
        readTime: "5 मिनट पढ़ें",
        title: "रात में होने वाली ओवरथिंकिंग और नींद न आने के चक्र को कैसे तोड़ें",
        summary:
          "लाइट बंद करते ही चिंता भरे विचार तेज़ क्यों हो जाते हैं और सोने से पहले दिमाग को हल्का कैसे करें।",
        sections: [
          {
            heading: "रात में दिमाग पुरानी बातें क्यों दोहराता है?",
            body: "दिन भर क्लास, काम और बातचीत में ध्यान बंटा रहता है। रात में जब बाहरी शोर शांत होता है, तो दिन भर की अनसुलझी चिंताएं एक साथ सतह पर आ जाती हैं।",
          },
          {
            heading: "दिमाग के लिए 'Mental Parking Lot' बनाएं",
            body: "सोने से दो घंटे पहले 10 मिनट निकालकर अपनी चिंताओं को कागज़ पर लिख देने से दिमाग को यह संकेत मिल जाता है कि अब रात 1 बजे जागकर सोचने की ज़रूरत नहीं है।",
          },
        ],
        steps: [
          "बिस्तर के पास एक छोटी डायरी रखें; मन में आने वाले ज़रूरी काम लिख दें ताकि दिमाग उन्हें बार-बार न दोहराए।",
          "यदि 20 मिनट तक नींद न आए, तो धीमी रोशनी में बैठकर कोई शांत किताब पढ़ें।",
          "दोपहर 3 बजे के बाद चाय/कॉफी से बचें और कमरे को ठंडा व अंधेरा रखें।",
        ],
        takeaway:
          "आपको अपना पूरा भविष्य आज रात ही हल करने की ज़रूरत नहीं है — सुबह तक अपने मन को आराम दें।",
      },
      {
        id: "emotional-resilience",
        number: "05",
        category: "आत्म-विकास",
        readTime: "6 मिनट पढ़ें",
        title: "भारी भावनाओं को समझना और सुरक्षित तरीके से संभालना",
        summary:
          "भावनात्मक थकान को कैसे पहचानें, अपनी असली भावना को सही नाम दें और बिना खुद को कोसे मन का बोझ हल्का करें।",
        sections: [
          {
            heading: "भावनाओं को दबाने से बोझ क्यों बढ़ता है?",
            body: "अक्सर युवाओं से कहा जाता है कि 'हमेशा खुश रहो' या 'मजबूत बनो'। निराशा या दुख को अंदर दबाने से वे खत्म नहीं होते, बल्कि शरीर में तनाव बनकर जमा हो जाते हैं।",
          },
          {
            heading: "भावना को सही नाम देना (Emotional Granularity)",
            body: "मनोविज्ञान के अनुसार, अपनी भावना को सटीक नाम देने से — जैसे 'मैं असफल हूँ' कहने के बजाय 'मैं आज थका हुआ और निराश हूँ' कहना — दिमाग का तनाव तुरंत कम होता है।",
          },
        ],
        steps: [
          "रुकें और खुद से पूछें: 'मैं इस समय ठीक-ठीक क्या महसूस कर रहा हूँ?'",
          "बिना किसी रोक-टोक के 15 मिनट अपनी भावनाएं डायरी में लिखें।",
          "किसी एक भरोसेमंद दोस्त, परिजन या काउंसलर से ईमानदारी से बात करें।",
        ],
        takeaway:
          "उदास, थका हुआ या अनिश्चित महसूस करना असफलता नहीं है — यह इंसान होने का स्वाभाविक हिस्सा है।",
      },
      {
        id: "loneliness-away-home",
        number: "06",
        category: "रिश्ते और सहयोग",
        readTime: "5 मिनट पढ़ें",
        title: "घर से दूर रहते हुए अकेलेपन (Loneliness) से कैसे निपटें",
        summary:
          "नए शहर, हॉस्टल या कॉलेज में भीड़ के बीच अकेला महसूस होने पर सार्थक जुड़ाव बनाने के आसान तरीके।",
        sections: [
          {
            heading: "छात्र जीवन में अकेलेपन की सच्चाई",
            body: "सैकड़ों सहपाठियों के बीच होने का मतलब यह नहीं कि आप अकेला महसूस नहीं कर सकते। घर के परिचित माहौल से दूर जाने पर शुरू में हर किसी को यह भ्रम होता है कि बाकी सबके दोस्त बन चुके हैं।",
          },
          {
            heading: "छोटी और सहज बातचीत से शुरुआत",
            body: "गहरी दोस्ती अचानक नहीं बनती — यह रोज़ की छोटी बातचीत, लाइब्रेरी में साथ बैठने या किसी सहपाठी से सामान्य सवाल पूछने से धीरे-धीरे बनती है।",
          },
        ],
        steps: [
          "हफ्ते में दो बार परिवार या किसी पुराने दोस्त से 15 मिनट कॉल पर बात करने का नियम बनाएं।",
          "बिना किसी दबाव के रोज़ किसी एक व्यक्ति से छोटी-सी सकारात्मक बातचीत शुरू करें।",
          "Swastprova की कम्युनिटी या छात्र मेंटर्स से जुड़ें जो इस दौर को समझते हैं।",
        ],
        takeaway:
          "अकेलापन इस बात का संकेत है कि आपको जुड़ाव की ज़रूरत है, न कि इस बात का कि आपमें कोई कमी है।",
      },
      {
        id: "digital-detox",
        number: "07",
        category: "पढ़ाई और एकाग्रता",
        readTime: "4 मिनट पढ़ें",
        title: "रील्स और लगातार स्क्रॉलिंग से अपनी एकाग्रता वापस कैसे पाएं",
        summary:
          "तेज़ चलने वाले सोशल मीडिया फीड्स कैसे आपके ध्यान को भटकाते हैं और चिंता बढ़ाते हैं — और नियंत्रण वापस पाने के सरल नियम।",
        sections: [
          {
            heading: "डोपामाइन थकान और मानसिक शोर",
            body: "हर स्वाइप दिमाग को एक नया उत्तेजक संकेत देता है, जिससे सामान्य पढ़ाई या शांत बैठना उबाऊ लगने लगता है।",
          },
          {
            heading: "इच्छाशक्ति के बजाय दूरी बनाएं",
            body: "पढ़ाई करते समय फोन को दूसरे कमरे में या बैग के अंदर रखने से बार-बार ध्यान भटकने की आदत अपने आप कम होने लगती है।",
          },
        ],
        steps: [
          "सुबह उठने के पहले 20 मिनट और सोने से पहले के 30 मिनट फोन से पूरी तरह दूर रहें।",
          "परीक्षा के दिनों में फोन की स्क्रीन को Grayscale (ब्लैक एंड व्हाइट) मोड पर रखें।",
          "स्क्रॉलिंग ब्रेक की जगह 5 मिनट टहलें या शांत संगीत सुनें।",
        ],
        takeaway:
          "शोर से भरी इस दुनिया में अपने ध्यान की रक्षा करना सबसे बड़ा आत्म-सम्मान है।",
      },
      {
        id: "seeking-professional-help",
        number: "08",
        category: "रिश्ते और सहयोग",
        readTime: "5 मिनट पढ़ें",
        title: "साइकोलॉजिस्ट या काउंसलर से कब और कैसे संपर्क करें",
        summary:
          "भारत में काउंसलिंग से जुड़े भ्रम दूर करें और जानें कि पहले गोपनीय सेशन में वास्तव में क्या होता है।",
        sections: [
          {
            heading: "विशेषज्ञ से बात करने के लिए बड़े संकट का इंतज़ार न करें",
            body: "जिस तरह हल्का बुखार होने पर हम डॉक्टर से सलाह लेते हैं, उसी तरह लगातार तनाव या उदासी होने पर साइकोलॉजिस्ट से बात करना समझदारी भरा कदम है।",
          },
          {
            heading: "पहले सेशन में क्या होता है?",
            body: "पहला सेशन एक सुरक्षित और पूरी तरह गोपनीय बातचीत होती है। आप उतना ही साझा करते हैं जितना आप सहज महसूस करें, और विशेषज्ञ आपको सही समाधान खोजने में मदद करते हैं।",
          },
        ],
        steps: [
          "शुरुआती संकेतों को पहचानें: 2 हफ्ते से ज़्यादा उदासी, नींद में बदलाव, पढ़ाई में मन न लगना या लगातार घबराहट।",
          "सेशन से पहले उन 2–3 बातों को नोट कर लें जिन पर आप मदद चाहते हैं।",
          "Swastprova पर प्रमाणित साइकोलॉजिस्ट देखें या निःशुल्क 24/7 सहायता के लिए Tele-MANAS (14416) पर कॉल करें।",
        ],
        takeaway:
          "विशेषज्ञ की मदद मांगना कमज़ोरी नहीं, बल्कि आत्म-जागरूकता और साहस की निशानी है।",
      },
    ],
  },
};

const Articles = () => {
  const navigate = useNavigate();

  const [lang, setLang] = useState("en");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [expandedId, setExpandedId] = useState("manage-stress");

  const t = CONTENT[lang];

  const handleLangSwitch = (nextLang) => {
    setLang(nextLang);
    setSelectedCategory(CONTENT[nextLang].categories[0]);
  };

  const filteredArticles = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    const allLabel = t.categories[0];

    return t.articles.filter((article) => {
      const matchesCategory =
        selectedCategory === allLabel || article.category === selectedCategory;

      if (!matchesCategory) return false;
      if (!q) return true;

      const haystack = [
        article.title,
        article.summary,
        article.category,
        article.takeaway,
        ...article.steps,
        ...article.sections.map((s) => `${s.heading} ${s.body}`),
      ]
        .join(" ")
        .toLowerCase();

      return haystack.includes(q);
    });
  }, [t, searchQuery, selectedCategory]);

  return (
    <div className="sp-art-page">
      {/* ================= HERO + LANGUAGE SWITCHER ================= */}
      <section className="sp-art-hero">
        <div className="sp-container">
          <div className="sp-art-topbar">
            <span className="sp-pill">{t.pill}</span>

            <div
              className="sp-lang-switch"
              role="group"
              aria-label="Language switcher"
            >
              <button
                type="button"
                className={`sp-lang-btn ${lang === "en" ? "active" : ""}`}
                onClick={() => handleLangSwitch("en")}
              >
                English
              </button>
              <button
                type="button"
                className={`sp-lang-btn ${lang === "hi" ? "active" : ""}`}
                onClick={() => handleLangSwitch("hi")}
              >
                हिंदी
              </button>
            </div>
          </div>

          <h1>{t.title}</h1>
          <p className="sp-art-sub">{t.subtitle}</p>

          {/* SEARCH THROUGH BAR */}
          <div className="sp-search-wrap">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="sp-search-input"
              aria-label="Search articles"
            />
            {searchQuery && (
              <button
                type="button"
                className="sp-clear-btn"
                onClick={() => setSearchQuery("")}
              >
                {t.clearBtn}
              </button>
            )}
          </div>

          {/* CATEGORY FILTER CHIPS */}
          <div className="sp-cat-bar" role="tablist">
            {t.categories.map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={selectedCategory === cat}
                className={`sp-cat-chip ${
                  selectedCategory === cat ? "active" : ""
                }`}
                onClick={() => setSelectedCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ================= ARTICLES LIST ================= */}
      <section className="sp-art-body">
        <div className="sp-container">
          {filteredArticles.length === 0 ? (
            <div className="sp-empty-card">
              <h3>{t.noMatchTitle}</h3>
              <p>{t.noMatchDesc}</p>
              <button
                type="button"
                className="sp-btn-secondary"
                onClick={() => {
                  setSearchQuery("");
                  setSelectedCategory(t.categories[0]);
                }}
              >
                {t.resetFilters}
              </button>
            </div>
          ) : (
            <div className="sp-art-list">
              {filteredArticles.map((article) => {
                const isOpen = expandedId === article.id;

                return (
                  <article
                    key={article.id}
                    className={`sp-art-row ${isOpen ? "open" : ""}`}
                  >
                    <div className="sp-art-main">
                      <div className="sp-art-info">
                        <div className="sp-art-meta">
                          <span className="sp-art-num">{article.number}</span>
                          <span className="sp-art-cat">{article.category}</span>
                          <span className="sp-art-time">
                            &bull; {article.readTime}
                          </span>
                        </div>
                        <h2>{article.title}</h2>
                        <p>{article.summary}</p>
                      </div>

                      <div className="sp-art-actions">
                        <button
                          type="button"
                          className="sp-btn-read"
                          onClick={() =>
                            setExpandedId((prev) =>
                              prev === article.id ? null : article.id
                            )
                          }
                          aria-expanded={isOpen}
                        >
                          {isOpen ? t.showLess : t.readMore}
                        </button>
                      </div>
                    </div>

                    {/* EXPANDED FULL ARTICLE */}
                    {isOpen && (
                      <div className="sp-art-drawer">
                        <div className="sp-art-sections">
                          {article.sections.map((sec, i) => (
                            <div key={i} className="sp-art-sec-block">
                              <h3>{sec.heading}</h3>
                              <p>{sec.body}</p>
                            </div>
                          ))}
                        </div>

                        <div className="sp-art-steps">
                          <h4>{t.stepsLabel}</h4>
                          <ul>
                            {article.steps.map((step, i) => (
                              <li key={i}>{step}</li>
                            ))}
                          </ul>
                        </div>

                        <div className="sp-art-takeaway">
                          <strong>{t.keyTakeawayLabel}:</strong>{" "}
                          <span>{article.takeaway}</span>
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}

          {/* BOTTOM SUPPORT CALLOUT */}
          <div className="sp-art-cta">
            <div>
              <h2>{t.ctaTitle}</h2>
              <p>{t.ctaDesc}</p>
            </div>
            <div className="sp-cta-btns">
              <button
                type="button"
                className="sp-btn-light"
                onClick={() => navigate("/LiveChat")}
              >
                {t.ctaPrimary}
              </button>
              <button
                type="button"
                className="sp-btn-outline-light"
                onClick={() => navigate("/psychologists")}
              >
                {t.ctaSecondary}
              </button>
            </div>
          </div>
        </div>
      </section>

      <style>{`
        .sp-art-page {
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
        .sp-art-hero {
          padding: 50px 0 42px;
          background-color: #faf9f6;
          border-bottom: 1px solid #e3e0d8;
        }

        .sp-art-topbar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 14px;
          margin-bottom: 18px;
        }

        .sp-pill {
          display: inline-block;
          padding: 5px 13px;
          border-radius: 999px;
          background-color: #e6efe9;
          color: #183f39;
          font-size: 0.74rem;
          font-weight: 700;
          letter-spacing: 0.08em;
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

        .sp-art-hero h1 {
          font-family: "Fraunces", Georgia, serif;
          font-size: clamp(2rem, 4.2vw, 3rem);
          line-height: 1.15;
          margin-bottom: 12px;
        }

        .sp-art-sub {
          max-width: 720px;
          font-size: 1rem;
          line-height: 1.7;
          color: #4e5d59;
          margin-bottom: 26px;
        }

        /* SEARCH BAR */
        .sp-search-wrap {
          display: flex;
          gap: 10px;
          margin-bottom: 16px;
        }

        .sp-search-input {
          flex: 1;
          padding: 13px 16px;
          border-radius: 10px;
          border: 1px solid #cbd5cf;
          background-color: #ffffff;
          font-size: 0.95rem;
          color: #1c2523;
          outline: none;
        }

        .sp-search-input:focus {
          border-color: #183f39;
          box-shadow: 0 0 0 3px rgba(24, 63, 57, 0.08);
        }

        .sp-clear-btn {
          padding: 0 18px;
          border-radius: 10px;
          border: 1px solid #cbd5cf;
          background-color: #ffffff;
          color: #4e5d59;
          font-weight: 600;
          cursor: pointer;
        }

        /* CATEGORY CHIPS */
        .sp-cat-bar {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
        }

        .sp-cat-chip {
          padding: 7px 14px;
          border-radius: 999px;
          border: 1px solid #cbd5cf;
          background-color: #ffffff;
          color: #4e5d59;
          font-size: 0.84rem;
          font-weight: 600;
          cursor: pointer;
        }

        .sp-cat-chip.active,
        .sp-cat-chip:hover {
          background-color: #183f39;
          border-color: #183f39;
          color: #ffffff;
        }

        /* BODY */
        .sp-art-body {
          padding: 42px 0 76px;
          background-color: #f3f1ec;
        }

        .sp-art-list {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .sp-art-row {
          background-color: #ffffff;
          border: 1px solid #e3e0d8;
          border-radius: 16px;
          padding: 24px 28px;
          transition: border-color 0.2s ease, box-shadow 0.2s ease;
        }

        .sp-art-row:hover,
        .sp-art-row.open {
          border-color: #183f39;
          box-shadow: 0 8px 24px rgba(24, 63, 57, 0.06);
        }

        .sp-art-main {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 24px;
        }

        .sp-art-info {
          flex: 1;
          min-width: 0;
        }

        .sp-art-meta {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 8px;
          margin-bottom: 8px;
        }

        .sp-art-num {
          font-size: 0.76rem;
          font-weight: 700;
          padding: 3px 8px;
          border-radius: 6px;
          background-color: #e6efe9;
          color: #183f39;
        }

        .sp-art-cat {
          font-size: 0.78rem;
          font-weight: 700;
          color: #183f39;
        }

        .sp-art-time {
          font-size: 0.78rem;
          color: #5c6e69;
        }

        .sp-art-info h2 {
          font-family: "Fraunces", Georgia, serif;
          font-size: 1.38rem;
          color: #1c2523;
          margin-bottom: 6px;
        }

        .sp-art-info p {
          font-size: 0.94rem;
          line-height: 1.65;
          color: #4e5d59;
        }

        .sp-btn-read {
          padding: 11px 18px;
          border-radius: 10px;
          border: 1.5px solid #183f39;
          background-color: #e6efe9;
          color: #183f39;
          font-size: 0.9rem;
          font-weight: 600;
          cursor: pointer;
          white-space: nowrap;
        }

        .sp-btn-read:hover {
          background-color: #183f39;
          color: #ffffff;
        }

        /* EXPANDED ARTICLE */
        .sp-art-drawer {
          margin-top: 22px;
          padding-top: 22px;
          border-top: 1px solid #ece9e1;
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .sp-art-sections {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 16px;
        }

        .sp-art-sec-block,
        .sp-art-steps {
          background-color: #faf9f6;
          border: 1px solid #eae7df;
          border-radius: 12px;
          padding: 18px 20px;
        }

        .sp-art-sec-block h3 {
          font-family: "Fraunces", Georgia, serif;
          font-size: 1.08rem;
          color: #1c2523;
          margin-bottom: 8px;
        }

        .sp-art-sec-block p {
          font-size: 0.93rem;
          line-height: 1.7;
          color: #364542;
        }

        .sp-art-steps h4 {
          font-size: 0.84rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          color: #183f39;
          margin-bottom: 8px;
        }

        .sp-art-steps ul {
          padding-left: 20px;
          display: flex;
          flex-direction: column;
          gap: 7px;
          font-size: 0.92rem;
          line-height: 1.6;
          color: #1c2523;
        }

        .sp-art-takeaway {
          padding: 14px 18px;
          border-radius: 10px;
          background-color: #e6efe9;
          color: #183f39;
          font-size: 0.92rem;
          line-height: 1.6;
        }

        /* EMPTY & CTA */
        .sp-empty-card {
          background-color: #ffffff;
          border: 1px solid #e3e0d8;
          border-radius: 16px;
          padding: 44px 24px;
          text-align: center;
        }

        .sp-empty-card h3 {
          font-family: "Fraunces", Georgia, serif;
          font-size: 1.4rem;
          margin-bottom: 8px;
        }

        .sp-empty-card p {
          color: #5c6e69;
          margin-bottom: 18px;
        }

        .sp-btn-secondary {
          padding: 11px 18px;
          border-radius: 10px;
          border: 1px solid #183f39;
          background-color: #ffffff;
          color: #183f39;
          font-weight: 600;
          cursor: pointer;
        }

        .sp-art-cta {
          margin-top: 36px;
          background-color: #183f39;
          color: #ffffff;
          border-radius: 18px;
          padding: 32px 36px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 24px;
        }

        .sp-art-cta h2 {
          font-family: "Fraunces", Georgia, serif;
          font-size: 1.5rem;
          color: #ffffff;
          margin-bottom: 6px;
        }

        .sp-art-cta p {
          font-size: 0.94rem;
          color: #d6e4de;
          max-width: 580px;
        }

        .sp-cta-btns {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
        }

        .sp-btn-light {
          padding: 12px 20px;
          border-radius: 10px;
          border: none;
          background-color: #ffffff;
          color: #183f39;
          font-weight: 600;
          cursor: pointer;
        }

        .sp-btn-outline-light {
          padding: 12px 20px;
          border-radius: 10px;
          border: 1px solid rgba(255, 255, 255, 0.38);
          background: transparent;
          color: #ffffff;
          font-weight: 600;
          cursor: pointer;
        }

        @media (max-width: 860px) {
          .sp-art-main,
          .sp-art-cta {
            flex-direction: column;
            align-items: flex-start;
          }

          .sp-art-sections {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 600px) {
          .sp-container {
            width: calc(100% - 28px);
          }

          .sp-art-row,
          .sp-art-cta {
            padding: 20px 18px;
          }

          .sp-btn-read,
          .sp-cta-btns,
          .sp-cta-btns button {
            width: 100%;
          }
        }
      `}</style>
    </div>
  );
};

export default Articles;
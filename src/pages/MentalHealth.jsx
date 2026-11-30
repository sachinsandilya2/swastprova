import { useState } from "react";
import { useNavigate } from "react-router-dom";

const CONTENT = {
  en: {
    eyebrow: "MENTAL WELLNESS GUIDE",
    heroTitlePrefix: "Your Mind",
    heroTitleAccent: "Matters.",
    heroDesc:
      "Mental health is just as important as physical health. Understand what you are feeling, learn practical coping tools, and build healthier habits with Swastprova.",
    primaryCta: "Talk to Life Compass AI →",
    secondaryCta: "Find Professional Support",
    introTitle: "Taking care of your mind is a strength, not a weakness.",
    introText:
      "Every student and young adult faces exam pressure, overthinking, self-doubt, loneliness, or emotional exhaustion at some point. Ignoring these feelings makes them heavier; understanding them is the first real step toward clarity and peace.",
    exploreEyebrow: "DEEP WELLNESS MODULES",
    exploreTitle: "Understand your mental wellness in depth",
    exploreDesc:
      "Click 'See more +' on any topic below to read a complete, practical guide — including why it happens, step-by-step daily practices, and when to seek help.",
    seeMore: "See more +",
    showLess: "Show less −",
    whyHeading: "Why this matters",
    deepHeading: "Detailed understanding",
    stepsHeading: "Practical steps you can take today",
    signsHeading: "When to reach out for support",
    topics: [
      {
        id: "self-growth",
        number: "01",
        tag: "PERSONAL FOUNDATION",
        title: "Self Growth & Confidence",
        shortDesc:
          "Build genuine self-confidence, overcome constant comparison, and develop habits that support your long-term growth.",
        whyItMatters:
          "In college and early career years, social media and peer pressure often make you feel like everyone else is ahead while you are falling behind. This creates chronic self-doubt and fear of failure.",
        deepUnderstanding:
          "Real self-growth is not about becoming perfect overnight or copying someone else's timeline. It is about self-awareness — knowing your strengths, accepting your current starting point, and building small daily discipline without harsh self-criticism.",
        practicalSteps: [
          "Replace comparison with tracking your own progress from 30 days ago.",
          "Focus on one core skill or habit for 30 minutes daily instead of trying to change everything at once.",
          "Write down 3 small things you handled well at the end of every week.",
          "Limit late-night doomscrolling that triggers unnecessary insecurity.",
        ],
        whenToSeekHelp:
          "If self-doubt stops you from attending classes, applying for opportunities, or talking to people for weeks, speak with a Swastprova mentor.",
      },
      {
        id: "stress-management",
        number: "02",
        tag: "PRESSURE & BURNOUT",
        title: "Stress & Overthinking Management",
        shortDesc:
          "Learn practical, science-backed ways to calm a racing mind, handle exam or family pressure, and prevent emotional burnout.",
        whyItMatters:
          "Short-term stress helps you prepare for deadlines, but continuous unmanaged stress keeps your nervous system in 'fight-or-flight' mode — causing headaches, poor sleep, irritability, and brain fog.",
        deepUnderstanding:
          "Overthinking happens when your brain tries to solve future uncertainties all at once. You cannot force thoughts to stop, but you can interrupt the cycle by grounding your body and breaking big problems into small, immediate actions.",
        practicalSteps: [
          "Use the 4-7-8 breathing method: inhale for 4 seconds, hold for 7 seconds, exhale slowly for 8 seconds.",
          "Do a 'Brain Dump': write every worrying thought on paper so your mind stops repeating it.",
          "Follow the 50/10 rule while studying — 50 minutes focused work, 10 minutes screen-free rest.",
          "Separate what is in your control today from what is outside your control.",
        ],
        whenToSeekHelp:
          "If stress causes frequent panic, chest tightness, sleepless nights, or inability to concentrate for more than two weeks, consult a psychologist.",
      },
      {
        id: "emotional-wellness",
        number: "03",
        tag: "INNER BALANCE",
        title: "Emotional Wellness & Healing",
        shortDesc:
          "Understand heavy emotions like sadness, anger, guilt, or grief, and learn healthy ways to process them without bottling them up.",
        whyItMatters:
          "Many young people are taught to 'stay strong' and hide their feelings. Suppressed emotions do not disappear — they show up later as sudden anger, numbness, exhaustion, or sudden breakdowns.",
        deepUnderstanding:
          "Emotional wellness does not mean feeling happy all the time. It means allowing yourself to feel sad, disappointed, or frustrated without judging yourself, and expressing those emotions safely.",
        practicalSteps: [
          "Name the exact emotion you are feeling (e.g., 'I feel disappointed and tired' instead of 'I am broken').",
          "Allow yourself 15 minutes to sit quietly or journal without trying to immediately 'fix' the mood.",
          "Talk honestly with one trusted friend, family member, or counselor.",
          "Avoid making permanent life decisions when you are emotionally exhausted.",
        ],
        whenToSeekHelp:
          "If persistent emptiness, sadness, or emotional pain lasts beyond two weeks or affects your daily routine, reach out to a verified psychologist.",
      },
      {
        id: "mindfulness",
        number: "04",
        tag: "CALM & FOCUS",
        title: "Mindfulness & Present Living",
        shortDesc:
          "Train your attention to return from past regrets and future worries back to the present moment through simple daily grounding.",
        whyItMatters:
          "Most anxiety lives in the future ('What if I fail?') and most regret lives in the past ('Why did I say that?'). Mindfulness brings your mind back to the only place you can actually act: right now.",
        deepUnderstanding:
          "You do not need an hour of silent meditation in the mountains to practice mindfulness. Even 3 minutes of paying full attention to your breath, your food, or your surroundings resets an overloaded brain.",
        practicalSteps: [
          "Practice the 5-4-3-2-1 Grounding Technique whenever overwhelmed: notice 5 things you see, 4 you feel, 3 you hear, 2 you smell, 1 you taste.",
          "Spend the first 10 minutes after waking up without checking your phone.",
          "Take one slow walk every evening noticing your footsteps and breathing.",
          "Pause for 3 deep breaths before replying when you feel angry or rushed.",
        ],
        whenToSeekHelp:
          "If your mind feels constantly disconnected or overwhelmed even during quiet moments, guided therapy can help.",
      },
      {
        id: "talk-connect",
        number: "05",
        tag: "HUMAN CONNECTION",
        title: "Talk, Share & Connect",
        shortDesc:
          "Break out of silent isolation. Discover how sharing your burden with a trusted person, mentor, or AI companion lightens emotional weight.",
        whyItMatters:
          "Loneliness is one of the biggest silent struggles among students living away from home or feeling misunderstood by people around them.",
        deepUnderstanding:
          "Saying your worries out loud converts vague, terrifying feelings into clear words that can be understood and solved. You do not need to wait until things become a crisis to ask someone to listen.",
        practicalSteps: [
          "Start by organizing your thoughts with Swastprova's Life Compass AI if you feel hesitant talking to a person first.",
          "Message a friend or family member with a simple, honest line: 'Hey, I've had a heavy week — can we talk for 10 minutes?'",
          "Book a session with a Swastprova student mentor who has navigated similar college or career stress.",
          "Join supportive peer communities where honest conversations are respected.",
        ],
        whenToSeekHelp:
          "If you feel completely isolated or unsafe, use Swastprova's Emergency Support helplines immediately — trained listeners are available 24/7.",
      },
      {
        id: "healthy-goals",
        number: "06",
        tag: "DIRECTION & PURPOSE",
        title: "Healthy Goals & Clarity",
        shortDesc:
          "Replace overwhelming pressure with realistic, step-by-step goals that align with your mental well-being and true direction.",
        whyItMatters:
          "Lack of direction creates constant restlessness, while unrealistic perfectionist goals lead to repeated burnout and guilt.",
        deepUnderstanding:
          "Clarity rarely comes from sitting and thinking for months — it comes from taking small, low-risk actions, learning what works for you, and adjusting your path calmly.",
        practicalSteps: [
          "Break a big 6-month goal into one small weekly target and one 25-minute daily action.",
          "Protect 7–8 hours of sleep — tired brains cannot plan clearly.",
          "Review your routine every Sunday evening and remove one unnecessary distraction.",
          "Discuss your career or academic roadmap with a Swastprova mentor.",
        ],
        whenToSeekHelp:
          "If confusion about your future leaves you feeling hopeless or stuck for months, structured mentorship and counseling can help.",
      },
    ],
    habitsEyebrow: "DAILY WELLNESS ROUTINE",
    habitsTitle: "Small daily habits that protect your mental health",
    habitsDesc:
      "You do not need to change your entire life overnight. Click on any habit below to mark what you practiced today:",
    habits: [
      {
        title: "Maintain a consistent sleep & wake routine",
        detail: "7–8 hours of regular sleep stabilizes mood, memory, and emotional control.",
      },
      {
        title: "Take screen-free breaks during heavy study or work",
        detail: "Step away from screens for 10 minutes every hour to rest your eyes and nervous system.",
      },
      {
        title: "Move your body for at least 20–30 minutes",
        detail: "Walking, stretching, or light exercise releases natural stress-relieving endorphins.",
      },
      {
        title: "Stay connected with at least one supportive person",
        detail: "A short honest conversation prevents loneliness from building up silently.",
      },
      {
        title: "Write down overwhelming thoughts on paper",
        detail: "Journaling clears mental clutter and helps you see problems objectively.",
      },
      {
        title: "Ask for professional support early when needed",
        detail: "Talking to a psychologist is proactive self-care, just like visiting a doctor for physical health.",
      },
    ],
    supportTitle: "You don't have to figure everything out alone.",
    supportText:
      "Whether you want to talk through what you're feeling with our AI companion or book a private session with a verified psychologist, Swastprova is here for you.",
    supportPrimary: "Start AI Conversation →",
    supportSecondary: "Find Psychologists",
    disclaimer:
      "Swastprova provides educational mental wellness information and supportive guidance. It is not a medical diagnosis platform or a substitute for professional psychiatric care. In an emergency, call Tele-MANAS (14416).",
    backBtn: "← Back to Health & Mentorship",
  },

  hi: {
    eyebrow: "मानसिक स्वास्थ्य गाइड (MENTAL WELLNESS)",
    heroTitlePrefix: "आपका मन",
    heroTitleAccent: "महत्वपूर्ण है।",
    heroDesc:
      "मानसिक स्वास्थ्य भी शारीरिक स्वास्थ्य जितना ही ज़रूरी है। अपनी भावनाओं को समझें, तनाव को संभालने के व्यावहारिक तरीके सीखें और Swastprova के साथ बेहतर आदतें बनाएं।",
    primaryCta: "Life Compass AI से बात करें →",
    secondaryCta: "विशेषज्ञ (Psychologist) से जुड़ें",
    introTitle: "अपने मन का ख्याल रखना कमज़ोरी नहीं, बल्कि सबसे बड़ी ताकत है।",
    introText:
      "हर छात्र और युवा कभी न कभी परीक्षा के दबाव, ज़रूरत से ज़्यादा सोचने (Overthinking), अकेलेपन या आत्म-संदेह से गुज़रता है। इन भावनाओं को दबाने से बोझ बढ़ता है; इन्हें समझना ही शांति और स्पष्टता की पहली सीढ़ी है।",
    exploreEyebrow: "विस्तृत मानसिक स्वास्थ्य मॉड्यूल",
    exploreTitle: "अपने मानसिक स्वास्थ्य को गहराई से समझें",
    exploreDesc:
      "नीचे किसी भी विषय के सामने 'और पढ़ें (See more +)' पर क्लिक करें — जानें यह समस्या क्यों होती है, इसके पीछे का विज्ञान क्या है, और आज ही क्या कदम उठाएं।",
    seeMore: "और पढ़ें (See more) +",
    showLess: "कम दिखाएं −",
    whyHeading: "यह क्यों ज़रूरी है?",
    deepHeading: "गहराई से समझें",
    stepsHeading: "आज ही अपनाने योग्य व्यावहारिक कदम",
    signsHeading: "कब विशेषज्ञ की मदद लेनी चाहिए?",
    topics: [
      {
        id: "self-growth",
        number: "01",
        tag: "आत्म-विकास (SELF GROWTH)",
        title: "आत्म-विकास और आत्मविश्वास",
        shortDesc:
          "दूसरों से तुलना करना छोड़कर अपना असली आत्मविश्वास बनाएं और ऐसी दैनिक आदतें विकसित करें जो आपको आगे बढ़ाएं।",
        whyItMatters:
          "कॉलेज और करियर की शुरुआत में सोशल मीडिया और साथियों के दबाव के कारण अक्सर लगता है कि बाकी सब आगे निकल रहे हैं और आप पीछे रह गए हैं। इससे लगातार आत्म-संदेह और असफलता का डर पैदा होता है।",
        deepUnderstanding:
          "असली आत्म-विकास का मतलब रातों-रात परफेक्ट बनना नहीं है। इसका मतलब है खुद को समझना — अपनी ताकत को पहचानना, अपनी वर्तमान स्थिति को स्वीकार करना और बिना खुद को कोसे रोज़ छोटे-छोटे सुधार करना।",
        practicalSteps: [
          "दूसरों से तुलना करने के बजाय अपनी तुलना 30 दिन पहले के खुद से करें।",
          "एक साथ सब कुछ बदलने के बजाय रोज़ केवल 30 मिनट एक स्किल या अच्छी आदत पर काम करें।",
          "हर हफ्ते के अंत में उन 3 छोटी चीज़ों को लिखें जो आपने अच्छे से संभालीं।",
          "रात में देर तक सोशल मीडिया स्क्रॉल करने से बचें, क्योंकि यह बेवजह असुरक्षा की भावना बढ़ाता है।",
        ],
        whenToSeekHelp:
          "यदि आत्म-संदेह के कारण आप हफ्तों तक क्लास जाने, नए अवसरों में भाग लेने या लोगों से बात करने से कतरा रहे हैं, तो Swastprova के मेंटर से बात करें।",
      },
      {
        id: "stress-management",
        number: "02",
        tag: "तनाव प्रबंधन (STRESS)",
        title: "तनाव और ओवरथिंकिंग (Overthinking) प्रबंधन",
        shortDesc:
          "तेज़ भागते विचारों को शांत करने, पढ़ाई या परिवार के दबाव को संभालने और मानसिक थकान (Burnout) से बचने के आसान तरीके सीखें।",
        whyItMatters:
          "थोड़ा तनाव आपको काम पूरा करने में मदद करता है, लेकिन लगातार बना रहने वाला तनाव दिमाग को हमेशा अलर्ट मोड में रखता है — जिससे सिरदर्द, नींद न आना, चिड़चिड़ापन और ध्यान भटकने की समस्या होती है।",
        deepUnderstanding:
          "ओवरथिंकिंग तब होती है जब हमारा दिमाग भविष्य की सारी अनिश्चितताओं को एक ही पल में हल करने की कोशिश करता है। आप विचारों को ज़बरदस्ती रोक नहीं सकते, लेकिन शरीर को शांत करके और बड़ी समस्या को छोटे कदमों में बाँटकर इस चक्र को तोड़ सकते हैं।",
        practicalSteps: [
          "4-7-8 ब्रीदिंग तकनीक अपनाएं: 4 सेकंड गहरी सांस लें, 7 सेकंड रोकें और 8 सेकंड में धीरे-धीरे छोड़ें।",
          "'Brain Dump' करें: जो भी बातें मन में घूम रही हैं उन्हें एक कागज़ पर लिख दें ताकि दिमाग उन्हें बार-बार न दोहराए।",
          "पढ़ाई के दौरान 50/10 नियम अपनाएं — 50 मिनट एकाग्र पढ़ाई और 10 मिनट बिना मोबाइल के आराम।",
          "उन चीज़ों को अलग करें जो आज आपके नियंत्रण में हैं और जो आपके हाथ में नहीं हैं।",
        ],
        whenToSeekHelp:
          "यदि तनाव के कारण बार-बार घबराहट, सीने में भारीपन, नींद की कमी या दो हफ्ते से ज़्यादा समय तक पढ़ाई में मन न लगने की समस्या हो, तो साइकोलॉजिस्ट से सलाह लें।",
      },
      {
        id: "emotional-wellness",
        number: "03",
        tag: "भावनात्मक संतुलन",
        title: "भावनात्मक स्वास्थ्य (Emotional Wellness)",
        shortDesc:
          "उदासी, गुस्सा, अपराधबोध या निराशा जैसी भारी भावनाओं को समझें और उन्हें मन में दबाने के बजाय स्वस्थ तरीके से संभालना सीखें।",
        whyItMatters:
          "अक्सर युवाओं को सिखाया जाता है कि 'मजबूत बनो' और अपनी भावनाएं मत दिखाओ। लेकिन दबाई हुई भावनाएं खत्म नहीं होतीं — वे बाद में अचानक गुस्से, खालीपन या थकान के रूप में बाहर आती हैं।",
        deepUnderstanding:
          "भावनात्मक स्वास्थ्य का मतलब हर समय खुश रहना नहीं है। इसका मतलब है उदासी या निराशा महसूस होने पर खुद को दोष दिए बिना उस भावना को स्वीकार करना और सुरक्षित तरीके से व्यक्त करना।",
        practicalSteps: [
          "अपनी भावना को सही नाम दें (जैसे 'मैं कमज़ोर हूँ' कहने के बजाय कहें 'मैं आज थका हुआ और निराश महसूस कर रहा हूँ')।",
          "15 मिनट शांत बैठें या डायरी लिखें, बिना तुरंत मूड ठीक करने का दबाव डाले।",
          "किसी एक भरोसेमंद दोस्त, परिवार के सदस्य या काउंसलर से ईमानदारी से बात करें।",
          "जब आप भावनात्मक रूप से बहुत थके हों, तब जीवन के कोई बड़े फैसले न लें।",
        ],
        whenToSeekHelp:
          "यदि लगातार उदासी, खालीपन या मानसिक दर्द दो हफ्ते से अधिक समय तक बना रहे और दिनचर्या को प्रभावित करे, तो प्रमाणित साइकोलॉजिस्ट से संपर्क करें।",
      },
      {
        id: "mindfulness",
        number: "04",
        tag: "एकाग्रता और शांति",
        title: "माइंडफुलनेस (Mindfulness) और वर्तमान में जीना",
        shortDesc:
          "अतीत के पछतावे और भविष्य की चिंताओं से ध्यान हटाकर सरल दैनिक अभ्यासों के ज़रिए वर्तमान पल में लौटना सीखें।",
        whyItMatters:
          "ज़्यादातर चिंता भविष्य ('अगर मैं फेल हो गया तो?') में रहती है और ज़्यादातर पछतावा अतीत ('मैंने ऐसा क्यों कहा?') में। माइंडफुलनेस आपके मन को वापस वर्तमान में लाती है, जहाँ आप सच में कुछ कर सकते हैं।",
        deepUnderstanding:
          "माइंडफुलनेस के लिए पहाड़ों में जाकर घंटों ध्यान लगाने की ज़रूरत नहीं है। दिन में सिर्फ 3 मिनट अपनी सांसों, भोजन या आसपास की आवाज़ों पर पूरा ध्यान देना भी थके हुए दिमाग को रीसेट कर देता है।",
        practicalSteps: [
          "जब भी मन घबराए, 5-4-3-2-1 तकनीक अपनाएं: 5 चीज़ें देखें, 4 महसूस करें, 3 सुनें, 2 सूंघें और 1 स्वाद लें।",
          "सुबह उठने के बाद पहले 10 मिनट मोबाइल फोन न देखें।",
          "शाम को 10 मिनट धीमी गति से टहलें और अपने कदमों व सांसों पर ध्यान दें।",
          "गुस्से या जल्दबाज़ी में जवाब देने से पहले 3 गहरी सांसें लें।",
        ],
        whenToSeekHelp:
          "यदि शांत माहौल में भी आपका मन लगातार अशांत या कटा हुआ महसूस करे, तो गाइडेड थेरेपी बहुत मददगार हो सकती है।",
      },
      {
        id: "talk-connect",
        number: "05",
        tag: "संवाद और जुड़ाव",
        title: "बात करें, साझा करें और जुड़ें",
        shortDesc:
          "चुप्पी और अकेलेपन को तोड़ें। जानें कि किसी भरोसेमंद व्यक्ति, मेंटर या AI साथी से मन की बात कहने से बोझ कैसे हल्का होता है।",
        whyItMatters:
          "घर से दूर रहने वाले या खुद को अकेला महसूस करने वाले छात्रों में अकेलापन सबसे बड़ी अनकही समस्या है।",
        deepUnderstanding:
          "अपनी चिंताओं को शब्दों में बोलने से उलझी हुई भावनाएं स्पष्ट हो जाती हैं और उनका समाधान दिखने लगता है। किसी से बात करने के लिए स्थिति के बहुत बिगड़ने का इंतज़ार न करें।",
        practicalSteps: [
          "यदि शुरुआत में किसी इंसान से बात करने में झिझक हो, तो पहले Swastprova के Life Compass AI से अपने विचार साझा करें।",
          "किसी दोस्त या परिजन को एक सरल संदेश भेजें: 'इस हफ्ते थोड़ा भारी महसूस हो रहा है, क्या हम 10 मिनट बात कर सकते हैं?'",
          "Swastprova के किसी छात्र मेंटर से जुड़ें जो कॉलेज और करियर के ऐसे ही दबाव से गुज़र चुका है।",
          "ऐसे सकारात्मक समूहों से जुड़ें जहाँ ईमानदार बातचीत का सम्मान होता है।",
        ],
        whenToSeekHelp:
          "यदि आप खुद को पूरी तरह अकेला या असुरक्षित महसूस कर रहे हैं, तो तुरंत Swastprova की Emergency Support हेल्पलाइन (Tele-MANAS 14416) पर कॉल करें।",
      },
      {
        id: "healthy-goals",
        number: "06",
        tag: "दिशा और लक्ष्य",
        title: "स्वस्थ लक्ष्य और जीवन की स्पष्टता",
        shortDesc:
          "खुद पर अनावश्यक दबाव डालने के बजाय ऐसे व्यावहारिक और छोटे लक्ष्य बनाएं जो आपके मानसिक स्वास्थ्य के साथ तालमेल बिठाएं।",
        whyItMatters:
          "दिशा की कमी से लगातार बेचैनी रहती है, जबकि बहुत ज़्यादा कठोर लक्ष्य बार-बार थकान और निराशा देते हैं।",
        deepUnderstanding:
          "स्पष्टता महीनों तक बैठकर सोचने से नहीं आती — यह छोटे कदम उठाने, यह देखने से कि आपके लिए क्या काम करता है, और शांति से आगे बढ़ने से आती है।",
        practicalSteps: [
          "6 महीने के बड़े लक्ष्य को एक छोटे साप्ताहिक लक्ष्य और रोज़ के 25 मिनट के काम में बाँटें।",
          "7–8 घंटे की नींद ज़रूर लें — थका हुआ दिमाग सही योजना नहीं बना सकता।",
          "हर रविवार शाम अपनी दिनचर्या की समीक्षा करें और एक अनावश्यक भटकाव कम करें।",
          "अपने करियर या पढ़ाई की योजना पर Swastprova मेंटर से चर्चा करें।",
        ],
        whenToSeekHelp:
          "यदि भविष्य को लेकर भ्रम महीनों तक आपको निराश या अटका हुआ महसूस कराए, तो मेंटरशिप और काउंसलिंग से सही दिशा मिल सकती है।",
      },
    ],
    habitsEyebrow: "दैनिक स्वास्थ्य दिनचर्या",
    habitsTitle: "छोटी दैनिक आदतें जो आपके मन की रक्षा करती हैं",
    habitsDesc:
      "आपको एक ही दिन में सब कुछ बदलने की ज़रूरत नहीं है। आज आपने जो आदत अपनाई है, उस पर क्लिक करके निशान लगाएं:",
    habits: [
      {
        title: "सोने और जागने का एक नियमित समय रखें",
        detail: "7–8 घंटे की नियमित नींद मूड, याददाश्त और भावनात्मक संतुलन को मजबूत करती है।",
      },
      {
        title: "पढ़ाई या काम के बीच स्क्रीन-फ्री ब्रेक लें",
        detail: "हर एक घंटे में 10 मिनट मोबाइल/लैपटॉप से दूर रहकर आंखों और दिमाग को आराम दें।",
      },
      {
        title: "रोज़ कम से कम 20–30 मिनट शारीरिक गतिविधि करें",
        detail: "टहलना, स्ट्रेचिंग या हल्का व्यायाम शरीर में तनाव कम करने वाले हार्मोन बढ़ाता है।",
      },
      {
        title: "कम से कम एक भरोसेमंद व्यक्ति के संपर्क में रहें",
        detail: "एक छोटी ईमानदार बातचीत अकेलेपन को अंदर ही अंदर बढ़ने से रोकती है।",
      },
      {
        title: "मन भारी होने पर अपने विचारों को कागज़ पर लिखें",
        detail: "लिखने से दिमाग की उलझन कम होती है और समस्या का हल साफ दिखने लगता है।",
      },
      {
        title: "ज़रूरत पड़ने पर समय रहते विशेषज्ञ की मदद लें",
        detail: "साइकोलॉजिस्ट से बात करना बिल्कुल वैसा ही है जैसे शारीरिक स्वास्थ्य के लिए डॉक्टर से मिलना।",
      },
    ],
    supportTitle: "आपको हर उलझन अकेले सुलझाने की ज़रूरत नहीं है।",
    supportText:
      "चाहे आप अपने मन की बात हमारे AI साथी से साझा करना चाहें या किसी प्रमाणित साइकोलॉजिस्ट के साथ निजी सेशन बुक करना चाहें, Swastprova आपके साथ है।",
    supportPrimary: "AI से बातचीत शुरू करें →",
    supportSecondary: "साइकोलॉजिस्ट खोजें",
    disclaimer:
      "Swastprova मानसिक स्वास्थ्य से जुड़ी सामान्य जानकारी और सहयोग प्रदान करता है। यह किसी बीमारी के चिकित्सीय निदान (Medical Diagnosis) या डॉक्टर का विकल्प नहीं है। आपात स्थिति में Tele-MANAS (14416) पर कॉल करें।",
    backBtn: "← Health & Mentorship पर वापस जाएं",
  },
};

const MentalHealth = () => {
  const navigate = useNavigate();

  // Language State: "en" (English) or "hi" (Hindi)
  const [lang, setLang] = useState("en");

  // Track which topic's "See more" drawer is open
  const [expandedTopic, setExpandedTopic] = useState("self-growth");

  // Track checked daily habits for interactive engagement
  const [checkedHabits, setCheckedHabits] = useState({});

  const t = CONTENT[lang];

  const toggleTopic = (id) => {
    setExpandedTopic((prev) => (prev === id ? null : id));
  };

  const toggleHabit = (index) => {
    setCheckedHabits((prev) => ({
      ...prev,
      [index]: !prev[index],
    }));
  };

  return (
    <div className="sp-mh-page">
      {/* ================= HERO + LANGUAGE SWITCHER ================= */}
      <section className="sp-mh-hero">
        <div className="sp-container">
          <div className="sp-mh-topbar">
            <span className="sp-pill">{t.eyebrow}</span>

            {/* HINDI / ENGLISH TOGGLE BUTTONS */}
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

          <p className="sp-mh-hero-desc">{t.heroDesc}</p>

          <div className="sp-mh-hero-btns">
            <button
              type="button"
              className="sp-btn-primary"
              onClick={() => navigate("/LiveChat")}
            >
              {t.primaryCta}
            </button>

            <button
              type="button"
              className="sp-btn-secondary"
              onClick={() => navigate("/psychologists")}
            >
              {t.secondaryCta}
            </button>
          </div>
        </div>
      </section>

      {/* ================= INTRO CALLOUT ================= */}
      <section className="sp-mh-intro-wrap">
        <div className="sp-container">
          <div className="sp-mh-intro-card">
            <div className="sp-intro-bar"></div>
            <div>
              <h2>{t.introTitle}</h2>
              <p>{t.introText}</p>
            </div>
          </div>
        </div>
      </section>

      {/* ================= LINE-BY-LINE TOPICS + SEE MORE ================= */}
      <section className="sp-mh-topics-section">
        <div className="sp-container">
          <div className="sp-section-head">
            <span className="sp-eyebrow">{t.exploreEyebrow}</span>
            <h2>{t.exploreTitle}</h2>
            <p>{t.exploreDesc}</p>
          </div>

          <div className="sp-topic-list">
            {t.topics.map((topic) => {
              const isOpen = expandedTopic === topic.id;

              return (
                <article
                  key={topic.id}
                  className={`sp-topic-row ${isOpen ? "open" : ""}`}
                >
                  {/* VISIBLE ROW HEADER */}
                  <div className="sp-topic-main">
                    <div className="sp-topic-info">
                      <div className="sp-topic-meta">
                        <span className="sp-topic-num">{topic.number}</span>
                        <span className="sp-topic-tag">{topic.tag}</span>
                      </div>
                      <h3>{topic.title}</h3>
                      <p>{topic.shortDesc}</p>
                    </div>

                    <div className="sp-topic-actions">
                      <button
                        type="button"
                        className="sp-btn-seemore"
                        onClick={() => toggleTopic(topic.id)}
                        aria-expanded={isOpen}
                      >
                        {isOpen ? t.showLess : t.seeMore}
                      </button>
                    </div>
                  </div>

                  {/* EXPANDABLE DEEP GUIDE DRAWER */}
                  {isOpen && (
                    <div className="sp-topic-details">
                      <div className="sp-detail-two-col">
                        <div className="sp-detail-box">
                          <h4>{t.whyHeading}</h4>
                          <p>{topic.whyItMatters}</p>
                        </div>

                        <div className="sp-detail-box">
                          <h4>{t.deepHeading}</h4>
                          <p>{topic.deepUnderstanding}</p>
                        </div>
                      </div>

                      <div className="sp-detail-steps-box">
                        <h4>{t.stepsHeading}</h4>
                        <ul>
                          {topic.practicalSteps.map((step, i) => (
                            <li key={i}>{step}</li>
                          ))}
                        </ul>
                      </div>

                      <div className="sp-detail-support-note">
                        <strong>{t.signsHeading}:</strong>{" "}
                        <span>{topic.whenToSeekHelp}</span>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================= INTERACTIVE DAILY HABITS ================= */}
      <section className="sp-mh-habits-section">
        <div className="sp-container">
          <div className="sp-section-head">
            <span className="sp-eyebrow">{t.habitsEyebrow}</span>
            <h2>{t.habitsTitle}</h2>
            <p>{t.habitsDesc}</p>
          </div>

          <div className="sp-habits-grid">
            {t.habits.map((habit, index) => {
              const isChecked = !!checkedHabits[index];

              return (
                <div
                  key={index}
                  className={`sp-habit-card ${isChecked ? "checked" : ""}`}
                  onClick={() => toggleHabit(index)}
                  role="checkbox"
                  aria-checked={isChecked}
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      toggleHabit(index);
                    }
                  }}
                >
                  <div className={`sp-habit-check ${isChecked ? "done" : ""}`}>
                    {isChecked ? "✓" : ""}
                  </div>
                  <div>
                    <strong>{habit.title}</strong>
                    <p>{habit.detail}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================= BOTTOM SUPPORT & DISCLAIMER ================= */}
      <section className="sp-mh-footer">
        <div className="sp-container">
          <div className="sp-support-banner">
            <div>
              <h2>{t.supportTitle}</h2>
              <p>{t.supportText}</p>
            </div>

            <div className="sp-support-btns">
              <button
                type="button"
                className="sp-btn-light"
                onClick={() => navigate("/LiveChat")}
              >
                {t.supportPrimary}
              </button>
              <button
                type="button"
                className="sp-btn-outline-light"
                onClick={() => navigate("/psychologists")}
              >
                {t.supportSecondary}
              </button>
            </div>
          </div>

          <p className="sp-mh-disclaimer">{t.disclaimer}</p>

          <div className="sp-back-wrap">
            <button
              type="button"
              className="sp-btn-secondary"
              onClick={() => navigate("/health")}
            >
              {t.backBtn}
            </button>
          </div>
        </div>
      </section>

      <style>{`
        .sp-mh-page {
          min-height: 100vh;
          background-color: #faf9f6;
          color: #1c2523;
          overflow-x: hidden;
        }

        .sp-container {
          width: 90%;
          max-width: 1120px;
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

        .sp-btn-primary:hover {
          background-color: #24574f;
        }

        .sp-btn-secondary {
          padding: 13px 22px;
          border-radius: 10px;
          border: 1.5px solid #cbd5cf;
          background-color: #ffffff;
          color: #183f39;
          font-size: 0.94rem;
          font-weight: 600;
          cursor: pointer;
          white-space: nowrap;
        }

        .sp-btn-secondary:hover {
          border-color: #183f39;
          background-color: #f4f7f5;
        }

        .sp-btn-seemore {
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

        .sp-btn-seemore:hover {
          background-color: #183f39;
          color: #ffffff;
        }

        .sp-btn-light {
          padding: 13px 22px;
          border-radius: 10px;
          border: none;
          background-color: #ffffff;
          color: #183f39;
          font-size: 0.94rem;
          font-weight: 600;
          cursor: pointer;
        }

        .sp-btn-outline-light {
          padding: 12px 20px;
          border-radius: 10px;
          border: 1px solid rgba(255, 255, 255, 0.38);
          background-color: transparent;
          color: #ffffff;
          font-size: 0.92rem;
          font-weight: 600;
          cursor: pointer;
        }

        /* HERO & LANGUAGE TOGGLE */
        .sp-mh-hero {
          padding: 52px 0 60px;
          background-color: #faf9f6;
          border-bottom: 1px solid #e3e0d8;
        }

        .sp-mh-topbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 14px;
          margin-bottom: 22px;
        }

        .sp-pill {
          display: inline-block;
          padding: 6px 14px;
          border-radius: 999px;
          background-color: #e6efe9;
          color: #183f39;
          font-size: 0.78rem;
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

        .sp-mh-hero h1 {
          font-family: "Fraunces", Georgia, serif;
          font-size: clamp(2.2rem, 4.6vw, 3.5rem);
          line-height: 1.12;
          color: #1c2523;
          margin-bottom: 16px;
        }

        .sp-accent {
          color: #183f39;
        }

        .sp-mh-hero-desc {
          max-width: 680px;
          font-size: 1.04rem;
          line-height: 1.75;
          color: #4e5d59;
          margin-bottom: 28px;
        }

        .sp-mh-hero-btns {
          display: flex;
          flex-wrap: wrap;
          gap: 12px;
        }

        /* INTRO CARD */
        .sp-mh-intro-wrap {
          padding: 40px 0 10px;
        }

        .sp-mh-intro-card {
          background-color: #ffffff;
          border: 1px solid #e3e0d8;
          border-radius: 16px;
          padding: 26px 28px;
          display: flex;
          gap: 18px;
          align-items: stretch;
        }

        .sp-intro-bar {
          width: 4px;
          min-width: 4px;
          border-radius: 4px;
          background-color: #183f39;
        }

        .sp-mh-intro-card h2 {
          font-family: "Fraunces", Georgia, serif;
          font-size: 1.35rem;
          color: #1c2523;
          margin-bottom: 8px;
        }

        .sp-mh-intro-card p {
          font-size: 0.96rem;
          line-height: 1.7;
          color: #4e5d59;
        }

        /* TOPICS LIST */
        .sp-mh-topics-section {
          padding: 56px 0 72px;
        }

        .sp-section-head {
          max-width: 720px;
          margin-bottom: 34px;
        }

        .sp-eyebrow {
          display: block;
          font-size: 0.74rem;
          font-weight: 700;
          letter-spacing: 0.09em;
          color: #183f39;
          margin-bottom: 8px;
        }

        .sp-section-head h2 {
          font-family: "Fraunces", Georgia, serif;
          font-size: clamp(1.7rem, 3.2vw, 2.35rem);
          color: #1c2523;
          margin-bottom: 10px;
        }

        .sp-section-head p {
          font-size: 0.98rem;
          line-height: 1.7;
          color: #4e5d59;
        }

        .sp-topic-list {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .sp-topic-row {
          background-color: #ffffff;
          border: 1px solid #e3e0d8;
          border-radius: 16px;
          padding: 24px 28px;
          transition: border-color 0.2s ease, box-shadow 0.2s ease;
        }

        .sp-topic-row:hover,
        .sp-topic-row.open {
          border-color: #183f39;
          box-shadow: 0 8px 24px rgba(24, 63, 57, 0.06);
        }

        .sp-topic-main {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 24px;
        }

        .sp-topic-info {
          flex: 1;
          min-width: 0;
        }

        .sp-topic-meta {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 8px;
        }

        .sp-topic-num {
          font-size: 0.78rem;
          font-weight: 700;
          color: #183f39;
          background-color: #e6efe9;
          padding: 3px 9px;
          border-radius: 6px;
        }

        .sp-topic-tag {
          font-size: 0.74rem;
          font-weight: 700;
          letter-spacing: 0.06em;
          color: #5c6e69;
        }

        .sp-topic-info h3 {
          font-family: "Fraunces", Georgia, serif;
          font-size: 1.35rem;
          color: #1c2523;
          margin-bottom: 6px;
        }

        .sp-topic-info p {
          font-size: 0.95rem;
          line-height: 1.65;
          color: #4e5d59;
        }

        .sp-topic-actions {
          flex-shrink: 0;
        }

        /* EXPANDED DEEP CONTENT */
        .sp-topic-details {
          margin-top: 22px;
          padding-top: 22px;
          border-top: 1px solid #ece9e1;
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .sp-detail-two-col {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 16px;
        }

        .sp-detail-box,
        .sp-detail-steps-box {
          background-color: #faf9f6;
          border: 1px solid #eae7df;
          border-radius: 12px;
          padding: 18px 20px;
        }

        .sp-detail-box h4,
        .sp-detail-steps-box h4 {
          font-size: 0.85rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          color: #183f39;
          margin-bottom: 8px;
        }

        .sp-detail-box p {
          font-size: 0.93rem;
          line-height: 1.7;
          color: #364542;
        }

        .sp-detail-steps-box ul {
          padding-left: 20px;
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .sp-detail-steps-box li {
          font-size: 0.93rem;
          line-height: 1.6;
          color: #1c2523;
        }

        .sp-detail-support-note {
          padding: 13px 16px;
          border-radius: 10px;
          background-color: #e6efe9;
          color: #183f39;
          font-size: 0.9rem;
          line-height: 1.55;
        }

        /* DAILY HABITS */
        .sp-mh-habits-section {
          padding: 68px 0;
          background-color: #f3f1ec;
          border-top: 1px solid #e3e0d8;
          border-bottom: 1px solid #e3e0d8;
        }

        .sp-habits-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 14px;
        }

        .sp-habit-card {
          background-color: #ffffff;
          border: 1px solid #e3e0d8;
          border-radius: 14px;
          padding: 18px 20px;
          display: flex;
          align-items: flex-start;
          gap: 14px;
          cursor: pointer;
          transition: border-color 0.2s ease, background-color 0.2s ease;
        }

        .sp-habit-card:hover {
          border-color: #183f39;
        }

        .sp-habit-card.checked {
          background-color: #f2f8f5;
          border-color: #183f39;
        }

        .sp-habit-check {
          width: 24px;
          height: 24px;
          min-width: 24px;
          border-radius: 7px;
          border: 1.5px solid #b8c4be;
          background-color: #ffffff;
          color: #ffffff;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 0.85rem;
          font-weight: 700;
          margin-top: 2px;
        }

        .sp-habit-check.done {
          background-color: #183f39;
          border-color: #183f39;
        }

        .sp-habit-card strong {
          display: block;
          font-size: 0.98rem;
          color: #1c2523;
          margin-bottom: 4px;
        }

        .sp-habit-card p {
          font-size: 0.88rem;
          line-height: 1.55;
          color: #4e5d59;
        }

        /* FOOTER */
        .sp-mh-footer {
          padding: 64px 0 72px;
        }

        .sp-support-banner {
          background-color: #183f39;
          color: #ffffff;
          border-radius: 18px;
          padding: 34px 36px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 24px;
        }

        .sp-support-banner h2 {
          font-family: "Fraunces", Georgia, serif;
          font-size: 1.6rem;
          color: #ffffff;
          margin-bottom: 8px;
        }

        .sp-support-banner p {
          color: #d6e4de;
          font-size: 0.95rem;
          line-height: 1.65;
          max-width: 620px;
        }

        .sp-support-btns {
          display: flex;
          flex-wrap: wrap;
          gap: 12px;
        }

        .sp-mh-disclaimer {
          text-align: center;
          max-width: 780px;
          margin: 26px auto 22px;
          font-size: 0.84rem;
          line-height: 1.6;
          color: #5c6e69;
        }

        .sp-back-wrap {
          text-align: center;
        }

        /* RESPONSIVE */
        @media (max-width: 860px) {
          .sp-topic-main,
          .sp-support-banner {
            flex-direction: column;
            align-items: flex-start;
          }

          .sp-detail-two-col,
          .sp-habits-grid {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 600px) {
          .sp-container {
            width: calc(100% - 28px);
          }

          .sp-topic-row,
          .sp-support-banner {
            padding: 20px 18px;
          }

          .sp-mh-hero-btns button,
          .sp-topic-actions,
          .sp-topic-actions button,
          .sp-support-btns,
          .sp-support-btns button {
            width: 100%;
          }
        }
      `}</style>
    </div>
  );
};

export default MentalHealth;
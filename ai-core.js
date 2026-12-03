/* ===== MEDORA Clinical AI Core (Multilingual Triage, Voice & BYOK LLM) ===== */
(function (global) {
  "use strict";

  const I18N = {
    en: {
      htmlLang: "en",
      voiceLang: "en-IN",
      brandSub: "Clinical Voice & AI Triage",
      navHome: "Home",
      navPatient: "Patient Portal",
      navDoctor: "Doctor Portal",
      navEmergency: "Emergency",
      emergency: "EMERGENCY",
      assistantName: "MEDORA Clinical AI",
      assistantSub: "Multilingual Triage Assistant",
      ready: "Ready",
      speakingState: "Speaking",
      listeningState: "Listening",
      thinkingState: "Analyzing...",
      orbTitle: "Voice & Text Triage",
      orbIdle: "Tap mic or orb to speak, or type a symptom below.",
      listening: 'Listening... say a symptom or "Patient", "Doctor", "Emergency"',
      heard: "Heard:",
      speakBtn: "Speak",
      stopSpeakBtn: "Stop Mic",
      hearBtn: "Read Aloud",
      muteLabel: "Auto-Voice",
      clearLabel: "Clear",
      settingsLabel: "AI Model",
      inputPlaceholder: "Describe symptoms, ask a health question, or say a command...",
      send: "Ask AI",
      noMic: "Voice recognition is supported in Chrome/Edge. You can type your question below.",
      micDenied: "Microphone permission was denied. Please allow mic access or type below.",
      noVoice: "Device voice unavailable for this language; text response shown.",
      welcome: {
        urgency: "consult",
        badge: "MEDORA AI Ready",
        title: "Hello! I am MEDORA, your AI Clinical Assistant.",
        body: "Tell me your symptoms (e.g., fever, headache, chest pain, cough), ask about medications or appointments, or say Patient, Doctor, or Emergency.",
        steps: [
          "Multilingual triage in English, Tamil & Hindi",
          "Instant urgency assessment & self-care guidance",
          "Direct escalation to 108 / 112 in emergencies"
        ],
        actions: [
          { label: "Open Patient Portal", href: "Patient.html" },
          { label: "Book Appointment", href: "Patient.html#appointments" }
        ]
      },
      chips: [
        { label: "I have a fever & body ache", cmd: "I have a fever and body ache since yesterday" },
        { label: "Chest pain", cmd: "Sudden chest pain and shortness of breath" },
        { label: "Headache & dizziness", cmd: "I have a throbbing headache and feel dizzy" },
        { label: "Open Patient Portal", cmd: "Open patient portal" }
      ],
      fabLabel: "Ask MEDORA AI"
    },
    ta: {
      htmlLang: "ta",
      voiceLang: "ta-IN",
      brandSub: "மருத்துவ குரல் & AI உதவி",
      navHome: "முகப்பு",
      navPatient: "நோயாளி பகுதி",
      navDoctor: "மருத்துவர் பகுதி",
      navEmergency: "அவசரம்",
      emergency: "அவசரம்",
      assistantName: "MEDORA மருத்துவ AI",
      assistantSub: "பன்மொழி மருத்துவ உதவியாளர்",
      ready: "தயார்",
      speakingState: "பேசுகிறது",
      listeningState: "கேட்கிறது",
      thinkingState: "ஆய்வு செய்கிறது...",
      orbTitle: "குரல் & உரை மருத்துவ உதவி",
      orbIdle: "மைக்கை அழுத்திப் பேசவும் அல்லது கீழே அறிகுறியை தட்டச்சு செய்யவும்.",
      listening: 'கேட்கிறேன்... அறிகுறி அல்லது "நோயாளி", "மருத்துவர்" என்று சொல்லுங்கள்',
      heard: "நீங்கள் சொன்னது:",
      speakBtn: "பேசுங்கள்",
      stopSpeakBtn: "நிறுத்து",
      hearBtn: "மீண்டும் கேள்",
      muteLabel: "தானியங்கி குரல்",
      clearLabel: "அழி",
      settingsLabel: "AI அமைப்பு",
      inputPlaceholder: "உங்கள் அறிகுறி அல்லது மருத்துவக் கேள்வியை தட்டச்சு செய்யவும்...",
      send: "கேள்",
      noMic: "குரல் பதிவு Chrome அல்லது Edge-இல் வேலை செய்யும். கீழே தட்டச்சு செய்யலாம்.",
      micDenied: "மைக்ரோஃபோன் அனுமதி தேவை. கீழே தட்டச்சு செய்யவும்.",
      noVoice: "இந்த சாதனத்தில் தமிழ் குரல் இல்லை; உரை பதில் காட்டப்பட்டுள்ளது.",
      welcome: {
        urgency: "consult",
        badge: "MEDORA AI தயார்",
        title: "வணக்கம்! நான் MEDORA, உங்கள் மருத்துவ AI உதவியாளர்.",
        body: "காய்ச்சல், தலைவலி, இருமல் போன்ற அறிகுறிகளைச் சொல்லுங்கள் அல்லது நோயாளி, மருத்துவர், அவசரம் எனக் கேளுங்கள்.",
        steps: [
          "தமிழ், ஆங்கிலம், இந்தியில் உடனடி மருத்துவ வழிகாட்டுதல்",
          "அறிகுறி தீவிரத்தை அறியும் AI பரிசோதனை",
          "அவசர நிலையில் 108 / 112 நேரடி உதவி"
        ],
        actions: [
          { label: "நோயாளி பகுதி", href: "Patient.html" },
          { label: "நேரம் முன்பதிவு", href: "Patient.html#appointments" }
        ]
      },
      chips: [
        { label: "காய்ச்சல் & உடல் வலி", cmd: "எனக்கு காய்ச்சல் மற்றும் உடல் வலி உள்ளது" },
        { label: "நெஞ்சு வலி", cmd: "திடீர் நெஞ்சு வலி மற்றும் மூச்சுத் திணறல்" },
        { label: "தலைவலி & மயக்கம்", cmd: "கடுமையான தலைவலி மற்றும் மயக்கம்" },
        { label: "நோயாளி பகுதி", cmd: "நோயாளி பகுதியைத் திற" }
      ],
      fabLabel: "MEDORA AI உதவி"
    },
    hi: {
      htmlLang: "hi",
      voiceLang: "hi-IN",
      brandSub: "क्लिनिकल वॉइस व AI ट्रायज",
      navHome: "होम",
      navPatient: "मरीज़ पोर्टल",
      navDoctor: "डॉक्टर पोर्टल",
      navEmergency: "आपातकाल",
      emergency: "आपातकाल",
      assistantName: "MEDORA क्लिनिकल AI",
      assistantSub: "बहुभाषी स्वास्थ्य सहायक",
      ready: "तैयार",
      speakingState: "बोल रहा है",
      listeningState: "सुन रहा है",
      thinkingState: "विश्लेषण...",
      orbTitle: "वॉइस और टेक्स्ट ट्रायज",
      orbIdle: "बोलने के लिए माइक दबाएँ या नीचे अपने लक्षण लिखें।",
      listening: 'सुन रहा हूँ... लक्षण बताएं या "मरीज़", "डॉक्टर", "आपातकाल" बोलें',
      heard: "आपने कहा:",
      speakBtn: "बोलें",
      stopSpeakBtn: "रोकें",
      hearBtn: "फिर सुनें",
      muteLabel: "ऑटो-वॉइस",
      clearLabel: "साफ़ करें",
      settingsLabel: "AI मॉडल",
      inputPlaceholder: "लक्षण लिखें, स्वास्थ्य प्रश्न पूछें या कमांड दें...",
      send: "पूछें",
      noMic: "वॉइस पहचान Chrome या Edge में चलती है। आप नीचे टाइप कर सकते हैं।",
      micDenied: "माइक्रोफ़ोन अनुमति नहीं मिली। कृपया नीचे टाइप करें।",
      noVoice: "इस डिवाइस में हिन्दी आवाज़ उपलब्ध नहीं है; टेक्स्ट उत्तर दिखाया गया है।",
      welcome: {
        urgency: "consult",
        badge: "MEDORA AI तैयार",
        title: "नमस्ते! मैं MEDORA, आपका क्लिनिकल AI सहायक हूँ।",
        body: "अपने लक्षण (जैसे बुखार, सिरदर्द, खांसी, सीने में दर्द) बताएं, या मरीज़, डॉक्टर या आपातकाल पोर्टल खोलने को कहें।",
        steps: [
          "हिन्दी, अंग्रेज़ी और तमिल में तुरंत स्वास्थ्य मार्गदर्शन",
          "लक्षणों की गंभीरता के अनुसार प्राथमिक ट्रायज",
          "आपात स्थिति में 108 / 112 पर तुरंत सहायता"
        ],
        actions: [
          { label: "मरीज़ पोर्टल खोलें", href: "Patient.html" },
          { label: "अपॉइंटमेंट बुक करें", href: "Patient.html#appointments" }
        ]
      },
      chips: [
        { label: "बुखार और बदन दर्द", cmd: "मुझे कल से बुखार और बदन दर्द है" },
        { label: "सीने में दर्द", cmd: "अचानक सीने में दर्द और सांस फूलना" },
        { label: "सिरदर्द और चक्कर", cmd: "मुझे तेज सिरदर्द और चक्कर आ रहे हैं" },
        { label: "मरीज़ पोर्टल", cmd: "मरीज़ पोर्टल खोलें" }
      ],
      fabLabel: "MEDORA AI पूछें"
    }
  };

  const LANG_WORDS = {
    en: ["english", "switch to english", "இங்கிலீஷ்", "ஆங்கிலம்", "अंग्रेजी", "इंग्लिश"],
    ta: ["tamil", "switch to tamil", "தமிழ்", "तमिल"],
    hi: ["hindi", "switch to hindi", "இந்தி", "हिन्दी", "हिंदी"]
  };

  const norm = (s) => (s || "").normalize("NFD").replace(/\u093C/g, "").toLowerCase().trim();

  function getLang() {
    try {
      const saved = localStorage.getItem("medoraLang") || localStorage.getItem("medicareLang");
      if (saved && I18N[saved]) return saved;
    } catch (e) {}
    return "en";
  }

  function saveLang(code) {
    if (!I18N[code]) code = "en";
    try {
      localStorage.setItem("medoraLang", code);
    } catch (e) {}
    document.documentElement.lang = I18N[code].htmlLang;
    return code;
  }

  function getAiConfig() {
    try {
      const raw = localStorage.getItem("medoraAiConfig");
      return raw ? JSON.parse(raw) : { provider: "builtin", apiKey: "", model: "" };
    } catch (e) {
      return { provider: "builtin", apiKey: "", model: "" };
    }
  }

  function saveAiConfig(cfg) {
    try {
      localStorage.setItem("medoraAiConfig", JSON.stringify(cfg));
    } catch (e) {}
  }

  /* ===== Knowledge Base for Clinical Triage ===== */
  const CLINICAL_RULES = [
    {
      id: "emergency_redflag",
      urgency: "emergency",
      keywords: [
        "chest pain", "chest tightness", "heart attack", "can't breathe", "cannot breathe", "shortness of breath",
        "difficulty breathing", "choking", "unconscious", "fainted", "seizure", "stroke", "slurred speech",
        "face drooping", "severe bleeding", "heavy bleeding", "poison", "overdose", "anaphylaxis", "suicide",
        "நெஞ்சு வலி", "மூச்சுத் திணறல்", "மயக்கம்", "ரத்தப்போக்கு", "பக்கவாதம்",
        "सीने में दर्द", "सांस लेने में तकलीफ", "सांस फूलना", "बेहोश", "अत्यधिक रक्तस्राव", "स्ट्रोक"
      ],
      reply: {
        en: {
          badge: "Emergency Alert · Immediate Care",
          title: "Potential Medical Emergency Detected",
          body: "Your description includes red-flag symptoms that require immediate emergency medical evaluation. Do not drive yourself.",
          steps: [
            "Call 108 (Ambulance) or 112 (National Emergency) right away.",
            "Sit or lie in a comfortable position and loosen tight clothing.",
            "If conscious with suspected heart pain and not allergic, wait for emergency guidance before taking medication."
          ],
          warning: "Every minute matters for chest pain, breathing trouble, heavy bleeding, or stroke signs.",
          actions: [
            { label: "Open Emergency SOS", href: "emergency.html", danger: true },
            { label: "Call 108 Now", href: "tel:108", danger: true }
          ]
        },
        ta: {
          badge: "அவசர எச்சரிக்கை · உடனடி சிகிச்சை",
          title: "அவசர மருத்துவ நிலை அறிகுறிகள்",
          body: "நீங்கள் குறிப்பிட்ட அறிகுறிகளுக்கு உடனடி அவசர மருத்துவ உதவி தேவைப்படலாம். தாமதிக்க வேண்டாம்.",
          steps: [
            "உடனே 108 (ஆம்புலன்ஸ்) அல்லது 112-ஐ அழைக்கவும்.",
            "நோயாளியை அமைதியாக உட்கார அல்லது படுக்க வைக்கவும்; இறுக்கமான உடைகளைத் தளர்த்தவும்.",
            "தனியாக வாகனம் ஓட்டி மருத்துவமனைக்குச் செல்ல வேண்டாம்."
          ],
          warning: "நெஞ்சு வலி, மூச்சுத் திணறல், அதிக ரத்தப்போக்கு அல்லது பக்கவாத அறிகுறிகளில் ஒவ்வொரு நிமிடமும் முக்கியம்.",
          actions: [
            { label: "அவசர உதவி பக்கம்", href: "emergency.html", danger: true },
            { label: "108 அழைக்கவும்", href: "tel:108", danger: true }
          ]
        },
        hi: {
          badge: "आपातकालीन चेतावनी · तुरंत मदद",
          title: "संभावित गंभीर आपातकालीन लक्षण",
          body: "आपके लक्षणों में गंभीर संकेत शामिल हैं जिनके लिए तुरंत आपातकालीन चिकित्सा जांच आवश्यक है।",
          steps: [
            "तुरंत 108 (एम्बुलेंस) या 112 (आपातकाल) पर कॉल करें।",
            "मरीज़ को शांत बिठाएँ या लिटाएँ और तंग कपड़े ढीले कर दें।",
            "स्वयं गाड़ी चलाकर अस्पताल न जाएँ; मदद के आने का इंतज़ार करें।"
          ],
          warning: "सीने में दर्द, सांस फूलना, भारी रक्तस्राव या स्ट्रोक के संकेतों में हर मिनट कीमती है।",
          actions: [
            { label: "आपातकाल SOS खोलें", href: "emergency.html", danger: true },
            { label: "108 पर कॉल करें", href: "tel:108", danger: true }
          ]
        }
      }
    },
    {
      id: "nav_emergency",
      urgency: "emergency",
      navigateTo: "emergency.html",
      keywords: ["emergency", "ambulance", "sos", "108", "112", "அவசரம்", "ஆம்புலன்ஸ்", "आपातकाल", "इमरजेंसी", "एम्बुलेंस"],
      reply: {
        en: {
          badge: "Navigation · Emergency",
          title: "Opening Emergency Help",
          body: "Routing you to MEDORA Emergency SOS with direct 108/112 dialing, location sharing, and first-aid guides.",
          steps: ["Direct 108 & 112 quick-call buttons", "One-tap GPS location sharing", "Step-by-step first aid protocols"],
          actions: [{ label: "Go to Emergency SOS", href: "emergency.html", danger: true }]
        },
        ta: {
          badge: "வழிகாட்டி · அவசரம்",
          title: "அவசர உதவிப் பக்கத்தைத் திறக்கிறேன்",
          body: "108/112 நேரடி அழைப்பு, இருப்பிடப் பகிர்வு மற்றும் முதலுதவி வழிகாட்டியுடன் அவசரப் பக்கத்திற்குச் செல்கிறது.",
          steps: ["108 / 112 நேரடி அழைப்பு", "இருப்பிடம் (GPS) பகிர்வு", "முதலுதவி வழிமுறைகள்"],
          actions: [{ label: "அவசர உதவி பக்கம்", href: "emergency.html", danger: true }]
        },
        hi: {
          badge: "नेविगेशन · आपातकाल",
          title: "आपातकालीन सहायता खोल रहा हूँ",
          body: "आपको 108/112 सीधी कॉल, लोकेशन शेयरिंग और प्राथमिक चिकित्सा पेज पर ले जाया जा रहा है।",
          steps: ["108 व 112 डायरेक्ट कॉल", "GPS लोकेशन शेयरिंग", "प्राथमिक उपचार गाइड"],
          actions: [{ label: "आपातकाल पेज खोलें", href: "emergency.html", danger: true }]
        }
      }
    },
    {
      id: "nav_patient",
      urgency: "consult",
      navigateTo: "Patient.html",
      keywords: ["open patient", "patient portal", "patient dashboard", "book appointment", "appointment", "medical record", "medicine reminder", "நோயாளி", "நேரம் முன்பதிவு", "मरीज़", "अपॉइंटमेंट"],
      reply: {
        en: {
          badge: "Navigation · Patient Portal",
          title: "Opening Patient Care Portal",
          body: "You can book doctor appointments, review your medical records, track medication reminders, and run detailed symptom checks.",
          steps: ["Interactive Symptom Checker", "Doctor Appointment Scheduler", "Prescription & Medicine Tracker"],
          actions: [
            { label: "Go to Patient Portal", href: "Patient.html" },
            { label: "Book Appointment", href: "Patient.html#appointments" }
          ]
        },
        ta: {
          badge: "வழிகாட்டி · நோயாளி பகுதி",
          title: "நோயாளி பகுதியைத் திறக்கிறேன்",
          body: "மருத்துவர் நேரம் முன்பதிவு, மருத்துவ ஆவணங்கள் மற்றும் மருந்து நினைவூட்டல்களை இங்கே பார்க்கலாம்.",
          steps: ["AI அறிகுறி பரிசோதனை", "மருத்துவர் நேரம் முன்பதிவு", "மருந்து நினைவூட்டல்"],
          actions: [{ label: "நோயாளி பகுதிக்குச் செல்", href: "Patient.html" }]
        },
        hi: {
          badge: "नेविगेशन · मरीज़ पोर्टल",
          title: "मरीज़ पोर्टल खोल रहा हूँ",
          body: "यहाँ आप डॉक्टर अपॉइंटमेंट बुक कर सकते हैं, मेडिकल रिकॉर्ड देख सकते हैं और दवा रिमाइंडर सेट कर सकते हैं।",
          steps: ["AI लक्षण जांच", "अपॉइंटमेंट बुकिंग", "दवा रिमाइंडर ट्रैकर"],
          actions: [{ label: "मरीज़ पोर्टल खोलें", href: "Patient.html" }]
        }
      }
    },
    {
      id: "nav_doctor",
      urgency: "consult",
      navigateTo: "doctor.html",
      keywords: ["open doctor", "doctor portal", "doctor dashboard", "clinician", "triage queue", "soap note", "மருத்துவர்", "டாக்டர்", "डॉक्टर", "चिकित्सक"],
      reply: {
        en: {
          badge: "Navigation · Doctor Portal",
          title: "Opening Clinician Workspace",
          body: "Access the live patient triage queue, AI SOAP note generator, differential decision support, and today's clinic schedule.",
          steps: ["Prioritized Triage Queue", "AI Clinical Scribe & SOAP Notes", "Appointment Schedule Overview"],
          actions: [{ label: "Go to Doctor Portal", href: "doctor.html" }]
        },
        ta: {
          badge: "வழிகாட்டி · மருத்துவர் பகுதி",
          title: "மருத்துவர் பணிப்பகுதியைத் திறக்கிறேன்",
          body: "நோயாளி முன்னுரிமைப் பட்டியல், AI SOAP குறிப்பு உருவாக்கி மற்றும் இன்றைய அட்டவணையைப் பார்க்கலாம்.",
          steps: ["நோயாளி வரிசை", "AI மருத்துவ குறிப்பு (SOAP)", "மருத்துவ அட்டவணை"],
          actions: [{ label: "மருத்துவர் பகுதிக்குச் செல்", href: "doctor.html" }]
        },
        hi: {
          badge: "नेविगेशन · डॉक्टर पोर्टल",
          title: "डॉक्टर क्लिनिकल डैशबोर्ड खोल रहा हूँ",
          body: "यहाँ मरीज़ ट्रायज कतार, AI SOAP नोट जनरेटर और आज का क्लिनिक शेड्यूल उपलब्ध है।",
          steps: ["प्राथमिकता ट्रायज कतार", "AI क्लिनिकल SOAP नोट्स", "क्लिनिक शेड्यूल"],
          actions: [{ label: "डॉक्टर पोर्टल खोलें", href: "doctor.html" }]
        }
      }
    },
    {
      id: "fever",
      urgency: "consult",
      keywords: ["fever", "temperature", "chills", "body ache", "viral", "flu", "malaria", "dengue", "காய்ச்சல்", "உடல் வலி", "குளிர்", "बुखार", "बदन दर्द", "ठंड लगना"],
      reply: {
        en: {
          badge: "Triage · Moderate / Monitor",
          title: "Fever & Viral Symptom Guidance",
          body: "Fever is commonly caused by viral or bacterial infections. Track your temperature every 4–6 hours and watch hydration.",
          steps: [
            "Hydrate well with water, oral rehydration solution (ORS), or clear broths.",
            "Rest in a cool, ventilated room and wear light cotton clothing.",
            "Consult a physician if fever exceeds 102°F (38.9°C), lasts >48 hours, or includes rash/severe headache."
          ],
          warning: "Seek urgent care immediately if fever comes with stiff neck, confusion, persistent vomiting, or breathing trouble.",
          actions: [
            { label: "Book General Physician", href: "Patient.html#appointments" },
            { label: "Check Emergency Signs", href: "emergency.html" }
          ]
        },
        ta: {
          badge: "ஆலோசனை · கண்காணிக்கவும்",
          title: "காய்ச்சல் & உடல் வலிக்கான வழிகாட்டுதல்",
          body: "காய்ச்சல் பொதுவாக வைரஸ் அல்லது பாக்டீரியா தொற்றால் ஏற்படலாம். 4–6 மணி நேரத்திற்கு ஒருமுறை வெப்பநிலையைப் பதிவு செய்யவும்.",
          steps: [
            "தண்ணீர், ORS கரைசல் மற்றும் சூடான கஞ்சி/சூப் அடிக்கடி குடிக்கவும்.",
            "போதுமான ஓய்வு எடுக்கவும்; காற்றோட்டமான அறையில் இருக்கவும்.",
            "102°F-க்கு மேல் காய்ச்சல் இருந்தாலோ 2 நாட்களுக்கு மேல் நீடித்தாலோ மருத்துவரை அணுகவும்."
          ],
          warning: "கழுத்து விறைப்பு, மயக்கம், தொடர்ந்து வாந்தி அல்லது மூச்சுத் திணறல் இருந்தால் உடனே அவசர உதவி பெறவும்.",
          actions: [{ label: "மருத்துவரை முன்பதிவு செய்", href: "Patient.html#appointments" }]
        },
        hi: {
          badge: "ट्रायज · निगरानी आवश्यक",
          title: "बुखार और बदन दर्द के लिए मार्गदर्शन",
          body: "बुखार अक्सर वायरल या बैक्टीरियल संक्रमण के कारण होता है। हर 4–6 घंटे में तापमान जांचें और पानी की कमी न होने दें।",
          steps: [
            "खूब पानी, ORS घोल, नारियल पानी या हल्का तरल आहार लें।",
            "पर्याप्त आराम करें और हवादार कमरे में हल्के कपड़े पहनें।",
            "यदि बुखार 102°F (38.9°C) से अधिक है या 48 घंटे से ज्यादा रहे तो डॉक्टर को दिखाएं।"
          ],
          warning: "गर्दन में अकड़न, भ्रम, लगातार उल्टी या सांस लेने में तकलीफ हो तो तुरंत आपातकालीन देखभाल लें।",
          actions: [{ label: "डॉक्टर अपॉइंटमेंट बुक करें", href: "Patient.html#appointments" }]
        }
      }
    },
    {
      id: "headache",
      urgency: "self-care",
      keywords: ["headache", "migraine", "dizzy", "dizziness", "vertigo", "lightheaded", "தலைவலி", "மயக்கம்", "ஒற்றைத் தலைவலி", "सिरदर्द", "माइग्रेन", "चक्कर"],
      reply: {
        en: {
          badge: "Triage · Self-Care / Consult",
          title: "Headache & Dizziness Assessment",
          body: "Mild headaches and lightheadedness often relate to dehydration, eye strain, tension, or migraine. Sudden 'thunderclap' headaches need urgent evaluation.",
          steps: [
            "Drink 1–2 glasses of water and rest in a quiet, dimly lit room.",
            "Sit or lie down slowly if dizzy to prevent falls; check blood pressure if available.",
            "Avoid bright screens and skip caffeine overload until symptoms settle."
          ],
          warning: "Call 108 if headache is sudden & severe, or accompanied by vision loss, slurred speech, weakness on one side, or high fever.",
          actions: [{ label: "Schedule Neuro / GP Visit", href: "Patient.html#appointments" }]
        },
        ta: {
          badge: "ஆலோசனை · சுய பராமரிப்பு",
          title: "தலைவலி & மயக்கம் வழிகாட்டுதல்",
          body: "நீர்ச்சத்து குறைவு, மன அழுத்தம், கண் சோர்வு அல்லது மைக்ரேன் காரணமாக தலைவலி/மயக்கம் ஏற்படலாம்.",
          steps: [
            "1–2 டம்ளர் தண்ணீர் குடித்து அமைதியான, குறைந்த வெளிச்சம் உள்ள அறையில் ஓய்வெடுக்கவும்.",
            "மயக்கம் இருந்தால் மெதுவாக உட்காரவும்; இரத்த அழுத்தம் (BP) சரிபார்க்கவும்.",
            "மொபைல்/கணினி திரையைத் தவிர்த்து ஓய்வெடுக்கவும்."
          ],
          warning: "திடீர் கடுமையான தலைவலி, பார்வை மங்கல், பேச்சு குழறல் அல்லது ஒரு பக்க பலவீனம் இருந்தால் உடனே 108 அழைக்கவும்.",
          actions: [{ label: "மருத்துவர் ஆலோசனை", href: "Patient.html#appointments" }]
        },
        hi: {
          badge: "ट्रायज · स्व-देखभाल / परामर्श",
          title: "सिरदर्द और चक्कर का आकलन",
          body: "हल्का सिरदर्द या चक्कर अक्सर पानी की कमी, तनाव, आंखों की थकान या माइग्रेन से होता है।",
          steps: [
            "1–2 गिलास पानी पिएँ और शांत, कम रोशनी वाले कमरे में आराम करें।",
            "चक्कर आने पर तुरंत बैठ या लेट जाएँ और संभव हो तो ब्लड प्रेशर जांचें।",
            "स्क्रीन से दूरी रखें और पूरी नींद लें।"
          ],
          warning: "यदि सिरदर्द अचानक बहुत तेज हो या धुंधला दिखना, बोलने में दिक्कत या कमजोरी हो, तो तुरंत 108 पर कॉल करें।",
          actions: [{ label: "डॉक्टर अपॉइंटमेंट बुक करें", href: "Patient.html#appointments" }]
        }
      }
    },
    {
      id: "respiratory",
      urgency: "consult",
      keywords: ["cough", "cold", "sore throat", "throat", "sneezing", "runny nose", "sinus", "phlegm", "asthma", "wheezing", "இருமல்", "சளி", "தொண்டை", "खांसी", "जुकाम", "गले में खराश", "गला"],
      reply: {
        en: {
          badge: "Triage · Respiratory Care",
          title: "Cough, Sore Throat & Congestion Guidance",
          body: "Most upper respiratory symptoms improve within 5–7 days with supportive care. Watch closely for wheezing or persistent high fever.",
          steps: [
            "Gargle with warm salt water 2–3 times daily and sip warm fluids (ginger/honey tea for adults).",
            "Use steam inhalation or a humidifier to ease nasal and chest congestion.",
            "Book a doctor review if cough persists beyond 10 days, produces blood, or causes wheezing."
          ],
          warning: "Seek urgent care if breathing becomes fast/labored, lips turn bluish, or chest pain develops.",
          actions: [{ label: "Book ENT / Physician", href: "Patient.html#appointments" }]
        },
        ta: {
          badge: "ஆலோசனை · சுவாசப் பராமரிப்பு",
          title: "இருமல், சளி & தொண்டை வலி வழிகாட்டுதல்",
          body: "சாதாரண சளி மற்றும் தொண்டை வலி 5–7 நாட்களில் குறையும். மூச்சுத் திணறல் உள்ளதா எனக் கவனிக்கவும்.",
          steps: [
            "வெதுவெதுப்பான உப்பு நீரில் வாய் கொப்பளிக்கவும்; சூடான நீர்/கஷாயம் குடிக்கவும்.",
            "நீராவி பிடிப்பது மூக்கடைப்பு மற்றும் நெஞ்சு சளியை குறைக்கும்.",
            "10 நாட்களுக்கு மேல் இருமல் தொடர்ந்தால் மருத்துவரைச் சந்திக்கவும்."
          ],
          warning: "மூச்சு விடுவதில் சிரமம், இளைப்பு அல்லது நெஞ்சு வலி ஏற்பட்டால் உடனே மருத்துவ உதவி பெறவும்.",
          actions: [{ label: "மருத்துவர் நேரம் முன்பதிவு", href: "Patient.html#appointments" }]
        },
        hi: {
          badge: "ट्रायज · श्वसन देखभाल",
          title: "खांसी, जुकाम और गले की खराश के लिए सलाह",
          body: "सामान्य जुकाम और गले का संक्रमण 5–7 दिनों में ठीक हो जाता है। सांस की स्थिति पर ध्यान रखें।",
          steps: [
            "गुनगुने नमक के पानी से गरारे करें और गुनगुना पानी या हर्बल काढ़ा लें।",
            "नाक और सीने की जकड़न के लिए भाप (स्टीम) लें।",
            "यदि खांसी 10 दिन से अधिक रहे या बलगम में खून आए तो डॉक्टर को दिखाएं।"
          ],
          warning: "सांस लेने में कठिनाई, सीटी जैसी आवाज (व्हीज़िंग) या सीने में दर्द होने पर तुरंत डॉक्टर से मिलें।",
          actions: [{ label: "डॉक्टर अपॉइंटमेंट बुक करें", href: "Patient.html#appointments" }]
        }
      }
    },
    {
      id: "stomach",
      urgency: "consult",
      keywords: ["stomach", "abdomen", "belly", "gastric", "acidity", "vomit", "nausea", "diarrhea", "loose motion", "indigestion", "வயிற்று வலி", "வாந்தி", "வயிற்றுப்போக்கு", "पेट दर्द", "उल्टी", "दस्त", "गैस", "एसिडिटी"],
      reply: {
        en: {
          badge: "Triage · Digestive Health",
          title: "Abdominal & Digestive Symptom Care",
          body: "Stomach pain, acidity, or loose stools are frequently linked to gastritis, food intolerance, or viral gastroenteritis.",
          steps: [
            "Take small, frequent sips of ORS or electrolyte water to avoid dehydration.",
            "Eat bland foods (rice, toast, banana, curd) and avoid spicy, oily, or dairy-heavy meals.",
            "Seek care if pain localizes sharply to the lower-right abdomen or vomiting prevents keeping fluids down."
          ],
          warning: "Urgent evaluation is needed for severe rigid abdominal pain, black/bloody stools, or signs of dehydration.",
          actions: [{ label: "Book Gastroenterology / GP", href: "Patient.html#appointments" }]
        },
        ta: {
          badge: "ஆலோசனை · செரிமான நலம்",
          title: "வயிற்று வலி & செரிமானப் பிரச்சனை",
          body: "வயிற்று வலி, அசிடிட்டி அல்லது வயிற்றுப்போக்கு ஆகியவை உணவு ஒவ்வாமை அல்லது தொற்றால் ஏற்படலாம்.",
          steps: [
            "நீரிழப்பைத் தடுக்க சிறிது சிறிதாக ORS கரைசல் அல்லது மோர் குடிக்கவும்.",
            "எளிய உணவுகளை (கஞ்சி, வாழைப்பழம், தயிர் சாதம்) சாப்பிடவும்; காரம், எண்ணெய் தவிர்க்கவும்.",
            "தொடர்ந்து வாந்தி அல்லது கடுமையான வலி இருந்தால் மருத்துவரை அணுகவும்."
          ],
          warning: "வயிற்றுப் பகுதியில் கடுமையான வலி, மலத்தில் ரத்தம் அல்லது அதிக மயக்கம் இருந்தால் உடனே மருத்துவமனை செல்லவும்.",
          actions: [{ label: "மருத்துவர் நேரம் முன்பதிவு", href: "Patient.html#appointments" }]
        },
        hi: {
          badge: "ट्रायज · पाचन स्वास्थ्य",
          title: "पेट दर्द, उल्टी व दस्त के लिए मार्गदर्शन",
          body: "पेट दर्द, गैस या दस्त अक्सर एसिडिटी, फूड पॉइजनिंग या पेट के संक्रमण के कारण होते हैं।",
          steps: [
            "डिहाइड्रेशन से बचने के लिए थोड़ा-थोड़ा करके ORS घोल या पानी पिएँ।",
            "हल्का व सादा भोजन (खिचड़ी, केला, दही, टोस्ट) लें; मसालेदार व तला हुआ खाना न खाएं।",
            "यदि लगातार उल्टी हो या 24 घंटे से अधिक दस्त रहें तो डॉक्टर से सलाह लें।"
          ],
          warning: "पेट में असहनीय दर्द, मल में खून या गंभीर कमजोरी होने पर तुरंत चिकित्सा सहायता लें।",
          actions: [{ label: "डॉक्टर अपॉइंटमेंट बुक करें", href: "Patient.html#appointments" }]
        }
      }
    },
    {
      id: "chronic_bp_diabetes",
      urgency: "consult",
      keywords: ["blood pressure", "bp", "hypertension", "diabetes", "sugar", "glucose", "insulin", "heart rate", "pulse", "இரத்த அழுத்தம்", "சர்க்கரை", "ब्लड प्रेशर", "शुगर", "मधुमेह"],
      reply: {
        en: {
          badge: "Triage · Chronic Care",
          title: "Blood Pressure & Blood Sugar Management",
          body: "Consistent tracking and medication adherence help prevent complications. Compare readings with your target range.",
          steps: [
            "Check BP after resting seated for 5 minutes with feet flat on the floor.",
            "If blood sugar < 70 mg/dL (hypoglycemia), take 15g fast-acting carbs (glucose tablets or juice) and recheck in 15 min.",
            "Log your readings in the Patient Portal before your doctor visit."
          ],
          warning: "BP ≥ 180/120 with headache/chest pain, or severe confusion from low sugar requires emergency care.",
          actions: [
            { label: "View Medical Records", href: "Patient.html#records" },
            { label: "Medicine Reminders", href: "Patient.html#reminders" }
          ]
        },
        ta: {
          badge: "ஆலோசனை · நாள்பட்ட பராமரிப்பு",
          title: "இரத்த அழுத்தம் & சர்க்கரை அளவு வழிகாட்டுதல்",
          body: "தொடர் கண்காணிப்பு மற்றும் சரியான நேரத்தில் மருந்து எடுப்பது மிக முக்கியம்.",
          steps: [
            "BP பரிசோதனைக்கு முன் 5 நிமிடம் அமைதியாக அமர்ந்து ஓய்வெடுக்கவும்.",
            "சர்க்கரை அளவு 70 mg/dL-க்கு கீழ் குறைந்தால் உடனே குளுக்கோஸ்/பழச்சாறு எடுத்து 15 நிமிடத்தில் மீண்டும் சோதிக்கவும்.",
            "மருந்து நேரத்தை நோயாளி பகுதியில் பதிவு செய்யவும்."
          ],
          warning: "BP 180/120-க்கு மேல் நெஞ்சு வலியுடன் இருந்தால் உடனே அவசர உதவி பெறவும்.",
          actions: [{ label: "மருந்து நினைவூட்டல்", href: "Patient.html#reminders" }]
        },
        hi: {
          badge: "ट्रायज · क्रॉनिक केयर",
          title: "ब्लड प्रेशर व शुगर प्रबंधन मार्गदर्शन",
          body: "नियमित जांच और समय पर दवा लेना जटिलताओं को रोकने के लिए आवश्यक है।",
          steps: [
            "BP जांचने से पहले 5 मिनट शांत बैठें।",
            "यदि शुगर 70 mg/dL से कम हो, तो तुरंत 15g ग्लूकोज या मीठा जूस लें और 15 मिनट बाद फिर जांचें।",
            "अपनी दवा का समय मरीज़ पोर्टल में ट्रैक करें।"
          ],
          warning: "BP ≥ 180/120 के साथ सीने में दर्द या बेहोशी होने पर तुरंत 108 पर कॉल करें।",
          actions: [{ label: "दवा रिमाइंडर देखें", href: "Patient.html#reminders" }]
        }
      }
    },
    {
      id: "skin_pain",
      urgency: "self-care",
      keywords: ["rash", "itching", "skin", "allergy", "back pain", "joint", "knee", "muscle", "sprain", "pain", "தோல்", "அரிப்பு", "மூட்டு வலி", "முதுகு வலி", "வலி", "खुजली", "दाने", "कमर दर्द", "जोड़ों का दर्द", "दर्द"],
      reply: {
        en: {
          badge: "Triage · Musculoskeletal / Skin",
          title: "Pain or Skin Irritation Guidance",
          body: "Localized muscle/joint aches or mild skin rashes often respond well to conservative care unless accompanied by swelling or spreading hives.",
          steps: [
            "For sprains/joint strain: rest, apply a wrapped cold pack for 15 minutes, and avoid heavy lifting.",
            "For mild itching/rash: keep the area clean, dry, and avoid scented soaps or scratching.",
            "Consult a doctor if pain limits mobility or a rash spreads rapidly with fever."
          ],
          warning: "Swelling of lips/tongue or trouble breathing with a rash indicates anaphylaxis — call 108 immediately.",
          actions: [{ label: "Book Specialist Visit", href: "Patient.html#appointments" }]
        },
        ta: {
          badge: "ஆலோசனை · வலி / தோல் பராமரிப்பு",
          title: "உடல் வலி & தோல் அரிப்பு வழிகாட்டுதல்",
          body: "சாதாரண தசை/மூட்டு வலி அல்லது தோல் அரிப்புக்கு ஆரம்ப பராமரிப்பு உதவும்.",
          steps: [
            "சுளுக்கு அல்லது மூட்டு வலிக்கு 15 நிமிடம் ஐஸ் ஒத்தடம் கொடுத்து ஓய்வெடுக்கவும்.",
            "தோல் அரிப்புக்கு சுத்தமாகவும் உலர்ந்ததாகவும் வைத்திருக்கவும்; வாசனை சோப்புகளைத் தவிர்க்கவும்.",
            "வலி அதிகமானால் மருத்துவரை அணுகவும்."
          ],
          warning: "உதடு/நாக்கு வீக்கம் அல்லது மூச்சுத் திணறலுடன் தடிப்பு இருந்தால் உடனே 108 அழைக்கவும்.",
          actions: [{ label: "மருத்துவர் முன்பதிவு", href: "Patient.html#appointments" }]
        },
        hi: {
          badge: "ट्रायज · दर्द / त्वचा देखभाल",
          title: "जोड़ों के दर्द या त्वचा की एलर्जी के लिए सलाह",
          body: "हल्की मोच, कमर दर्द या त्वचा पर चकत्ते आमतौर पर आराम और प्राथमिक देखभाल से ठीक होते हैं।",
          steps: [
            "मोच या सूजन में प्रभावित हिस्से को आराम दें और 15 मिनट ठंडी सिकाई करें।",
            "त्वचा की खुजली में जगह को साफ व सूखा रखें और तेज खुशबू वाले साबुन से बचें।",
            "यदि सूजन बढ़े या बुखार साथ हो तो डॉक्टर से परामर्श लें।"
          ],
          warning: "चकत्तों के साथ होंठ/जीभ सूजने या सांस फूलने पर तुरंत 108 पर कॉल करें।",
          actions: [{ label: "डॉक्टर अपॉइंटमेंट बुक करें", href: "Patient.html#appointments" }]
        }
      }
    },
    {
      id: "medicine_wellness",
      urgency: "self-care",
      keywords: ["medicine", "medication", "tablet", "dose", "prescription", "sleep", "insomnia", "stress", "anxiety", "diet", "water", "மருந்து", "தூக்கம்", "மன அழுத்தம்", "दवा", "गोली", "नींद", "तनाव"],
      reply: {
        en: {
          badge: "Guidance · Medication & Wellness",
          title: "Medication Safety & Daily Wellness",
          body: "Always verify dosage instructions on your prescription and never stop prescribed chronic medications without consulting your physician.",
          steps: [
            "Set daily medication reminders in the Patient Portal to prevent missed doses.",
            "Keep an updated list of all medications and allergies for doctor visits.",
            "For sleep or stress support, maintain regular sleep hours and reduce caffeine after 2 PM."
          ],
          actions: [
            { label: "Open Medicine Reminders", href: "Patient.html#reminders" },
            { label: "View Prescriptions", href: "Patient.html#records" }
          ]
        },
        ta: {
          badge: "வழிகாட்டுதல் · மருந்து & ஆரோக்கியம்",
          title: "மருந்து பாதுகாப்பு & தினசரி நலம்",
          body: "மருத்துவர் பரிந்துரைத்த அளவுப்படி மருந்துகளை தவறாமல் எடுக்கவும்.",
          steps: [
            "மருந்து நேரத்தைத் தவறவிடாமல் இருக்க நோயாளி பகுதியில் நினைவூட்டலைப் பயன்படுத்தவும்.",
            "உங்கள் மருந்துப் பட்டியல் மற்றும் ஒவ்வாமை விவரங்களை தயாராக வைத்திருக்கவும்.",
            "நல்ல தூக்கத்திற்கு தினமும் ஒரே நேரத்தில் தூங்கும் பழக்கத்தை கடைப்பிடிக்கவும்."
          ],
          actions: [{ label: "மருந்து நினைவூட்டல்", href: "Patient.html#reminders" }]
        },
        hi: {
          badge: "मार्गदर्शन · दवा और स्वास्थ्य",
          title: "दवा सुरक्षा और दैनिक स्वास्थ्य सुझाव",
          body: "हमेशा प्रिस्क्रिप्शन के अनुसार ही दवा लें और डॉक्टर की सलाह के बिना नियमित दवा बंद न करें।",
          steps: [
            "खुराक न भूलने के लिए मरीज़ पोर्टल में दवा रिमाइंडर सेट करें।",
            "डॉक्टर से मिलते समय अपनी सभी दवाओं और एलर्जी की सूची साथ रखें।",
            "बेहतर नींद व तनाव कम करने के लिए नियमित दिनचर्या अपनाएँ।"
          ],
          actions: [{ label: "दवा रिमाइंडर खोलें", href: "Patient.html#reminders" }]
        }
      }
    }
  ];

  function buildFallbackResponse(raw, lang, history) {
    const t = I18N[lang];
    const n = norm(raw);

    // Check if user is following up with duration or severity (e.g., "since 3 days", "102", "for a child")
    const hasDurationOrSeverity = /\b(\d+\s*(day|days|hr|hours|week|நாள்|दिन|घंटे)|10[0-5]|child|kid|baby|elderly|pregnant)\b/i.test(raw);
    const lastUserSymptom = [...(history || [])].reverse().find((m) => m.role === "user" && !/\b(\d+\s*(day|days)|child|10[0-5])\b/i.test(m.text));

    if (hasDurationOrSeverity && lastUserSymptom) {
      if (lang === "ta") {
        return {
          urgency: "consult",
          badge: "தொடர் மருத்துவ மதிப்பீடு",
          title: "கூடுதல் தகவலுடன் ஆலோசனை",
          body: `"${lastUserSymptom.text}" உடன் "${raw}" என்ற தகவலைக் கணக்கில் கொண்டு, மருத்துவரை நேரடியாகவோ தொலைபேசி மூலமோ கலந்தாலோசிப்பது பாதுகாப்பானது.`,
          steps: [
            "அறிகுறி 48 மணி நேரத்திற்கு மேல் இருந்தாலோ குழந்தை/முதியவர் பாதிப்படைந்தாலோ மருத்துவர் பரிசோதனை அவசியம்.",
            "உங்கள் வெப்பநிலை மற்றும் அறிகுறிகளின் நேரத்தை நோயாளி பகுதியில் பதிவு செய்யவும்."
          ],
          actions: [{ label: "மருத்துவர் நேரம் முன்பதிவு", href: "Patient.html#appointments" }]
        };
      }
      if (lang === "hi") {
        return {
          urgency: "consult",
          badge: "फॉलो-अप क्लिनिकल मूल्यांकन",
          title: "अतिरिक्त विवरण के आधार पर सलाह",
          body: `"${lastUserSymptom.text}" के साथ "${raw}" को देखते हुए, डॉक्टर से परामर्श लेना सबसे सुरक्षित कदम है।`,
          steps: [
            "यदि लक्षण 48 घंटे से अधिक रहें, या बुखार 102°F+ हो, या मामला बच्चे/बुजुर्ग का हो तो तुरंत डॉक्टर को दिखाएं।",
            "मरीज़ पोर्टल में अपॉइंटमेंट बुक करें और लक्षण नोट कर लें।"
          ],
          actions: [{ label: "डॉक्टर अपॉइंटमेंट बुक करें", href: "Patient.html#appointments" }]
        };
      }
      return {
        urgency: "consult",
        badge: "Follow-Up Assessment",
        title: "Updated Clinical Guidance",
        body: `Noting "${raw}" alongside your earlier symptom ("${lastUserSymptom.text}"): prolonged symptoms, high temperatures (≥102°F), or vulnerable age groups warrant timely clinical review.`,
        steps: [
          "Book a same-day physician or tele-consult through the Patient Portal.",
          "Continue hydration and monitor for any red-flag changes (breathing difficulty, confusion, severe pain)."
        ],
        actions: [
          { label: "Book Same-Day Consult", href: "Patient.html#appointments" },
          { label: "Emergency Checklist", href: "emergency.html" }
        ]
      };
    }

    // Match clinical rules
    for (const rule of CLINICAL_RULES) {
      if (rule.keywords.some((kw) => n.includes(norm(kw)))) {
        const localized = rule.reply[lang] || rule.reply.en;
        return {
          urgency: rule.urgency,
          navigateTo: rule.navigateTo || null,
          ...localized
        };
      }
    }

    // General smart guidance fallback
    if (lang === "ta") {
      return {
        urgency: "consult",
        badge: "MEDORA AI வழிகாட்டி",
        title: "உங்கள் கேள்விக்கான மருத்துவ உதவி",
        body: `"${raw}" பற்றி மேலும் தெளிவாக உதவ, உங்கள் முக்கிய அறிகுறி (எ.கா. காய்ச்சல், தலைவலி, இருமல், வயிற்று வலி), எத்தனை நாட்களாக உள்ளது என்பதைப் பகிரவும்.`,
        steps: [
          "அறிகுறியையும் அதன் கால அளவையும் தட்டச்சு செய்யவும் அல்லது பேசவும்.",
          "மருத்துவர் ஆலோசனைக்கு நோயாளி பகுதியைத் திறக்கலாம்."
        ],
        actions: [
          { label: "நோயாளி பகுதி", href: "Patient.html" },
          { label: "அவசர உதவி", href: "emergency.html", danger: true }
        ]
      };
    }
    if (lang === "hi") {
      return {
        urgency: "consult",
        badge: "MEDORA AI सहायक",
        title: "आपके प्रश्न पर स्वास्थ्य मार्गदर्शन",
        body: `"${raw}" पर सटीक सहायता के लिए कृपया अपना मुख्य लक्षण (जैसे बुखार, सिरदर्द, खांसी, पेट दर्द) और कितने दिनों से है, यह बताएं।`,
        steps: [
          "अपने लक्षण और अवधि विस्तार से लिखें या बोलें।",
          "डॉक्टर से परामर्श के लिए मरीज़ पोर्टल खोलें।"
        ],
        actions: [
          { label: "मरीज़ पोर्टल", href: "Patient.html" },
          { label: "आपातकाल सहायता", href: "emergency.html", danger: true }
        ]
      };
    }
    return {
      urgency: "consult",
      badge: "MEDORA AI Assistant",
      title: "Tell Me a Bit More About How You Feel",
      body: `I received "${raw}". To give you structured triage guidance, describe your main symptom (e.g., fever, headache, cough, stomach pain, rash) and how long it has lasted.`,
      steps: [
        "Mention duration & severity (e.g., 'fever 101F for 2 days')",
        "Or ask me to open Patient Portal, Doctor Portal, or Emergency Help"
      ],
      actions: [
        { label: "Patient Symptom Checker", href: "Patient.html" },
        { label: "Emergency SOS", href: "emergency.html", danger: true }
      ]
    };
  }

  /* ===== Optional Live Generative AI (Gemini / OpenAI BYOK) ===== */
  async function queryExternalLLM(prompt, lang, history, cfg) {
    const langName = lang === "ta" ? "Tamil" : lang === "hi" ? "Hindi" : "English";
    const systemPrompt =
      `You are MEDORA, a professional, empathetic clinical AI health assistant. Respond strictly in ${langName}. ` +
      `Provide structured, safe triage guidance (not a definitive diagnosis). ` +
      `Return ONLY valid JSON with keys: ` +
      `"urgency" ("self-care" | "consult" | "urgent" | "emergency"), ` +
      `"badge" (short 2-4 word label), ` +
      `"title" (short heading), ` +
      `"body" (2-3 concise sentences), ` +
      `"steps" (array of 2-3 actionable bullet strings), ` +
      `"warning" (optional string for red flags, or empty string).`;

    if (cfg.provider === "gemini") {
      const model = cfg.model || "gemini-2.5-flash";
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(cfg.apiKey)}`;
      const histText = (history || []).slice(-4).map((m) => `${m.role}: ${m.text}`).join("\n");
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: `${systemPrompt}\n\nRecent context:\n${histText}\n\nUser: ${prompt}` }] }],
          generationConfig: { responseMimeType: "application/json", temperature: 0.3 }
        })
      });
      if (!res.ok) throw new Error("Gemini API error");
      const data = await res.json();
      const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
      return JSON.parse(rawText);
    }

    if (cfg.provider === "openai") {
      const model = cfg.model || "gpt-4o-mini";
      const messages = [
        { role: "system", content: systemPrompt },
        ...(history || []).slice(-4).map((m) => ({ role: m.role === "ai" ? "assistant" : "user", content: m.text })),
        { role: "user", content: prompt }
      ];
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${cfg.apiKey}`
        },
        body: JSON.stringify({
          model,
          messages,
          temperature: 0.3,
          response_format: { type: "json_object" }
        })
      });
      if (!res.ok) throw new Error("OpenAI API error");
      const data = await res.json();
      const rawText = data?.choices?.[0]?.message?.content || "";
      return JSON.parse(rawText);
    }

    return null;
  }

  async function analyzeQuery(raw, lang, history) {
    const n = norm(raw);

    // Check explicit language switch words first
    for (const code of Object.keys(LANG_WORDS)) {
      if (LANG_WORDS[code].some((w) => n === norm(w) || n.includes(`switch to ${w}`))) {
        return { switchLanguage: code };
      }
    }

    // Immediate emergency/navigation rules always run deterministically
    const fast = buildFallbackResponse(raw, lang, history);
    if (fast.urgency === "emergency" || fast.navigateTo) {
      return fast;
    }

    const cfg = getAiConfig();
    if (cfg && cfg.provider !== "builtin" && cfg.apiKey) {
      try {
        const llm = await queryExternalLLM(raw, lang, history, cfg);
        if (llm && llm.title && llm.body) {
          return {
            urgency: ["self-care", "consult", "urgent", "emergency"].includes(llm.urgency) ? llm.urgency : "consult",
            badge: llm.badge || "MEDORA Live AI",
            title: llm.title,
            body: llm.body,
            steps: Array.isArray(llm.steps) ? llm.steps : [],
            warning: llm.warning || "",
            actions: [{ label: I18N[lang].navPatient, href: "Patient.html" }]
          };
        }
      } catch (err) {
        // Gracefully fall back to built-in clinical engine
      }
    }

    return fast;
  }

  /* ===== Speech Synthesis & Recognition Helpers ===== */
  function pickVoice(langCode) {
    const voices = window.speechSynthesis ? speechSynthesis.getVoices() : [];
    const target = I18N[langCode].voiceLang.toLowerCase();
    return (
      voices.find((v) => v.lang.replace("_", "-").toLowerCase() === target) ||
      voices.find((v) => v.lang.toLowerCase().startsWith(target.slice(0, 2)))
    );
  }

  function speakText(text, langCode, callbacks = {}) {
    if (!("speechSynthesis" in window) || !text) {
      if (callbacks.onEnd) callbacks.onEnd();
      return;
    }
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = I18N[langCode].voiceLang;
    const v = pickVoice(langCode);
    if (v) u.voice = v;
    else if (langCode !== "en" && callbacks.onNoVoice) callbacks.onNoVoice();
    u.rate = 0.99;
    u.pitch = 1.02;
    u.onstart = () => callbacks.onStart && callbacks.onStart();
    u.onend = u.onerror = () => callbacks.onEnd && callbacks.onEnd();
    speechSynthesis.speak(u);
  }

  /* ===== Reusable AI Console Controller ===== */
  function createAssistantController(opts) {
    const {
      rootEl,
      feedEl,
      inputEl,
      formEl,
      micBtn,
      speakBtn,
      muteBtn,
      clearBtn,
      settingsBtn,
      orbEl,
      statusEl,
      statePillEl,
      chipsEl,
      onLanguageSwitch
    } = opts;

    let currentLang = getLang();
    let autoVoice = true;
    let isListening = false;
    let recognition = null;
    let lastAiSpeech = "";
    const history = [];

    const T = () => I18N[currentLang];

    function setVisualState(mode) {
      if (!rootEl || !statePillEl) return;
      rootEl.classList.remove("talking", "listening");
      if (mode === "talking") {
        rootEl.classList.add("talking");
        statePillEl.textContent = T().speakingState;
      } else if (mode === "listening") {
        rootEl.classList.add("listening");
        statePillEl.textContent = T().listeningState;
      } else if (mode === "thinking") {
        statePillEl.textContent = T().thinkingState;
      } else {
        statePillEl.textContent = T().ready;
      }
    }

    function setStatus(msg) {
      if (statusEl) statusEl.textContent = msg || T().orbIdle;
    }

    function appendUserBubble(text) {
      const row = document.createElement("div");
      row.className = "msg-row user";
      const bubble = document.createElement("div");
      bubble.className = "msg-bubble";
      bubble.textContent = text;
      row.appendChild(bubble);
      feedEl.appendChild(row);
      feedEl.scrollTop = feedEl.scrollHeight;
    }

    function appendThinkingBubble() {
      const row = document.createElement("div");
      row.className = "msg-row ai";
      row.innerHTML = `<div class="msg-bubble"><div class="typing-dots"><span></span><span></span><span></span></div></div>`;
      feedEl.appendChild(row);
      feedEl.scrollTop = feedEl.scrollHeight;
      return row;
    }

    function appendAiCard(res) {
      const row = document.createElement("div");
      row.className = "msg-row ai";

      const bubble = document.createElement("div");
      bubble.className = "msg-bubble";

      if (res.badge) {
        const badge = document.createElement("span");
        badge.className = `triage-badge ${res.urgency || "consult"}`;
        badge.textContent = res.badge;
        bubble.appendChild(badge);
      }

      if (res.title) {
        const title = document.createElement("div");
        title.className = "msg-title";
        title.textContent = res.title;
        bubble.appendChild(title);
      }

      if (res.body) {
        const p = document.createElement("p");
        p.textContent = res.body;
        bubble.appendChild(p);
      }

      if (Array.isArray(res.steps) && res.steps.length) {
        const ul = document.createElement("ul");
        ul.className = "msg-list";
        res.steps.forEach((s) => {
          const li = document.createElement("li");
          li.textContent = s;
          ul.appendChild(li);
        });
        bubble.appendChild(ul);
      }

      if (res.warning) {
        const warn = document.createElement("div");
        warn.className = "msg-warning";
        warn.textContent = res.warning;
        bubble.appendChild(warn);
      }

      if (Array.isArray(res.actions) && res.actions.length) {
        const actWrap = document.createElement("div");
        actWrap.className = "msg-actions";
        res.actions.forEach((a) => {
          const link = document.createElement("a");
          link.className = `msg-action-btn${a.danger ? " danger" : ""}`;
          link.href = a.href || "#";
          link.textContent = a.label;
          actWrap.appendChild(link);
        });
        bubble.appendChild(actWrap);
      }

      row.appendChild(bubble);
      feedEl.appendChild(row);
      feedEl.scrollTop = feedEl.scrollHeight;

      lastAiSpeech = [res.title, res.body].filter(Boolean).join(". ");
    }

    function renderChips() {
      if (!chipsEl) return;
      chipsEl.innerHTML = "";
      T().chips.forEach((c) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "chip";
        btn.textContent = c.label;
        btn.addEventListener("click", () => handlePrompt(c.cmd, true));
        chipsEl.appendChild(btn);
      });
    }

    function resetChat(speakGreeting = false) {
      history.length = 0;
      feedEl.innerHTML = "";
      appendAiCard(T().welcome);
      setVisualState("ready");
      setStatus(T().orbIdle);
      if (speakGreeting && autoVoice) {
        speakText(lastAiSpeech, currentLang, {
          onStart: () => setVisualState("talking"),
          onEnd: () => setVisualState(isListening ? "listening" : "ready"),
          onNoVoice: () => setStatus(T().noVoice)
        });
      }
    }

    async function handlePrompt(text, shouldSpeak = true) {
      const clean = (text || "").trim();
      if (!clean) return;

      appendUserBubble(clean);
      history.push({ role: "user", text: clean });
      setStatus(`${T().heard} "${clean}"`);
      setVisualState("thinking");

      const thinkingRow = appendThinkingBubble();
      const result = await analyzeQuery(clean, currentLang, history);
      thinkingRow.remove();

      if (result.switchLanguage) {
        if (onLanguageSwitch) onLanguageSwitch(result.switchLanguage, true);
        else setLanguage(result.switchLanguage, true);
        return;
      }

      appendAiCard(result);
      history.push({ role: "ai", text: `${result.title}. ${result.body}` });

      const finishNav = () => {
        if (result.navigateTo) {
          setTimeout(() => {
            window.location.href = result.navigateTo;
          }, 900);
        }
      };

      if (shouldSpeak && autoVoice) {
        speakText(lastAiSpeech, currentLang, {
          onStart: () => setVisualState("talking"),
          onEnd: () => {
            setVisualState(isListening ? "listening" : "ready");
            finishNav();
          },
          onNoVoice: () => setStatus(T().noVoice)
        });
      } else {
        setVisualState("ready");
        finishNav();
      }
    }

    function toggleMic() {
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SR) {
        setStatus(T().noMic);
        return;
      }
      if (isListening && recognition) {
        try { recognition.stop(); } catch (e) {}
        return;
      }
      if ("speechSynthesis" in window) speechSynthesis.cancel();

      recognition = new SR();
      recognition.lang = T().voiceLang;
      recognition.interimResults = false;
      recognition.onstart = () => {
        isListening = true;
        if (micBtn) micBtn.classList.add("listening");
        const lbl = micBtn?.querySelector("span");
        if (lbl) lbl.textContent = T().stopSpeakBtn;
        setVisualState("listening");
        setStatus(T().listening);
      };
      recognition.onend = () => {
        isListening = false;
        if (micBtn) micBtn.classList.remove("listening");
        const lbl = micBtn?.querySelector("span");
        if (lbl) lbl.textContent = T().speakBtn;
        setVisualState("ready");
      };
      recognition.onerror = (e) => {
        isListening = false;
        if (micBtn) micBtn.classList.remove("listening");
        setVisualState("ready");
        setStatus(e.error === "not-allowed" ? T().micDenied : T().orbIdle);
      };
      recognition.onresult = (e) => {
        const transcript = e.results[0][0].transcript;
        handlePrompt(transcript, true);
      };
      recognition.start();
    }

    function setLanguage(lang, talk = false) {
      currentLang = I18N[lang] ? lang : "en";
      if (inputEl) inputEl.placeholder = T().inputPlaceholder;
      if (formEl) {
        const submitBtn = formEl.querySelector("button[type='submit']");
        if (submitBtn) submitBtn.textContent = T().send;
      }
      if (micBtn) {
        const lbl = micBtn.querySelector("span");
        if (lbl) lbl.textContent = isListening ? T().stopSpeakBtn : T().speakBtn;
      }
      if (speakBtn) {
        const lbl = speakBtn.querySelector("span");
        if (lbl) lbl.textContent = T().hearBtn;
      }
      renderChips();
      resetChat(talk);
    }

    if (formEl) {
      formEl.addEventListener("submit", (e) => {
        e.preventDefault();
        const val = inputEl.value.trim();
        if (!val) return;
        inputEl.value = "";
        handlePrompt(val, true);
      });
    }
    if (micBtn) micBtn.addEventListener("click", toggleMic);
    if (orbEl) {
      orbEl.addEventListener("click", toggleMic);
      orbEl.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          toggleMic();
        }
      });
    }
    if (speakBtn) {
      speakBtn.addEventListener("click", () => {
        const text = lastAiSpeech || T().welcome.body;
        speakText(text, currentLang, {
          onStart: () => setVisualState("talking"),
          onEnd: () => setVisualState("ready"),
          onNoVoice: () => setStatus(T().noVoice)
        });
      });
    }
    if (muteBtn) {
      muteBtn.classList.toggle("active", autoVoice);
      muteBtn.addEventListener("click", () => {
        autoVoice = !autoVoice;
        muteBtn.classList.toggle("active", autoVoice);
        if (!autoVoice && "speechSynthesis" in window) speechSynthesis.cancel();
      });
    }
    if (clearBtn) {
      clearBtn.addEventListener("click", () => resetChat(false));
    }
    if (settingsBtn) {
      settingsBtn.addEventListener("click", openAiSettingsModal);
    }

    setLanguage(currentLang, false);

    return {
      setLanguage,
      ask: (text) => handlePrompt(text, true)
    };
  }

  /* ===== Shared AI Model Settings Modal ===== */
  function ensureAiSettingsModal() {
    if (document.getElementById("medoraAiModal")) return;
    const modal = document.createElement("div");
    modal.id = "medoraAiModal";
    modal.className = "modal-backdrop";
    modal.innerHTML = `
      <div class="modal-card" role="dialog" aria-modal="true" aria-labelledby="aiModalTitle">
        <div class="modal-head">
          <h3 id="aiModalTitle">MEDORA AI Engine Settings</h3>
          <button type="button" class="icon-btn" id="closeAiModal" aria-label="Close">✕</button>
        </div>
        <p class="modal-note">
          MEDORA works offline out of the box with its built-in clinical triage engine. Optionally connect your own Gemini or OpenAI API key (stored only in your browser's localStorage) for live generative responses.
        </p>
        <div class="field">
          <label for="aiProviderSelect">AI Provider</label>
          <select id="aiProviderSelect">
            <option value="builtin">Built-in Clinical Triage Engine (Default · Offline Ready)</option>
            <option value="gemini">Google Gemini API (BYOK)</option>
            <option value="openai">OpenAI API (BYOK)</option>
          </select>
        </div>
        <div class="field">
          <label for="aiApiKeyInput">API Key (Optional)</label>
          <input type="password" id="aiApiKeyInput" placeholder="Paste API key (kept locally in browser)">
        </div>
        <div class="field">
          <label for="aiModelInput">Model Name (Optional)</label>
          <input type="text" id="aiModelInput" placeholder="e.g., gemini-2.5-flash or gpt-4o-mini">
        </div>
        <div class="modal-actions">
          <button type="button" class="pill" id="cancelAiModal">Cancel</button>
          <button type="button" class="pill primary-pill" id="saveAiModal">Save Settings</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    const close = () => modal.classList.remove("open");
    modal.querySelector("#closeAiModal").addEventListener("click", close);
    modal.querySelector("#cancelAiModal").addEventListener("click", close);
    modal.addEventListener("click", (e) => {
      if (e.target === modal) close();
    });
    modal.querySelector("#saveAiModal").addEventListener("click", () => {
      saveAiConfig({
        provider: modal.querySelector("#aiProviderSelect").value,
        apiKey: modal.querySelector("#aiApiKeyInput").value.trim(),
        model: modal.querySelector("#aiModelInput").value.trim()
      });
      close();
    });
  }

  function openAiSettingsModal() {
    ensureAiSettingsModal();
    const cfg = getAiConfig();
    const modal = document.getElementById("medoraAiModal");
    modal.querySelector("#aiProviderSelect").value = cfg.provider || "builtin";
    modal.querySelector("#aiApiKeyInput").value = cfg.apiKey || "";
    modal.querySelector("#aiModelInput").value = cfg.model || "";
    modal.classList.add("open");
  }

  /* ===== Floating AI Drawer for Sub-pages ===== */
  function mountFloatingAssistant(onLangChange) {
    if (document.getElementById("medoraFab")) return null;
    const lang = getLang();
    const t = I18N[lang];

    const fab = document.createElement("button");
    fab.id = "medoraFab";
    fab.type = "button";
    fab.className = "ai-fab";
    fab.innerHTML = `
      <svg class="btn-svg" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 3a9 9 0 0 0-9 9c0 1.9.6 3.7 1.6 5.1L3 21l4.1-1.5A9 9 0 1 0 12 3z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>
      </svg>
      <span id="fabLabel">${t.fabLabel}</span>
    `;

    const drawer = document.createElement("div");
    drawer.id = "medoraDrawer";
    drawer.className = "ai-drawer";
    drawer.innerHTML = `
      <div class="assistant-card" id="drawerCard">
        <div class="assistant-head">
          <div class="assistant-id">
            <svg class="mini-logo" viewBox="0 0 32 32" aria-hidden="true">
              <circle cx="16" cy="16" r="15" fill="#e0f2fe"/>
              <path d="M6 16h5l2.5-6 3.5 12 3-8 2 2h4" fill="none" stroke="#0284c7" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            <div>
              <strong id="drawerAiName">${t.assistantName}</strong>
              <span id="drawerAiSub">${t.assistantSub}</span>
            </div>
          </div>
          <div class="assistant-head-actions">
            <span class="state-pill" id="drawerStatePill">${t.ready}</span>
            <button type="button" class="icon-btn" id="drawerSettingsBtn" title="AI Model Settings" aria-label="AI Model Settings">⚙</button>
            <button type="button" class="icon-btn" id="drawerCloseBtn" title="Close" aria-label="Close">✕</button>
          </div>
        </div>
        <div class="orb-bar">
          <div class="ai-orb" id="drawerOrb" role="button" tabindex="0" aria-label="Speak to AI Assistant">
            <span class="orb-ring r1"></span>
            <span class="orb-ring r2"></span>
            <div class="orb-core"><div class="eq-bars"><span></span><span></span><span></span><span></span><span></span></div></div>
          </div>
          <div class="orb-meta">
            <div class="orb-meta-title" id="drawerOrbTitle">${t.orbTitle}</div>
            <p class="vstatus" id="drawerStatus">${t.orbIdle}</p>
          </div>
        </div>
        <div class="chat-feed" id="drawerFeed"></div>
        <div class="voice-controls">
          <button class="vbtn primary" id="drawerMicBtn" type="button"><span>${t.speakBtn}</span></button>
          <button class="vbtn secondary" id="drawerSpeakBtn" type="button"><span>${t.hearBtn}</span></button>
        </div>
        <form class="cmd-form" id="drawerForm">
          <input type="text" id="drawerInput" autocomplete="off" placeholder="${t.inputPlaceholder}">
          <button type="submit">${t.send}</button>
        </form>
        <div class="quick-chips" id="drawerChips"></div>
      </div>
    `;

    document.body.appendChild(drawer);
    document.body.appendChild(fab);

    fab.addEventListener("click", () => drawer.classList.toggle("open"));
    drawer.querySelector("#drawerCloseBtn").addEventListener("click", () => drawer.classList.remove("open"));

    const controller = createAssistantController({
      rootEl: drawer.querySelector("#drawerCard"),
      feedEl: drawer.querySelector("#drawerFeed"),
      inputEl: drawer.querySelector("#drawerInput"),
      formEl: drawer.querySelector("#drawerForm"),
      micBtn: drawer.querySelector("#drawerMicBtn"),
      speakBtn: drawer.querySelector("#drawerSpeakBtn"),
      settingsBtn: drawer.querySelector("#drawerSettingsBtn"),
      orbEl: drawer.querySelector("#drawerOrb"),
      statusEl: drawer.querySelector("#drawerStatus"),
      statePillEl: drawer.querySelector("#drawerStatePill"),
      chipsEl: drawer.querySelector("#drawerChips"),
      onLanguageSwitch: onLangChange
    });

    return {
      controller,
      open: () => drawer.classList.add("open"),
      setLanguage: (code, talk = false) => {
        const lt = I18N[code] || I18N.en;
        fab.querySelector("#fabLabel").textContent = lt.fabLabel;
        drawer.querySelector("#drawerAiName").textContent = lt.assistantName;
        drawer.querySelector("#drawerAiSub").textContent = lt.assistantSub;
        drawer.querySelector("#drawerOrbTitle").textContent = lt.orbTitle;
        controller.setLanguage(code, talk);
      }
    };
  }

  /* ===== Shared Header Localization ===== */
  function applySharedHeader(lang) {
    const t = I18N[lang] || I18N.en;
    saveLang(lang);
    const set = (id, val) => {
      const el = document.getElementById(id);
      if (el && val !== undefined) el.textContent = val;
    };
    set("brandSub", t.brandSub);
    set("navHome", t.navHome);
    set("navPatient", t.navPatient);
    set("navDoctor", t.navDoctor);
    set("navEmergency", t.navEmergency);
    set("emergencyLabel", t.emergency);
    document.querySelectorAll(".lang").forEach((b) =>
      b.classList.toggle("active", b.dataset.lang === lang)
    );
  }

  if ("speechSynthesis" in window) {
    speechSynthesis.onvoiceschanged = () => {};
  }

  global.MEDORA_AI = {
    I18N,
    getLang,
    saveLang,
    applySharedHeader,
    createAssistantController,
    mountFloatingAssistant,
    openAiSettingsModal,
    speakText
  };
})(window);

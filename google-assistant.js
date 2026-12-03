/* ===== MEDORA Google Assistant Integration (Multilingual Voice, Google Search/Maps & Triage) ===== */
(function (global) {
  "use strict";

  const GA_LOGO_SVG = `
    <svg class="mini-logo ga-logo" viewBox="0 0 32 32" aria-hidden="true">
      <circle cx="11" cy="12" r="5.5" fill="#4285F4"/>
      <circle cx="22" cy="10" r="2.6" fill="#EA4335"/>
      <circle cx="21" cy="18" r="3.4" fill="#FBBC05"/>
      <circle cx="27" cy="14" r="1.6" fill="#34A853"/>
    </svg>`;

  const GA_FAB_SVG = `
    <svg class="btn-svg" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="8.5" cy="9.5" r="4.5" fill="#4285F4"/>
      <circle cx="16.5" cy="7.5" r="2" fill="#EA4335"/>
      <circle cx="16" cy="14.5" r="2.6" fill="#FBBC05"/>
      <circle cx="20.5" cy="11" r="1.3" fill="#34A853"/>
    </svg>`;

  const I18N = {
    en: {
      htmlLang: "en",
      voiceLang: "en-IN",
      brandSub: "Clinical Voice & Google Assistant",
      navHome: "Home",
      navPatient: "Patient Portal",
      navDoctor: "Doctor Portal",
      navEmergency: "Emergency",
      emergency: "EMERGENCY",
      assistantName: "Google Assistant",
      assistantSub: "Hey Google · Voice & Health Help",
      ready: "Ready",
      speakingState: "Speaking",
      listeningState: "Listening",
      thinkingState: "Searching...",
      orbTitle: "Hey Google · Voice & Text",
      orbIdle: 'Tap mic or orb to say "Hey Google", ask a health question, or search Google.',
      listening: 'Listening... say a symptom, "Search ...", or "Patient", "Doctor", "Emergency"',
      heard: "Heard:",
      speakBtn: "Speak",
      stopSpeakBtn: "Stop Mic",
      hearBtn: "Read Aloud",
      muteLabel: "Auto-Voice",
      clearLabel: "Clear",
      settingsLabel: "Google Assistant Settings",
      inputPlaceholder: "Ask Google Assistant a health question, search, or say a command...",
      send: "Ask Google",
      noMic: "Voice recognition is supported in Chrome/Edge. You can type your question below.",
      micDenied: "Microphone permission was denied. Please allow mic access or type below.",
      noVoice: "Device voice unavailable for this language; text response shown.",
      welcome: {
        urgency: "consult",
        badge: "Google Assistant Ready",
        title: "Hi! I'm your Google Assistant for MEDORA.",
        body: "Ask me about symptoms (fever, headache, chest pain, cough), search Google or Google Maps for nearby hospitals, or say Patient, Doctor, or Emergency.",
        steps: [
          "Voice & text support in English, Tamil & Hindi",
          "Instant symptom triage & Google Search / Maps links",
          "Quick launch to Google Assistant & 108 / 112 emergencies"
        ],
        actions: [
          { label: "Open Google Assistant", href: "https://assistant.google.com/", external: true },
          { label: "Nearby Hospitals (Maps)", href: "https://www.google.com/maps/search/hospitals+near+me", external: true },
          { label: "Patient Portal", href: "patient.html" }
        ]
      },
      chips: [
        { label: "I have a fever & body ache", cmd: "I have a fever and body ache since yesterday" },
        { label: "Chest pain", cmd: "Sudden chest pain and shortness of breath" },
        { label: "Find hospitals near me", cmd: "Find hospitals near me on Google Maps" },
        { label: "Open Patient Portal", cmd: "Open patient portal" }
      ],
      fabLabel: "Google Assistant"
    },
    ta: {
      htmlLang: "ta",
      voiceLang: "ta-IN",
      brandSub: "மருத்துவ குரல் & Google Assistant",
      navHome: "முகப்பு",
      navPatient: "நோயாளி பகுதி",
      navDoctor: "மருத்துவர் பகுதி",
      navEmergency: "அவசரம்",
      emergency: "அவசரம்",
      assistantName: "Google Assistant",
      assistantSub: "Hey Google · குரல் & மருத்துவ உதவி",
      ready: "தயார்",
      speakingState: "பேசுகிறது",
      listeningState: "கேட்கிறது",
      thinkingState: "தேடுகிறது...",
      orbTitle: "Hey Google · குரல் & உரை",
      orbIdle: "மைக்கை அழுத்திப் பேசவும் அல்லது கீழே உங்கள் கேள்வியைத் தட்டச்சு செய்யவும்.",
      listening: 'கேட்கிறேன்... அறிகுறி அல்லது "நோயாளி", "மருத்துவர்" என்று சொல்லுங்கள்',
      heard: "நீங்கள் சொன்னது:",
      speakBtn: "பேசுங்கள்",
      stopSpeakBtn: "நிறுத்து",
      hearBtn: "மீண்டும் கேள்",
      muteLabel: "தானியங்கி குரல்",
      clearLabel: "அழி",
      settingsLabel: "Google Assistant அமைப்புகள்",
      inputPlaceholder: "Google Assistant-இடம் அறிகுறி அல்லது கேள்வியைக் கேளுங்கள்...",
      send: "கேள்",
      noMic: "குரல் பதிவு Chrome அல்லது Edge-இல் வேலை செய்யும். கீழே தட்டச்சு செய்யலாம்.",
      micDenied: "மைக்ரோஃபோன் அனுமதி தேவை. கீழே தட்டச்சு செய்யவும்.",
      noVoice: "இந்த சாதனத்தில் தமிழ் குரல் இல்லை; உரை பதில் காட்டப்பட்டுள்ளது.",
      welcome: {
        urgency: "consult",
        badge: "Google Assistant தயார்",
        title: "வணக்கம்! நான் உங்கள் MEDORA Google Assistant.",
        body: "காய்ச்சல், தலைவலி, இருமல் போன்ற அறிகுறிகளைச் சொல்லுங்கள், Google Maps-இல் மருத்துவமனைகளைத் தேடுங்கள் அல்லது நோயாளி, மருத்துவர், அவசரம் எனக் கேளுங்கள்.",
        steps: [
          "தமிழ், ஆங்கிலம், இந்தியில் குரல் & உரை உதவி",
          "அறிகுறி வழிகாட்டுதல் & Google Search / Maps இணைப்புகள்",
          "அவசர நிலையில் 108 / 112 நேரடி உதவி"
        ],
        actions: [
          { label: "Google Assistant திற", href: "https://assistant.google.com/", external: true },
          { label: "அருகிலுள்ள மருத்துவமனைகள்", href: "https://www.google.com/maps/search/hospitals+near+me", external: true },
          { label: "நோயாளி பகுதி", href: "patient.html" }
        ]
      },
      chips: [
        { label: "காய்ச்சல் & உடல் வலி", cmd: "எனக்கு காய்ச்சல் மற்றும் உடல் வலி உள்ளது" },
        { label: "நெஞ்சு வலி", cmd: "திடீர் நெஞ்சு வலி மற்றும் மூச்சுத் திணறல்" },
        { label: "அருகிலுள்ள மருத்துவமனை", cmd: "அருகிலுள்ள மருத்துவமனைகளைக் காட்டு" },
        { label: "நோயாளி பகுதி", cmd: "நோயாளி பகுதியைத் திற" }
      ],
      fabLabel: "Google Assistant"
    },
    hi: {
      htmlLang: "hi",
      voiceLang: "hi-IN",
      brandSub: "क्लिनिकल वॉइस व Google Assistant",
      navHome: "होम",
      navPatient: "मरीज़ पोर्टल",
      navDoctor: "डॉक्टर पोर्टल",
      navEmergency: "आपातकाल",
      emergency: "आपातकाल",
      assistantName: "Google Assistant",
      assistantSub: "Hey Google · वॉइस और स्वास्थ्य मदद",
      ready: "तैयार",
      speakingState: "बोल रहा है",
      listeningState: "सुन रहा है",
      thinkingState: "खोज रहा है...",
      orbTitle: "Hey Google · वॉइस और टेक्स्ट",
      orbIdle: "बोलने के लिए माइक दबाएँ या नीचे अपने लक्षण या सवाल लिखें।",
      listening: 'सुन रहा हूँ... लक्षण बताएं या "मरीज़", "डॉक्टर", "आपातकाल" बोलें',
      heard: "आपने कहा:",
      speakBtn: "बोलें",
      stopSpeakBtn: "रोकें",
      hearBtn: "फिर सुनें",
      muteLabel: "ऑटो-वॉइस",
      clearLabel: "साफ़ करें",
      settingsLabel: "Google Assistant सेटिंग्स",
      inputPlaceholder: "Google Assistant से स्वास्थ्य प्रश्न पूछें या सर्च करें...",
      send: "पूछें",
      noMic: "वॉइस पहचान Chrome या Edge में चलती है। आप नीचे टाइप कर सकते हैं।",
      micDenied: "माइक्रोफ़ोन अनुमति नहीं मिली। कृपया नीचे टाइप करें।",
      noVoice: "इस डिवाइस में हिन्दी आवाज़ उपलब्ध नहीं है; टेक्स्ट उत्तर दिखाया गया है।",
      welcome: {
        urgency: "consult",
        badge: "Google Assistant तैयार",
        title: "नमस्ते! मैं MEDORA के लिए आपका Google Assistant हूँ।",
        body: "अपने लक्षण (बुखार, सिरदर्द, खांसी, सीने में दर्द) बताएं, Google Maps पर नजदीकी अस्पताल खोजें, या मरीज़, डॉक्टर या आपातकाल पोर्टल खोलें।",
        steps: [
          "हिन्दी, अंग्रेज़ी और तमिल में वॉइस व टेक्स्ट सहायता",
          "तुरंत लक्षण मार्गदर्शन व Google Search / Maps लिंक",
          "आपात स्थिति में 108 / 112 पर सीधी मदद"
        ],
        actions: [
          { label: "Google Assistant खोलें", href: "https://assistant.google.com/", external: true },
          { label: "नजदीकी अस्पताल (Maps)", href: "https://www.google.com/maps/search/hospitals+near+me", external: true },
          { label: "मरीज़ पोर्टल", href: "patient.html" }
        ]
      },
      chips: [
        { label: "बुखार और बदन दर्द", cmd: "मुझे कल से बुखार और बदन दर्द है" },
        { label: "सीने में दर्द", cmd: "अचानक सीने में दर्द और सांस फूलना" },
        { label: "नजदीकी अस्पताल खोजें", cmd: "नजदीकी अस्पताल खोजें" },
        { label: "मरीज़ पोर्टल", cmd: "मरीज़ पोर्टल खोलें" }
      ],
      fabLabel: "Google Assistant"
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

  function getGoogleConfig() {
    try {
      const raw = localStorage.getItem("medoraGaConfig");
      return raw ? JSON.parse(raw) : { mode: "builtin", apiKey: "", model: "" };
    } catch (e) {
      return { mode: "builtin", apiKey: "", model: "" };
    }
  }

  function saveGoogleConfig(cfg) {
    try {
      localStorage.setItem("medoraGaConfig", JSON.stringify(cfg));
    } catch (e) {}
  }

  /* ===== Knowledge Base for Clinical Triage & Google Actions ===== */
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
            { label: "Call 108 Now", href: "tel:108", danger: true },
            { label: "Nearest Hospitals (Google Maps)", href: "https://www.google.com/maps/search/emergency+hospital+near+me", external: true }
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
            { label: "108 அழைக்கவும்", href: "tel:108", danger: true },
            { label: "அருகிலுள்ள மருத்துவமனைகள்", href: "https://www.google.com/maps/search/emergency+hospital+near+me", external: true }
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
            { label: "108 पर कॉल करें", href: "tel:108", danger: true },
            { label: "नजदीकी अस्पताल (Google Maps)", href: "https://www.google.com/maps/search/emergency+hospital+near+me", external: true }
          ]
        }
      }
    },
    {
      id: "google_maps_hospitals",
      urgency: "consult",
      keywords: [
        "hospital", "clinic", "pharmacy", "near me", "nearby", "google maps", "maps",
        "மருத்துவமனை", "அருகிலுள்ள", "अस्पताल", "नजदीकी"
      ],
      reply: {
        en: {
          badge: "Google Maps · Nearby Care",
          title: "Find Nearby Hospitals & Clinics on Google Maps",
          body: "Open Google Maps to view emergency rooms, hospitals, clinics, and pharmacies near your current location with live directions.",
          steps: [
            "Tap below to search hospitals or pharmacies near you on Google Maps.",
            "In an emergency, also use MEDORA Emergency SOS to share your GPS coordinates."
          ],
          actions: [
            { label: "Hospitals Near Me (Maps)", href: "https://www.google.com/maps/search/hospitals+near+me", external: true },
            { label: "Pharmacies Near Me (Maps)", href: "https://www.google.com/maps/search/pharmacy+near+me", external: true },
            { label: "Emergency SOS", href: "emergency.html" }
          ]
        },
        ta: {
          badge: "Google Maps · அருகிலுள்ள சேவை",
          title: "அருகிலுள்ள மருத்துவமனைகள் (Google Maps)",
          body: "உங்கள் இருப்பிடத்திற்கு அருகிலுள்ள மருத்துவமனைகள் மற்றும் மருந்தகங்களை Google Maps-இல் உடனே பார்க்கலாம்.",
          steps: [
            "கீழேயுள்ள இணைப்பைத் தட்டி Google Maps-இல் வழியைப் பார்க்கவும்.",
            "அவசர நிலையில் MEDORA அவசரப் பக்கத்தில் GPS இருப்பிடத்தைப் பகிரவும்."
          ],
          actions: [
            { label: "மருத்துவமனைகள் (Maps)", href: "https://www.google.com/maps/search/hospitals+near+me", external: true },
            { label: "மருந்தகங்கள் (Maps)", href: "https://www.google.com/maps/search/pharmacy+near+me", external: true }
          ]
        },
        hi: {
          badge: "Google Maps · नजदीकी देखभाल",
          title: "Google Maps पर नजदीकी अस्पताल खोजें",
          body: "अपने वर्तमान स्थान के पास अस्पताल, क्लिनिक और मेडिकल स्टोर देखने के लिए Google Maps खोलें।",
          steps: [
            "दिशा और दूरी देखने के लिए नीचे Google Maps बटन पर टैप करें।",
            "आपातकाल में GPS लोकेशन साझा करने के लिए Emergency SOS खोलें।"
          ],
          actions: [
            { label: "नजदीकी अस्पताल (Maps)", href: "https://www.google.com/maps/search/hospitals+near+me", external: true },
            { label: "नजदीकी मेडिकल स्टोर (Maps)", href: "https://www.google.com/maps/search/pharmacy+near+me", external: true }
          ]
        }
      }
    },
    {
      id: "google_assistant_launch",
      urgency: "consult",
      keywords: ["hey google", "ok google", "google assistant", "open google", "கூகுள்", "गूगल"],
      reply: {
        en: {
          badge: "Google Assistant",
          title: "Connected to Google Assistant",
          body: "You can speak or type any health question right here, search Google, or open the official Google Assistant app/portal.",
          steps: [
            "Say symptoms like 'fever and cough' or 'chest pain' for instant guidance.",
            "Say 'Find hospitals near me' to open Google Maps, or launch Google Assistant directly below."
          ],
          actions: [
            { label: "Launch Google Assistant", href: "https://assistant.google.com/", external: true },
            { label: "Open Google Search", href: "https://www.google.com/", external: true }
          ]
        },
        ta: {
          badge: "Google Assistant",
          title: "Google Assistant இணைக்கப்பட்டது",
          body: "நீங்கள் இங்கேயே உங்கள் மருத்துவக் கேள்விகளைக் கேட்கலாம் அல்லது Google Assistant / Google தேடலைத் திறக்கலாம்.",
          steps: [
            "காய்ச்சல், தலைவலி போன்ற அறிகுறிகளைக் கேட்டால் உடனடி வழிகாட்டுதல் கிடைக்கும்.",
            "கீழேயுள்ள பொத்தான் மூலம் Google Assistant-ஐ நேரடியாகத் திறக்கலாம்."
          ],
          actions: [
            { label: "Google Assistant திற", href: "https://assistant.google.com/", external: true },
            { label: "Google தேடல்", href: "https://www.google.com/", external: true }
          ]
        },
        hi: {
          badge: "Google Assistant",
          title: "Google Assistant सक्रिय है",
          body: "आप यहीं बोलकर या लिखकर अपने लक्षण पूछ सकते हैं, या सीधे आधिकारिक Google Assistant व Google Search खोल सकते हैं।",
          steps: [
            "बुखार, सिरदर्द या खांसी जैसे लक्षण बताएं या पोर्टल खोलने को कहें।",
            "नीचे दिए लिंक से Google Assistant या Google Search खोलें।"
          ],
          actions: [
            { label: "Google Assistant खोलें", href: "https://assistant.google.com/", external: true },
            { label: "Google Search खोलें", href: "https://www.google.com/", external: true }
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
      navigateTo: "patient.html",
      keywords: ["open patient", "patient portal", "patient dashboard", "book appointment", "appointment", "medical record", "medicine reminder", "நோயாளி", "நேரம் முன்பதிவு", "मरीज़", "अपॉइंटमेंट"],
      reply: {
        en: {
          badge: "Navigation · Patient Portal",
          title: "Opening Patient Care Portal",
          body: "You can book doctor appointments, review your medical records, track medication reminders, and run detailed symptom checks.",
          steps: ["Interactive Symptom Checker", "Doctor Appointment Scheduler", "Prescription & Medicine Tracker"],
          actions: [
            { label: "Go to Patient Portal", href: "patient.html" },
            { label: "Book Appointment", href: "patient.html#appointments" }
          ]
        },
        ta: {
          badge: "வழிகாட்டி · நோயாளி பகுதி",
          title: "நோயாளி பகுதியைத் திறக்கிறேன்",
          body: "மருத்துவர் நேரம் முன்பதிவு, மருத்துவ ஆவணங்கள் மற்றும் மருந்து நினைவூட்டல்களை இங்கே பார்க்கலாம்.",
          steps: ["அறிகுறி பரிசோதனை", "மருத்துவர் நேரம் முன்பதிவு", "மருந்து நினைவூட்டல்"],
          actions: [{ label: "நோயாளி பகுதிக்குச் செல்", href: "patient.html" }]
        },
        hi: {
          badge: "नेविगेशन · मरीज़ पोर्टल",
          title: "मरीज़ पोर्टल खोल रहा हूँ",
          body: "यहाँ आप डॉक्टर अपॉइंटमेंट बुक कर सकते हैं, मेडिकल रिकॉर्ड देख सकते हैं और दवा रिमाइंडर सेट कर सकते हैं।",
          steps: ["लक्षण जांच", "अपॉइंटमेंट बुकिंग", "दवा रिमाइंडर ट्रैकर"],
          actions: [{ label: "मरीज़ पोर्टल खोलें", href: "patient.html" }]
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
          body: "Access the live patient triage queue, SOAP note generator, differential decision support, and today's clinic schedule.",
          steps: ["Prioritized Triage Queue", "Clinical Scribe & SOAP Notes", "Appointment Schedule Overview"],
          actions: [{ label: "Go to Doctor Portal", href: "doctor.html" }]
        },
        ta: {
          badge: "வழிகாட்டி · மருத்துவர் பகுதி",
          title: "மருத்துவர் பணிப்பகுதியைத் திறக்கிறேன்",
          body: "நோயாளி முன்னுரிமைப் பட்டியல், SOAP குறிப்பு உருவாக்கி மற்றும் இன்றைய அட்டவணையைப் பார்க்கலாம்.",
          steps: ["நோயாளி வரிசை", "மருத்துவ குறிப்பு (SOAP)", "மருத்துவ அட்டவணை"],
          actions: [{ label: "மருத்துவர் பகுதிக்குச் செல்", href: "doctor.html" }]
        },
        hi: {
          badge: "नेविगेशन · डॉक्टर पोर्टल",
          title: "डॉक्टर क्लिनिकल डैशबोर्ड खोल रहा हूँ",
          body: "यहाँ मरीज़ ट्रायज कतार, SOAP नोट जनरेटर और आज का क्लिनिक शेड्यूल उपलब्ध है।",
          steps: ["प्राथमिकता ट्रायज कतार", "क्लिनिकल SOAP नोट्स", "क्लिनिक शेड्यूल"],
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
            { label: "Book General Physician", href: "patient.html#appointments" },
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
          actions: [{ label: "மருத்துவரை முன்பதிவு செய்", href: "patient.html#appointments" }]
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
          actions: [{ label: "डॉक्टर अपॉइंटमेंट बुक करें", href: "patient.html#appointments" }]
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
          actions: [{ label: "Schedule Neuro / GP Visit", href: "patient.html#appointments" }]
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
          actions: [{ label: "மருத்துவர் ஆலோசனை", href: "patient.html#appointments" }]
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
          actions: [{ label: "डॉक्टर अपॉइंटमेंट बुक करें", href: "patient.html#appointments" }]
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
          actions: [{ label: "Book ENT / Physician", href: "patient.html#appointments" }]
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
          actions: [{ label: "மருத்துவர் நேரம் முன்பதிவு", href: "patient.html#appointments" }]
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
          actions: [{ label: "डॉक्टर अपॉइंटमेंट बुक करें", href: "patient.html#appointments" }]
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
          actions: [{ label: "Book Gastroenterology / GP", href: "patient.html#appointments" }]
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
          actions: [{ label: "மருத்துவர் நேரம் முன்பதிவு", href: "patient.html#appointments" }]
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
          actions: [{ label: "डॉक्टर अपॉइंटमेंट बुक करें", href: "patient.html#appointments" }]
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
            { label: "View Medical Records", href: "patient.html#records" },
            { label: "Medicine Reminders", href: "patient.html#reminders" }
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
          actions: [{ label: "மருந்து நினைவூட்டல்", href: "patient.html#reminders" }]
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
          actions: [{ label: "दवा रिमाइंडर देखें", href: "patient.html#reminders" }]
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
          actions: [{ label: "Book Specialist Visit", href: "patient.html#appointments" }]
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
          actions: [{ label: "மருத்துவர் முன்பதிவு", href: "patient.html#appointments" }]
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
          actions: [{ label: "डॉक्टर अपॉइंटमेंट बुक करें", href: "patient.html#appointments" }]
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
            { label: "Open Medicine Reminders", href: "patient.html#reminders" },
            { label: "View Prescriptions", href: "patient.html#records" }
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
          actions: [{ label: "மருந்து நினைவூட்டல்", href: "patient.html#reminders" }]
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
          actions: [{ label: "दवा रिमाइंडर खोलें", href: "patient.html#reminders" }]
        }
      }
    }
  ];

  function buildGoogleSearchUrl(query) {
    return `https://www.google.com/search?q=${encodeURIComponent(query)}`;
  }

  function buildFallbackResponse(raw, lang, history) {
    const n = norm(raw);

    const hasDurationOrSeverity = /\b(\d+\s*(day|days|hr|hours|week|நாள்|दिन|घंटे)|10[0-5]|child|kid|baby|elderly|pregnant)\b/i.test(raw);
    const lastUserSymptom = [...(history || [])].reverse().find((m) => m.role === "user" && !/\b(\d+\s*(day|days)|child|10[0-5])\b/i.test(m.text));

    if (hasDurationOrSeverity && lastUserSymptom) {
      if (lang === "ta") {
        return {
          urgency: "consult",
          badge: "Google Assistant · தொடர் மதிப்பீடு",
          title: "கூடுதல் தகவலுடன் ஆலோசனை",
          body: `"${lastUserSymptom.text}" உடன் "${raw}" என்ற தகவலைக் கணக்கில் கொண்டு, மருத்துவரை நேரடியாகவோ தொலைபேசி மூலமோ கலந்தாலோசிப்பது பாதுகாப்பானது.`,
          steps: [
            "அறிகுறி 48 மணி நேரத்திற்கு மேல் இருந்தாலோ குழந்தை/முதியவர் பாதிப்படைந்தாலோ மருத்துவர் பரிசோதனை அவசியம்.",
            "உங்கள் வெப்பநிலை மற்றும் அறிகுறிகளின் நேரத்தை நோயாளி பகுதியில் பதிவு செய்யவும்."
          ],
          actions: [
            { label: "மருத்துவர் நேரம் முன்பதிவு", href: "patient.html#appointments" },
            { label: "Google-இல் தேடு", href: buildGoogleSearchUrl(`${lastUserSymptom.text} ${raw}`), external: true }
          ]
        };
      }
      if (lang === "hi") {
        return {
          urgency: "consult",
          badge: "Google Assistant · फॉलो-अप सलाह",
          title: "अतिरिक्त विवरण के आधार पर सलाह",
          body: `"${lastUserSymptom.text}" के साथ "${raw}" को देखते हुए, डॉक्टर से परामर्श लेना सबसे सुरक्षित कदम है।`,
          steps: [
            "यदि लक्षण 48 घंटे से अधिक रहें, या बुखार 102°F+ हो, या मामला बच्चे/बुजुर्ग का हो तो तुरंत डॉक्टर को दिखाएं।",
            "मरीज़ पोर्टल में अपॉइंटमेंट बुक करें और लक्षण नोट कर लें।"
          ],
          actions: [
            { label: "डॉक्टर अपॉइंटमेंट बुक करें", href: "patient.html#appointments" },
            { label: "Google पर खोजें", href: buildGoogleSearchUrl(`${lastUserSymptom.text} ${raw}`), external: true }
          ]
        };
      }
      return {
        urgency: "consult",
        badge: "Google Assistant · Follow-Up",
        title: "Updated Clinical Guidance",
        body: `Noting "${raw}" alongside your earlier symptom ("${lastUserSymptom.text}"): prolonged symptoms, high temperatures (≥102°F), or vulnerable age groups warrant timely clinical review.`,
        steps: [
          "Book a same-day physician or tele-consult through the Patient Portal.",
          "Continue hydration and monitor for any red-flag changes (breathing difficulty, confusion, severe pain)."
        ],
        actions: [
          { label: "Book Same-Day Consult", href: "patient.html#appointments" },
          { label: "Search on Google", href: buildGoogleSearchUrl(`${lastUserSymptom.text} ${raw}`), external: true }
        ]
      };
    }

    // Match clinical & Google rules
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

    // Google Search / general query fallback
    const searchUrl = buildGoogleSearchUrl(raw);
    if (lang === "ta") {
      return {
        urgency: "consult",
        badge: "Google Assistant",
        title: "உங்கள் கேள்விக்கான Google Assistant பதில்",
        body: `"${raw}" பற்றி Google-இல் தேடலாம் அல்லது முக்கிய அறிகுறி (எ.கா. காய்ச்சல், தலைவலி, இருமல், வயிற்று வலி) மற்றும் நாட்களைப் பகிரலாம்.`,
        steps: [
          "அறிகுறியையும் அதன் கால அளவையும் தட்டச்சு செய்யவும் அல்லது பேசவும்.",
          "கீழேயுள்ள பொத்தான் மூலம் Google-இல் உடனடியாகத் தேடலாம்."
        ],
        actions: [
          { label: "Google-இல் தேடு", href: searchUrl, external: true },
          { label: "நோயாளி பகுதி", href: "patient.html" },
          { label: "அவசர உதவி", href: "emergency.html", danger: true }
        ]
      };
    }
    if (lang === "hi") {
      return {
        urgency: "consult",
        badge: "Google Assistant",
        title: "आपके प्रश्न पर Google Assistant सहायता",
        body: `"${raw}" के लिए आप सीधे Google पर खोज सकते हैं या अपना मुख्य लक्षण (बुखार, सिरदर्द, खांसी, पेट दर्द) और अवधि बताएं।`,
        steps: [
          "अपने लक्षण और अवधि विस्तार से लिखें या बोलें।",
          "नीचे दिए बटन से Google पर तुरंत खोजें।"
        ],
        actions: [
          { label: "Google पर खोजें", href: searchUrl, external: true },
          { label: "मरीज़ पोर्टल", href: "patient.html" },
          { label: "आपातकाल सहायता", href: "emergency.html", danger: true }
        ]
      };
    }
    return {
      urgency: "consult",
      badge: "Google Assistant",
      title: `Google Assistant Results for "${raw}"`,
      body: `To get structured clinical triage here, describe your main symptom (e.g., fever, headache, cough, stomach pain) and duration—or search Google directly below.`,
      steps: [
        "Search Google directly for instant web results",
        "Or ask me to open Patient Portal, Doctor Portal, Google Maps hospitals, or Emergency Help"
      ],
      actions: [
        { label: "Search on Google", href: searchUrl, external: true },
        { label: "Open Google Assistant", href: "https://assistant.google.com/", external: true },
        { label: "Patient Portal", href: "patient.html" }
      ]
    };
  }

  /* ===== Optional Google Gemini Integration (Google-Only) ===== */
  async function queryGoogleGemini(prompt, lang, history, cfg) {
    const langName = lang === "ta" ? "Tamil" : lang === "hi" ? "Hindi" : "English";
    const systemPrompt =
      `You are Google Assistant integrated into MEDORA, a helpful, empathetic clinical health and navigation assistant. Respond strictly in ${langName}. ` +
      `Provide structured, safe triage guidance (not a definitive diagnosis). ` +
      `Return ONLY valid JSON with keys: ` +
      `"urgency" ("self-care" | "consult" | "urgent" | "emergency"), ` +
      `"badge" (short 2-4 word label), ` +
      `"title" (short heading), ` +
      `"body" (2-3 concise sentences), ` +
      `"steps" (array of 2-3 actionable bullet strings), ` +
      `"warning" (optional string for red flags, or empty string).`;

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
    if (!res.ok) throw new Error("Google Gemini API error");
    const data = await res.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
    return JSON.parse(rawText);
  }

  async function analyzeQuery(raw, lang, history) {
    const n = norm(raw);

    for (const code of Object.keys(LANG_WORDS)) {
      if (LANG_WORDS[code].some((w) => n === norm(w) || n.includes(`switch to ${w}`))) {
        return { switchLanguage: code };
      }
    }

    const fast = buildFallbackResponse(raw, lang, history);
    if (fast.urgency === "emergency" || fast.navigateTo) {
      return fast;
    }

    const cfg = getGoogleConfig();
    if (cfg && cfg.mode === "gemini" && cfg.apiKey) {
      try {
        const llm = await queryGoogleGemini(raw, lang, history, cfg);
        if (llm && llm.title && llm.body) {
          return {
            urgency: ["self-care", "consult", "urgent", "emergency"].includes(llm.urgency) ? llm.urgency : "consult",
            badge: llm.badge || "Google Assistant",
            title: llm.title,
            body: llm.body,
            steps: Array.isArray(llm.steps) ? llm.steps : [],
            warning: llm.warning || "",
            actions: [
              { label: "Search on Google", href: buildGoogleSearchUrl(raw), external: true },
              { label: I18N[lang].navPatient, href: "patient.html" }
            ]
          };
        }
      } catch (err) {
        // Fall back to built-in Google Assistant response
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

    const runSpeak = () => {
      try {
        const u = new SpeechSynthesisUtterance(text);
        global._medoraActiveUtterance = u;
        u.lang = (I18N[langCode] || I18N.en).voiceLang;
        const v = pickVoice(langCode);
        if (v) u.voice = v;
        else if (langCode !== "en" && callbacks.onNoVoice) callbacks.onNoVoice();
        u.rate = 0.99;
        u.pitch = 1.02;
        u.onstart = () => callbacks.onStart && callbacks.onStart();
        u.onend = () => {
          if (global._medoraActiveUtterance === u) global._medoraActiveUtterance = null;
          if (callbacks.onEnd) callbacks.onEnd();
        };
        u.onerror = (err) => {
          if (global._medoraActiveUtterance === u) global._medoraActiveUtterance = null;
          if (callbacks.onError) callbacks.onError(err);
          if (callbacks.onEnd) callbacks.onEnd();
        };
        if (speechSynthesis.paused) speechSynthesis.resume();
        speechSynthesis.speak(u);
      } catch (err) {
        if (callbacks.onError) callbacks.onError(err);
        if (callbacks.onEnd) callbacks.onEnd();
      }
    };

    if (speechSynthesis.speaking || speechSynthesis.pending) {
      speechSynthesis.cancel();
      setTimeout(runSpeak, 50);
    } else {
      runSpeak();
    }
  }

  /* ===== Google Assistant Console Controller ===== */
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
    let lastSpeech = "";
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
      row.innerHTML = `<div class="msg-bubble"><div class="typing-dots ga-typing"><span></span><span></span><span></span><span></span></div></div>`;
      feedEl.appendChild(row);
      feedEl.scrollTop = feedEl.scrollHeight;
      return row;
    }

    function appendAssistantCard(res) {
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
          if (a.external) {
            link.target = "_blank";
            link.rel = "noopener noreferrer";
          }
          link.textContent = a.label;
          actWrap.appendChild(link);
        });
        bubble.appendChild(actWrap);
      }

      row.appendChild(bubble);
      feedEl.appendChild(row);
      feedEl.scrollTop = feedEl.scrollHeight;

      lastSpeech = [res.title, res.body].filter(Boolean).join(". ");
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
      appendAssistantCard(T().welcome);
      setVisualState("ready");
      setStatus(T().orbIdle);
      if (speakGreeting && autoVoice) {
        speakText(lastSpeech, currentLang, {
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

      appendAssistantCard(result);
      history.push({ role: "ai", text: `${result.title}. ${result.body}` });

      const finishNav = () => {
        if (result.navigateTo) {
          setTimeout(() => {
            window.location.href = result.navigateTo;
          }, 900);
        }
      };

      if (shouldSpeak && autoVoice) {
        speakText(lastSpeech, currentLang, {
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
      if ("speechSynthesis" in window && (speechSynthesis.speaking || speechSynthesis.pending)) {
        speechSynthesis.cancel();
      }

      recognition = new SR();
      recognition.lang = T().voiceLang;
      recognition.continuous = false;
      recognition.interimResults = true;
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
        const lbl = micBtn?.querySelector("span");
        if (lbl) lbl.textContent = T().speakBtn;
        setVisualState("ready");
        if (e.error === "not-allowed" || e.error === "service-not-allowed") {
          setStatus(T().micDenied);
        } else if (e.error === "audio-capture") {
          setStatus("No microphone detected. Check your mic or type your question below.");
        } else if (e.error === "network") {
          setStatus("Speech recognition network error. Try Chrome/Edge on localhost or type below.");
        } else if (e.error === "no-speech") {
          setStatus("No speech detected. Tap Speak again and speak clearly.");
        } else {
          setStatus(T().orbIdle);
        }
      };
      recognition.onresult = (e) => {
        const res = e.results[e.results.length - 1];
        const transcript = res[0].transcript;
        if (res.isFinal) {
          handlePrompt(transcript, true);
        } else {
          setStatus(`${T().heard} "${transcript}"...`);
        }
      };
      try {
        recognition.start();
      } catch (err) {
        isListening = false;
        setVisualState("ready");
        setStatus(T().noMic);
      }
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
        const text = lastSpeech || T().welcome.body;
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
      settingsBtn.addEventListener("click", openSettingsModal);
    }

    setLanguage(currentLang, false);

    return {
      setLanguage,
      ask: (text) => handlePrompt(text, true)
    };
  }

  /* ===== Google Assistant Settings Modal ===== */
  function ensureSettingsModal() {
    if (document.getElementById("medoraGaModal")) return;
    const modal = document.createElement("div");
    modal.id = "medoraGaModal";
    modal.className = "modal-backdrop";
    modal.innerHTML = `
      <div class="modal-card" role="dialog" aria-modal="true" aria-labelledby="gaModalTitle">
        <div class="modal-head">
          <h3 id="gaModalTitle">Google Assistant Settings</h3>
          <button type="button" class="icon-btn" id="closeGaModal" aria-label="Close">✕</button>
        </div>
        <p class="modal-note">
          Google Assistant works out of the box with voice commands, clinical triage guidance, Google Search, and Google Maps. Optionally connect a Google Gemini API key (stored only in your browser's localStorage) for live generative answers.
        </p>
        <div class="field">
          <label for="gaModeSelect">Assistant Mode</label>
          <select id="gaModeSelect">
            <option value="builtin">Google Assistant Built-in Voice &amp; Search (Default)</option>
            <option value="gemini">Google Assistant + Gemini API Key (Optional)</option>
          </select>
        </div>
        <div class="field">
          <label for="gaApiKeyInput">Google API Key (Optional)</label>
          <input type="password" id="gaApiKeyInput" placeholder="Paste Google Gemini API key (kept locally in browser)">
        </div>
        <div class="field">
          <label for="gaModelInput">Google Model Name (Optional)</label>
          <input type="text" id="gaModelInput" placeholder="e.g., gemini-2.5-flash">
        </div>
        <div class="modal-actions">
          <a class="pill" href="https://assistant.google.com/" target="_blank" rel="noopener noreferrer">Open Google Assistant</a>
          <button type="button" class="pill" id="cancelGaModal">Cancel</button>
          <button type="button" class="pill primary-pill" id="saveGaModal">Save Settings</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    const close = () => modal.classList.remove("open");
    modal.querySelector("#closeGaModal").addEventListener("click", close);
    modal.querySelector("#cancelGaModal").addEventListener("click", close);
    modal.addEventListener("click", (e) => {
      if (e.target === modal) close();
    });
    modal.querySelector("#saveGaModal").addEventListener("click", () => {
      saveGoogleConfig({
        mode: modal.querySelector("#gaModeSelect").value,
        apiKey: modal.querySelector("#gaApiKeyInput").value.trim(),
        model: modal.querySelector("#gaModelInput").value.trim()
      });
      close();
    });
  }

  function openSettingsModal() {
    ensureSettingsModal();
    const cfg = getGoogleConfig();
    const modal = document.getElementById("medoraGaModal");
    modal.querySelector("#gaModeSelect").value = cfg.mode || "builtin";
    modal.querySelector("#gaApiKeyInput").value = cfg.apiKey || "";
    modal.querySelector("#gaModelInput").value = cfg.model || "";
    modal.classList.add("open");
  }

  /* ===== Floating Google Assistant Drawer for Sub-pages ===== */
  function mountFloatingAssistant(onLangChange) {
    if (document.getElementById("medoraFab")) return null;
    const lang = getLang();
    const t = I18N[lang];

    const fab = document.createElement("button");
    fab.id = "medoraFab";
    fab.type = "button";
    fab.className = "ai-fab ga-fab";
    fab.innerHTML = `${GA_FAB_SVG}<span id="fabLabel">${t.fabLabel}</span>`;

    const drawer = document.createElement("div");
    drawer.id = "medoraDrawer";
    drawer.className = "ai-drawer";
    drawer.innerHTML = `
      <div class="assistant-card ga-card" id="drawerCard">
        <div class="assistant-head">
          <div class="assistant-id">
            ${GA_LOGO_SVG}
            <div>
              <strong id="drawerGaName">${t.assistantName}</strong>
              <span id="drawerGaSub">${t.assistantSub}</span>
            </div>
          </div>
          <div class="assistant-head-actions">
            <span class="state-pill" id="drawerStatePill">${t.ready}</span>
            <button type="button" class="icon-btn" id="drawerSettingsBtn" title="Google Assistant Settings" aria-label="Google Assistant Settings">⚙</button>
            <button type="button" class="icon-btn" id="drawerCloseBtn" title="Close" aria-label="Close">✕</button>
          </div>
        </div>
        <div class="orb-bar">
          <div class="ai-orb ga-orb" id="drawerOrb" role="button" tabindex="0" aria-label="Speak to Google Assistant">
            <span class="orb-ring r1"></span>
            <span class="orb-ring r2"></span>
            <div class="orb-core ga-orb-core">
              <div class="ga-dots" aria-hidden="true">
                <span></span><span></span><span></span><span></span>
              </div>
            </div>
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
        drawer.querySelector("#drawerGaName").textContent = lt.assistantName;
        drawer.querySelector("#drawerGaSub").textContent = lt.assistantSub;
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

  /* ===== Local Helper Stub (No Python Backend Required) ===== */
  async function resolveBackendBase() {
    return null;
  }

  async function apiFetch() {
    return null;
  }

  if ("speechSynthesis" in window) {
    speechSynthesis.onvoiceschanged = () => {};
  }

  global.MEDORA_GA = {
    I18N,
    getLang,
    saveLang,
    applySharedHeader,
    createAssistantController,
    mountFloatingAssistant,
    openSettingsModal,
    speakText,
    apiFetch,
    resolveBackendBase
  };
})(window);

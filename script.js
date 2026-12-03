/* ===== MEDORA Homepage Controller ===== */
(function () {
  "use strict";

  const HOME_TEXT = {
    en: {
      heroBadge: "24/7 Multilingual Clinical AI Platform",
      heroTitle: "Intelligent Care, Guided by Clinical AI",
      heroCopy: "Describe your symptoms by voice or text in English, Tamil, or Hindi. MEDORA delivers structured urgency triage, self-care guidance, appointment routing, and rapid emergency support.",
      startTriageBtnLabel: "Start AI Symptom Check",
      bookCtaBtn: "Book Appointment",
      roleTitle: "Choose Your Healthcare Portal",
      langTitle: "Select Language Above",
      patientLabel: "PATIENT PORTAL",
      patientDesc: "Symptom checker, appointments, records & reminders",
      doctorLabel: "DOCTOR PORTAL",
      doctorDesc: "Triage queue, AI SOAP notes & clinic schedule",
      trust1Val: "3 Languages",
      trust1Lbl: "EN · தமிழ் · हिन्दी",
      trust2Val: "AI Triage",
      trust2Lbl: "Structured urgency levels",
      trust3Val: "Instant SOS",
      trust3Lbl: "108 / 112 rapid access",
      capKicker: "Clinical Capabilities",
      capTitle: "Built for Patients, Clinicians, and Rapid Response",
      capSub: "A unified care experience combining voice-first multilingual AI triage with dedicated portals and emergency workflows.",
      f1Title: "Multilingual Voice & Chat Triage",
      f1Body: "Speak or type naturally in English, Tamil, or Hindi. Receive structured urgency ratings, practical next steps, and red-flag safety alerts.",
      f2Title: "Patient Care & Appointments",
      f2Body: "Schedule consultations by specialty, view lab reports and prescriptions, and track daily medication reminders in one portal.",
      f3Title: "Clinician AI Copilot",
      f3Body: "Doctors get a prioritized triage queue, vital-sign summaries, and an instant AI SOAP note generator to streamline clinical documentation.",
      howKicker: "How It Works",
      howTitle: "From First Symptom to Coordinated Care in Seconds",
      s1Title: "Speak or Type Symptoms",
      s1Body: "Share how you feel using voice or text in your preferred language, or connect your own Gemini/OpenAI key in AI Settings.",
      s2Title: "Instant Risk & Red-Flag Check",
      s2Body: "MEDORA classifies urgency from self-care to emergency SOS and surfaces clear, actionable guidance.",
      s3Title: "Connect to Care",
      s3Body: "Jump straight into booking a specialist in the Patient Portal, clinician triage review, or 108/112 emergency dispatch."
    },
    ta: {
      heroBadge: "24/7 பன்மொழி மருத்துவ AI தளம்",
      heroTitle: "AI வழிகாட்டும் துல்லிய மருத்துவ சேவை",
      heroCopy: "தமிழ், ஆங்கிலம் அல்லது இந்தியில் உங்கள் அறிகுறிகளைப் பேசவும் அல்லது தட்டச்சு செய்யவும். MEDORA உடனடி மருத்துவ வழிகாட்டுதல், முன்பதிவு மற்றும் அவசர உதவியை வழங்குகிறது.",
      startTriageBtnLabel: "AI அறிகுறி பரிசோதனை",
      bookCtaBtn: "நேரம் முன்பதிவு",
      roleTitle: "உங்கள் மருத்துவப் பகுதியைத் தேர்ந்தெடுக்கவும்",
      langTitle: "மேலே மொழியை மாற்றலாம்",
      patientLabel: "நோயாளி பகுதி",
      patientDesc: "அறிகுறிகள், முன்பதிவு, ஆவணங்கள் & மருந்து நினைவூட்டல்",
      doctorLabel: "மருத்துவர் பகுதி",
      doctorDesc: "நோயாளி வரிசை, AI SOAP குறிப்புகள் & அட்டவணை",
      trust1Val: "3 மொழிகள்",
      trust1Lbl: "EN · தமிழ் · हिन्दी",
      trust2Val: "AI பரிசோதனை",
      trust2Lbl: "துல்லிய அவசர நிலை மதிப்பீடு",
      trust3Val: "உடனடி SOS",
      trust3Lbl: "108 / 112 நேரடி அழைப்பு",
      capKicker: "மருத்துவ வசதிகள்",
      capTitle: "நோயாளிகள், மருத்துவர்கள் & அவசர உதவிக்கான ஒருங்கிணைந்த தளம்",
      capSub: "குரல் வழி AI பரிசோதனையையும் மருத்துவப் பணிப்பாய்வுகளையும் இணைக்கும் நவீன தளம்.",
      f1Title: "பன்மொழி குரல் & உரை AI",
      f1Body: "தமிழ், ஆங்கிலம் அல்லது இந்தியில் அறிகுறிகளைச் சொல்லி உடனடி மருத்துவ ஆலோசனை பெறுங்கள்.",
      f2Title: "நோயாளி பராமரிப்பு & முன்பதிவு",
      f2Body: "மருத்துவர் நேரம் முன்பதிவு, பரிசோதனை அறிக்கைகள் மற்றும் மருந்து நினைவூட்டல்களை ஒரே இடத்தில் நிர்வகிக்கவும்.",
      f3Title: "மருத்துவர் AI உதவியாளர்",
      f3Body: "நோயாளி முன்னுரிமைப் பட்டியல் மற்றும் AI SOAP மருத்துவக் குறிப்புகளை மருத்துவர்கள் உடனடியாகப் பெறலாம்.",
      howKicker: "செயல்முறை",
      howTitle: "சில நொடிகளில் அறிகுறி முதல் மருத்துவ உதவி வரை",
      s1Title: "அறிகுறியைப் பகிரவும்",
      s1Body: "உங்கள் மொழியில் குரல் அல்லது உரை மூலம் அறிகுறியைச் சொல்லுங்கள்.",
      s2Title: "AI தீவிர மதிப்பீடு",
      s2Body: "சுய பராமரிப்பு முதல் அவசர சிகிச்சை வரை தெளிவான வழிகாட்டுதலைப் பெறுங்கள்.",
      s3Title: "மருத்துவ சேவையுடன் இணையுங்கள்",
      s3Body: "நேரம் முன்பதிவு, மருத்துவர் ஆலோசனை அல்லது 108/112 அவசர உதவிக்கு உடனே செல்லுங்கள்."
    },
    hi: {
      heroBadge: "24/7 बहुभाषी क्लिनिकल AI प्लेटफ़ॉर्म",
      heroTitle: "क्लिनिकल AI से जुड़ी स्मार्ट स्वास्थ्य सेवा",
      heroCopy: "हिन्दी, अंग्रेज़ी या तमिल में बोलकर या लिखकर अपने लक्षण बताएं। MEDORA तुरंत प्राथमिक ट्रायज, स्व-देखभाल सलाह, अपॉइंटमेंट और आपातकालीन मदद प्रदान करता है।",
      startTriageBtnLabel: "AI लक्षण जांच शुरू करें",
      bookCtaBtn: "अपॉइंटमेंट बुक करें",
      roleTitle: "अपना हेल्थकेयर पोर्टल चुनें",
      langTitle: "ऊपर भाषा चुनें",
      patientLabel: "मरीज़ पोर्टल",
      patientDesc: "लक्षण जांच, अपॉइंटमेंट, रिकॉर्ड व दवा रिमाइंडर",
      doctorLabel: "डॉक्टर पोर्टल",
      doctorDesc: "ट्रायज कतार, AI SOAP नोट्स व क्लिनिक शेड्यूल",
      trust1Val: "3 भाषाएँ",
      trust1Lbl: "EN · தமிழ் · हिन्दी",
      trust2Val: "AI ट्रायज",
      trust2Lbl: "स्पष्ट गंभीरता स्तर",
      trust3Val: "त्वरित SOS",
      trust3Lbl: "108 / 112 सीधी पहुंच",
      capKicker: "क्लिनिकल क्षमताएं",
      capTitle: "मरीज़ों, डॉक्टरों और त्वरित आपातकाल के लिए निर्मित",
      capSub: "वॉइस-फर्स्ट बहुभाषी AI ट्रायज और समर्पित पोर्टल का एकीकृत अनुभव।",
      f1Title: "बहुभाषी वॉइस और चैट ट्रायज",
      f1Body: "हिन्दी, अंग्रेज़ी या तमिल में लक्षण बताएं और तुरंत सुरक्षित मार्गदर्शन व चेतावनी संकेत पाएं।",
      f2Title: "मरीज़ देखभाल और अपॉइंटमेंट",
      f2Body: "विशेषज्ञ डॉक्टर से अपॉइंटमेंट बुक करें, मेडिकल रिपोर्ट देखें और दवा रिमाइंडर सेट करें।",
      f3Title: "डॉक्टर AI कोपायलट",
      f3Body: "चिकित्सकों के लिए प्राथमिकता ट्रायज कतार, वाइटल सारांश और AI SOAP नोट जनरेटर।",
      howKicker: "यह कैसे काम करता है",
      howTitle: "लक्षण से सही देखभाल तक कुछ ही सेकंड में",
      s1Title: "लक्षण बोलें या लिखें",
      s1Body: "अपनी भाषा में वॉइस या टेक्स्ट से बताएं कि आप कैसा महसूस कर रहे हैं।",
      s2Title: "त्वरित जोखिम और रेड-फ्लैग जांच",
      s2Body: "MEDORA लक्षण की गंभीरता समझकर स्पष्ट अगले कदम सुझाता है।",
      s3Title: "तुरंत देखभाल से जुड़ें",
      s3Body: "सीधे डॉक्टर अपॉइंटमेंट बुक करें या आपात स्थिति में 108/112 से जुड़ें।"
    }
  };

  let assistant;

  function applyHomeLanguage(code, talk = false) {
    const lang = HOME_TEXT[code] ? code : "en";
    MEDORA_AI.applySharedHeader(lang);
    const t = HOME_TEXT[lang];
    Object.keys(t).forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.textContent = t[id];
    });
    const aiMeta = MEDORA_AI.I18N[lang];
    document.getElementById("assistantName").textContent = aiMeta.assistantName;
    document.getElementById("assistantSub").textContent = aiMeta.assistantSub;
    document.getElementById("orbTitle").textContent = aiMeta.orbTitle;

    if (assistant) {
      assistant.setLanguage(lang, talk);
    }
  }

  assistant = MEDORA_AI.createAssistantController({
    rootEl: document.getElementById("assistantCard"),
    feedEl: document.getElementById("chatFeed"),
    inputEl: document.getElementById("cmdInput"),
    formEl: document.getElementById("cmdForm"),
    micBtn: document.getElementById("micBtn"),
    speakBtn: document.getElementById("speakBtn"),
    muteBtn: document.getElementById("muteBtn"),
    clearBtn: document.getElementById("clearBtn"),
    settingsBtn: document.getElementById("settingsBtn"),
    orbEl: document.getElementById("aiOrb"),
    statusEl: document.getElementById("voiceStatus"),
    statePillEl: document.getElementById("statePill"),
    chipsEl: document.getElementById("quickChips"),
    onLanguageSwitch: (newLang, talk) => applyHomeLanguage(newLang, talk)
  });

  document.querySelectorAll(".lang").forEach((btn) => {
    btn.addEventListener("click", () => applyHomeLanguage(btn.dataset.lang, true));
  });

  document.getElementById("focusAiBtn").addEventListener("click", () => {
    const input = document.getElementById("cmdInput");
    document.getElementById("assistantCard").scrollIntoView({ behavior: "smooth", block: "center" });
    setTimeout(() => input.focus(), 250);
  });

  applyHomeLanguage(MEDORA_AI.getLang(), false);
})();

/* ===== medora AI Homepage & Google Assistant Voice Guide Controller ===== */
(function () {
  "use strict";

  const FALLBACK_HOME_TEXT = {
    en: {
      brandSub: "AI Healthcare Assistant",
      emergencyLabel: "EMERGENCY 108",
      bubbleText: "Hello! Welcome to medora  AI! I'm your AI healthcare assistant. How can I help you today?",
      selectLangTitle: "Select Your Language",
      roleQuestion: "Are you a Patient or Doctor?",
      patientText: "PATIENT",
      doctorText: "DOCTOR",
      voiceGuideLabel: "Voice Guide",
      voiceMicLabel: "Speak",
      stopSpeakLabel: "Listening...",
      voiceAskPlaceholder: 'Ask or say "Patient", "Doctor", "Fever"...',
      voiceAskSend: "Ask",
      voiceCaption: 'Tap Voice Guide for step-by-step instructions, or say "Patient" / "Doctor".',
      voiceWelcome:
        "Hello! Welcome to Medora AI! I'm your Google Assistant healthcare guide. " +
        "Step 1: Select your language — English, Tamil, or Hindi. " +
        "Step 2: Click Patient to open the Patient Dashboard, or click Doctor to open the Doctor Dashboard. " +
        "You can also tap Speak and say Patient or Doctor.",
      voiceNextStep:
        "Language set to English. Next step: tap Patient to check symptoms and book appointments, " +
        "or tap Doctor to open the clinician triage dashboard."
    },
    ta: {
      brandSub: "AI மருத்துவ உதவியாளர்",
      emergencyLabel: "அவசரம் 108",
      bubbleText: "வணக்கம்! மெடோரா (medora AI)-க்கு நல்வரவு! நான் உங்கள் AI மருத்துவ உதவியாளர். இன்று உங்களுக்கு எவ்வாறு உதவலாம்?",
      selectLangTitle: "உங்கள் மொழியைத் தேர்ந்தெடுக்கவும்",
      roleQuestion: "நீங்கள் நோயாளியா அல்லது மருத்துவரா?",
      patientText: "PATIENT · நோயாளி",
      doctorText: "DOCTOR · மருத்துவர்",
      voiceGuideLabel: "குரல் வழிகாட்டி",
      voiceMicLabel: "பேசுங்கள்",
      stopSpeakLabel: "கேட்கிறது...",
      voiceAskPlaceholder: '"Patient", "Doctor" அல்லது அறிகுறியை எழுதுங்கள்...',
      voiceAskSend: "கேள்",
      voiceCaption: 'வழிகாட்டுதலுக்கு குரல் வழிகாட்டியை அழுத்தவும், அல்லது "Patient" / "Doctor" எனக் கூறவும்.',
      voiceWelcome:
        "வணக்கம்! மெடோரா ஏஐ-க்கு நல்வரவு! நான் உங்கள் Google Assistant மருத்துவ உதவியாளர். " +
        "படி 1: ஆங்கிலம், தமிழ் அல்லது இந்தி மொழியைத் தேர்ந்தெடுக்கவும். " +
        "படி 2: நோயாளி பகுதிக்கு Patient பட்டனையும், மருத்துவர் பகுதிக்கு Doctor பட்டனையும் அழுத்தவும்.",
      voiceNextStep:
        "தமிழ் மொழி தேர்ந்தெடுக்கப்பட்டது. அடுத்த படி: அறிகுறிகள் மற்றும் முன்பதிவுக்கு Patient பட்டனை அழுத்தவும், " +
        "அல்லது மருத்துவர் பகுதிக்கு Doctor பட்டனை அழுத்தவும்."
    },
    hi: {
      brandSub: "AI स्वास्थ्य सहायक",
      emergencyLabel: "आपातकाल 108",
      bubbleText: "नमस्ते! मेदोरा (medora AI) में आपका स्वागत है! मैं आपका AI स्वास्थ्य सहायक हूँ। आज मैं आपकी क्या मदद कर सकता हूँ?",
      selectLangTitle: "अपनी भाषा चुनें",
      roleQuestion: "क्या आप मरीज़ हैं या डॉक्टर?",
      patientText: "PATIENT · मरीज़",
      doctorText: "DOCTOR · डॉक्टर",
      voiceGuideLabel: "वॉइस गाइड",
      voiceMicLabel: "बोलें",
      stopSpeakLabel: "सुन रहा है...",
      voiceAskPlaceholder: '"Patient", "Doctor" या लक्षण लिखें...',
      voiceAskSend: "पूछें",
      voiceCaption: 'कदम-दर-कदम निर्देश के लिए वॉइस गाइड दबाएं, या "Patient" / "Doctor" बोलें।',
      voiceWelcome:
        "नमस्ते! मेदोरा एआई में आपका स्वागत है! मैं आपका Google Assistant स्वास्थ्य गाइड हूँ। " +
        "चरण 1: अंग्रेज़ी, तमिल या हिन्दी भाषा चुनें। " +
        "चरण 2: मरीज़ डैशबोर्ड के लिए Patient या डॉक्टर डैशबोर्ड के लिए Doctor बटन दबाएं।",
      voiceNextStep:
        "हिन्दी भाषा चुनी गई है। अगला कदम: लक्षण जांच और अपॉइंटमेंट के लिए Patient दबाएं, " +
        "या डॉक्टर डैशबोर्ड के लिए Doctor बटन दबाएं।"
    }
  };

  let currentLang = MEDORA_GA ? MEDORA_GA.getLang() : "en";
  let currentData = { ...FALLBACK_HOME_TEXT[currentLang] || FALLBACK_HOME_TEXT.en };
  let recognition = null;
  let isListening = false;
  let hasSpokenWelcome = false;

  const bubbleEl = document.getElementById("speechBubble");
  const bubbleTextEl = document.getElementById("bubbleText");
  const voiceGuideBtn = document.getElementById("voiceGuideBtn");
  const voiceMicBtn = document.getElementById("voiceMicBtn");
  const voiceCaptionEl = document.getElementById("voiceCaption");
  const voiceAskForm = document.getElementById("voiceAskForm");
  const voiceAskInput = document.getElementById("voiceAskInput");
  const teddyTrigger = document.getElementById("teddyTrigger");

  function setSpeakingUI(active) {
    if (voiceGuideBtn) voiceGuideBtn.classList.toggle("speaking", active);
    if (bubbleEl) bubbleEl.classList.toggle("speaking", active);
  }

  function speakGuide(text, langCode, markWelcome = false) {
    if (!text) return;
    if (voiceCaptionEl) voiceCaptionEl.textContent = text;
    if (window.MEDORA_GA && typeof MEDORA_GA.speakText === "function") {
      MEDORA_GA.speakText(text, langCode, {
        onStart: () => {
          if (markWelcome) hasSpokenWelcome = true;
          setSpeakingUI(true);
        },
        onEnd: () => setSpeakingUI(false),
        onError: () => setSpeakingUI(false)
      });
    }
  }

  async function fetchBackendHomeConfig(lang) {
    if (!window.MEDORA_GA || !MEDORA_GA.apiFetch) return null;
    try {
      const res = await MEDORA_GA.apiFetch(`/api/home-config?lang=${encodeURIComponent(lang)}`);
      if (!res || !res.ok) return null;
      return await res.json();
    } catch (e) {
      return null;
    }
  }

  function renderText(lang, data) {
    const fallback = FALLBACK_HOME_TEXT[lang] || FALLBACK_HOME_TEXT.en;
    currentData = { ...fallback, ...(data || {}) };

    document.documentElement.lang = lang;
    const setText = (id, val) => {
      const el = document.getElementById(id);
      if (el && val !== undefined) el.textContent = val;
    };

    setText("brandSub", currentData.brandSub);
    setText("emergencyLabel", currentData.emergencyLabel);
    setText("bubbleText", currentData.bubbleText);
    setText("selectLangTitle", currentData.selectLangTitle);
    setText("roleQuestion", currentData.roleQuestion);
    setText("patientBtnText", currentData.patientText);
    setText("doctorBtnText", currentData.doctorText);
    setText("voiceGuideLabel", currentData.voiceGuideLabel);
    setText("voiceMicLabel", isListening ? currentData.stopSpeakLabel : currentData.voiceMicLabel);
    setText("voiceAskSend", currentData.voiceAskSend);
    setText("voiceCaption", currentData.voiceCaption);
    if (voiceAskInput) voiceAskInput.placeholder = currentData.voiceAskPlaceholder;

    document.querySelectorAll(".lang-pill").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.lang === lang);
    });
  }

  async function applyLanguage(code, speakStep = false) {
    const lang = FALLBACK_HOME_TEXT[code] ? code : "en";
    currentLang = lang;
    if (window.MEDORA_GA) MEDORA_GA.saveLang(lang);

    renderText(lang, null);

    if (speakStep) {
      hasSpokenWelcome = true;
      speakGuide(currentData.voiceNextStep || currentData.voiceWelcome, lang, true);
    }
  }

  async function handleVoiceTranscript(transcript) {
    const raw = (transcript || "").trim();
    const low = raw.toLowerCase();
    if (!raw) return;

    if (voiceCaptionEl) voiceCaptionEl.textContent = `Heard: "${raw}"`;

    if (low.includes("tamil") || low.includes("தமிழ்")) {
      await applyLanguage("ta", true);
    } else if (low.includes("hindi") || low.includes("हिन्दी") || low.includes("हिंदी")) {
      await applyLanguage("hi", true);
    } else if (low.includes("english")) {
      await applyLanguage("en", true);
    } else if (low.includes("patient") || low.includes("நோயாளி") || low.includes("मरीज़") || low.includes("मरीज")) {
      window.location.href = "patient.html";
    } else if (low.includes("doctor") || low.includes("மருத்துவர்") || low.includes("डॉक्टर")) {
      window.location.href = "doctor.html";
    } else if (low.includes("emergency") || low.includes("108") || low.includes("112")) {
      window.location.href = "emergency.html";
    } else {
      speakGuide(currentData.voiceWelcome, currentLang, true);
    }
  }

  function showMicFallback(msg) {
    if (voiceCaptionEl) voiceCaptionEl.textContent = msg;
    if (voiceAskInput) voiceAskInput.focus();
  }

  function toggleVoiceMic() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      showMicFallback('Voice input requires Chrome or Edge. Type "Patient", "Doctor", or a symptom in the box.');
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
    recognition.lang = (MEDORA_GA && MEDORA_GA.I18N[currentLang]) ? MEDORA_GA.I18N[currentLang].voiceLang : "en-IN";
    recognition.continuous = false;
    recognition.interimResults = true;

    recognition.onstart = () => {
      isListening = true;
      if (voiceMicBtn) voiceMicBtn.classList.add("listening");
      const lbl = document.getElementById("voiceMicLabel");
      if (lbl) lbl.textContent = currentData.stopSpeakLabel;
      if (voiceCaptionEl) voiceCaptionEl.textContent = 'Listening... say "Patient", "Doctor", or a language.';
    };

    recognition.onend = () => {
      isListening = false;
      if (voiceMicBtn) voiceMicBtn.classList.remove("listening");
      const lbl = document.getElementById("voiceMicLabel");
      if (lbl) lbl.textContent = currentData.voiceMicLabel;
    };

    recognition.onerror = (e) => {
      isListening = false;
      if (voiceMicBtn) voiceMicBtn.classList.remove("listening");
      const lbl = document.getElementById("voiceMicLabel");
      if (lbl) lbl.textContent = currentData.voiceMicLabel;

      if (e.error === "not-allowed" || e.error === "service-not-allowed") {
        showMicFallback('Microphone permission blocked. Allow mic access or type "Patient" / "Doctor" in the box.');
      } else if (e.error === "audio-capture") {
        showMicFallback('No microphone found. Type "Patient", "Doctor", or your question in the box.');
      } else if (e.error === "network") {
        showMicFallback('Browser voice recognition unavailable here. Type "Patient" / "Doctor" in the box.');
      } else if (e.error === "no-speech") {
        showMicFallback('No speech heard — tap Speak again or type in the box.');
      } else {
        showMicFallback(currentData.voiceCaption);
      }
    };

    recognition.onresult = (e) => {
      const res = e.results?.[e.results.length - 1];
      const transcript = res?.[0]?.transcript || "";
      if (res && res.isFinal) {
        handleVoiceTranscript(transcript);
      } else if (voiceCaptionEl && transcript) {
        voiceCaptionEl.textContent = `Listening: "${transcript}"...`;
      }
    };

    try {
      recognition.start();
    } catch (err) {
      isListening = false;
      showMicFallback('Could not start microphone here. Type "Patient" or "Doctor" in the box.');
    }
  }

  // Event bindings
  document.querySelectorAll(".lang-pill").forEach((btn) => {
    btn.addEventListener("click", () => applyLanguage(btn.dataset.lang, true));
  });

  document.getElementById("patientBtn").addEventListener("click", () => {
    window.location.href = "patient.html";
  });

  document.getElementById("doctorBtn").addEventListener("click", () => {
    window.location.href = "doctor.html";
  });

  if (voiceGuideBtn) {
    voiceGuideBtn.addEventListener("click", () => {
      hasSpokenWelcome = true;
      speakGuide(currentData.voiceWelcome, currentLang, true);
    });
  }

  if (teddyTrigger) {
    const playGreeting = () => {
      hasSpokenWelcome = true;
      speakGuide(currentData.voiceWelcome, currentLang, true);
    };
    teddyTrigger.addEventListener("click", playGreeting);
    teddyTrigger.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        playGreeting();
      }
    });
  }

  if (voiceMicBtn) {
    voiceMicBtn.addEventListener("click", toggleVoiceMic);
  }

  if (voiceAskForm) {
    voiceAskForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const val = voiceAskInput ? voiceAskInput.value.trim() : "";
      if (!val) return;
      voiceAskInput.value = "";
      hasSpokenWelcome = true;
      handleVoiceTranscript(val);
    });
  }

  function haversineKm(lat1, lon1, lat2, lon2) {
    const toRad = (deg) => (deg * Math.PI) / 180;
    const R = 6371;
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  async function findNearbyHospitalsWithGps() {
    const panel = document.getElementById("nearbyHospitalsPanel");
    const statusEl = document.getElementById("nearbyHospitalsStatus");
    const listEl = document.getElementById("nearbyHospitalsList");
    const mapsAllLink = document.getElementById("nearbyMapsAllLink");

    if (panel) panel.hidden = false;
    if (listEl) listEl.innerHTML = "";
    if (!navigator.geolocation) {
      if (statusEl) statusEl.textContent = "GPS geolocation is not supported by this browser.";
      return;
    }

    if (statusEl) statusEl.textContent = "Turning on GPS and locating nearby hospitals...";
    if (voiceCaptionEl) voiceCaptionEl.textContent = "Acquiring GPS location for nearby hospitals...";

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        const mapsUrl = `https://www.google.com/maps/search/hospitals/@${lat},${lng},14z`;
        if (mapsAllLink) mapsAllLink.href = mapsUrl;
        if (statusEl) {
          statusEl.textContent = `GPS active (${lat.toFixed(4)}, ${lng.toFixed(4)}) — searching hospitals within 5 km...`;
        }

        try {
          const query = `[out:json][timeout:10];(node["amenity"="hospital"](around:5000,${lat},${lng});way["amenity"="hospital"](around:5000,${lat},${lng}););out center 15;`;
          const res = await fetch("https://overpass-api.de/api/interpreter", {
            method: "POST",
            body: query
          });
          if (!res.ok) throw new Error("Overpass unavailable");
          const data = await res.json();
          const hospitals = (data.elements || [])
            .map((el) => {
              const hLat = el.lat ?? el.center?.lat;
              const hLng = el.lon ?? el.center?.lon;
              const name = el.tags?.name || "Hospital / Medical Center";
              if (hLat == null || hLng == null) return null;
              return {
                name,
                lat: hLat,
                lng: hLng,
                dist: haversineKm(lat, lng, hLat, hLng),
                phone: el.tags?.phone || el.tags?.["contact:phone"] || ""
              };
            })
            .filter(Boolean)
            .sort((a, b) => a.dist - b.dist)
            .slice(0, 10);

          if (statusEl) {
            statusEl.textContent = hospitals.length
              ? `GPS active (${lat.toFixed(4)}, ${lng.toFixed(4)}) — showing ${hospitals.length} nearby hospital(s):`
              : `GPS active (${lat.toFixed(4)}, ${lng.toFixed(4)}) — tap "Open in Google Maps" to view all hospitals nearby.`;
          }
          if (listEl) {
            listEl.innerHTML = "";
            hospitals.forEach((h) => {
              const row = document.createElement("div");
              row.style.cssText = "display:flex;justify-content:space-between;align-items:center;gap:10px;padding:8px 10px;border-radius:10px;background:#f8fafc;border:1px solid #e2e8f0;";
              row.innerHTML = `
                <div>
                  <strong style="font-size:0.88rem;color:#0f172a;"></strong>
                  <div style="font-size:0.78rem;color:#64748b;"></div>
                </div>
                <a class="pill" target="_blank" rel="noopener" style="font-size:0.75rem;padding:5px 10px;">Directions</a>
              `;
              row.querySelector("strong").textContent = h.name;
              row.querySelector("div > div").textContent = `${h.dist.toFixed(1)} km away${h.phone ? " · " + h.phone : ""}`;
              row.querySelector("a").href = `https://www.google.com/maps/dir/?api=1&destination=${h.lat},${h.lng}`;
              listEl.appendChild(row);
            });
          }
          speakGuide(`Found ${hospitals.length || "nearby"} hospitals using your GPS location.`, currentLang, true);
        } catch (_err) {
          if (statusEl) {
            statusEl.textContent = `GPS active (${lat.toFixed(4)}, ${lng.toFixed(4)}). Tap "Open in Google Maps" above to view all nearby hospitals.`;
          }
        }
      },
      () => {
        if (statusEl) {
          statusEl.textContent = "Could not access GPS. Please allow location permission in your browser, or tap Open in Google Maps.";
        }
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  const nearbyBtn = document.getElementById("nearbyHospitalsBtn");
  if (nearbyBtn) {
    nearbyBtn.addEventListener("click", () => {
      hasSpokenWelcome = true;
      findNearbyHospitalsWithGps();
    });
  }

  document.querySelectorAll(".quick-chip[data-query]").forEach((chip) => {
    chip.addEventListener("click", () => {
      const q = chip.dataset.query || "";
      if (!q) return;
      hasSpokenWelcome = true;
      handleVoiceTranscript(q);
    });
  });

  async function loadLiveSqlStats() {
    const pulsePill = document.getElementById("sqlPulsePill");
    const pulseText = document.getElementById("sqlPulseText");
    try {
      const apiBase =
        (window.location.protocol === "http:" || window.location.protocol === "https:") && window.location.port === "3000"
          ? ""
          : "http://127.0.0.1:3000";
      const res = await fetch(`${apiBase}/api/doctors`);
      if (!res.ok) throw new Error("offline");
      const data = await res.json();
      if (pulsePill) pulsePill.classList.add("online");
      if (pulseText) pulseText.textContent = "SQLite Live";
      const setTxt = (id, val) => {
        const el = document.getElementById(id);
        if (el) el.textContent = String(val ?? "0");
      };
      setTxt("statDoctors", (data.doctors || []).length);
    } catch (_e) {
      if (pulseText) pulseText.textContent = "Server Offline";
    }
  }
  loadLiveSqlStats();

  // Unlock welcome speech on first user gesture if browser blocks autoplay on load
  const unlockOnFirstGesture = (e) => {
    if (hasSpokenWelcome) return;
    if (e.target.closest("#patientBtn, #doctorBtn, #emergencyBtn, .lang-pill, #voiceGuideBtn, #voiceMicBtn, #voiceAskForm")) {
      return;
    }
    hasSpokenWelcome = true;
    speakGuide(currentData.voiceWelcome, currentLang, true);
  };
  document.addEventListener("pointerdown", unlockOnFirstGesture, { once: true });

  // Initialize language and attempt automatic Google Assistant welcome
  applyLanguage(currentLang, false).then(() => {
    setTimeout(() => {
      if (!hasSpokenWelcome && "speechSynthesis" in window) {
        speakGuide(currentData.voiceWelcome, currentLang, true);
      }
    }, 550);
  });
})();

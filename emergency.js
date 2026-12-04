/* ===== MEDORA Emergency SOS Page Logic ===== */
(function () {
  "use strict";

  const EMG_TEXT = {
    en: {
      emgTitle: "Emergency Rapid Response",
      emgSub: "Stay calm. If someone's life is in danger, call 108 or 112 immediately before anything else.",
      lbl108: "Ambulance (24/7 Free)",
      lbl112: "National Emergency",
      locTitle: "Location & Nearest Hospitals",
      shareLoc: "Share My GPS Location",
      nearHosp: "Find Nearest Hospitals",
      aidTitle: "Voice-Guided First Aid Protocols",
      dirTitle: "Emergency Helpline Directory"
    },
    ta: {
      emgTitle: "அவசர மருத்துவ உதவி",
      emgSub: "அமைதியாக இருங்கள். உயிருக்கு ஆபத்து என்றால் உடனே 108 அல்லது 112-ஐ அழைக்கவும்.",
      lbl108: "ஆம்புலன்ஸ் (24/7 இலவசம்)",
      lbl112: "தேசிய அவசர எண்",
      locTitle: "இருப்பிடம் & அருகிலுள்ள மருத்துவமனைகள்",
      shareLoc: "என் இருப்பிடத்தைப் பகிர்",
      nearHosp: "அருகிலுள்ள மருத்துவமனைகள்",
      aidTitle: "குரல் வழி முதலுதவி முறைகள்",
      dirTitle: "முக்கிய அவசர எண்கள்"
    },
    hi: {
      emgTitle: "आपातकालीन त्वरित सहायता",
      emgSub: "शांत रहें। यदि किसी की जान खतरे में है, तो तुरंत 108 या 112 पर कॉल करें।",
      lbl108: "एम्बुलेंस (24/7 निःशुल्क)",
      lbl112: "राष्ट्रीय आपातकाल",
      locTitle: "लोकेशन व नजदीकी अस्पताल",
      shareLoc: "मेरी GPS लोकेशन शेयर करें",
      nearHosp: "नजदीकी अस्पताल खोजें",
      aidTitle: "वॉइस-गाइडेड प्राथमिक उपचार",
      dirTitle: "आपातकालीन हेल्पलाइन नंबर"
    }
  };

  let drawerHandle;

  function applyEmgLang(code, talk = false) {
    const lang = EMG_TEXT[code] ? code : "en";
    MEDORA_GA.applySharedHeader(lang);
    const t = EMG_TEXT[lang];
    Object.keys(t).forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.textContent = t[id];
    });
    if (drawerHandle) drawerHandle.setLanguage(lang, talk);
  }

  drawerHandle = MEDORA_GA.mountFloatingAssistant((lang, talk) => applyEmgLang(lang, talk));

  document.querySelectorAll(".lang").forEach((btn) => {
    btn.addEventListener("click", () => applyEmgLang(btn.dataset.lang, true));
  });

  // Voice-guided first aid buttons
  document.querySelectorAll(".speak-aid").forEach((btn) => {
    btn.addEventListener("click", () => {
      MEDORA_GA.speakText(btn.dataset.aid, MEDORA_GA.getLang());
    });
  });

  // Geolocation sharing
  const out = document.getElementById("locOut");
  document.getElementById("shareLoc").addEventListener("click", () => {
    if (!navigator.geolocation) {
      out.textContent = "Geolocation is not supported by this browser.";
      return;
    }
    out.textContent = "Acquiring GPS coordinates...";
    navigator.geolocation.getCurrentPosition(
      (p) => {
        const link = `https://www.google.com/maps?q=${p.coords.latitude},${p.coords.longitude}`;
        out.innerHTML = `Location link: <a href="${link}" target="_blank" rel="noopener">${link}</a>`;
        fetch("/api/health").catch(() => null);
        if (navigator.share) {
          navigator.share({ title: "Emergency Location", text: "I need emergency help. My location:", url: link }).catch(() => {});
        } else if (navigator.clipboard) {
          navigator.clipboard.writeText(link).then(() => {
            out.innerHTML += " (copied to clipboard)";
          }).catch(() => {});
        }
      },
      () => {
        out.textContent = "Could not access GPS location. Please enable location permissions.";
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  });

  // Emergency Priority Appointment
  const emgForm = document.getElementById("emergencyApptForm");
  if (emgForm) {
    const apiBase =
      (window.location.protocol === "http:" || window.location.protocol === "https:") && window.location.port === "3000"
        ? ""
        : "http://127.0.0.1:3000";
    emgForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const errEl = document.getElementById("emgApptError");
      const okEl = document.getElementById("emgApptSuccess");
      const btn = document.getElementById("emgApptSubmit");
      if (errEl) errEl.textContent = "";
      if (okEl) okEl.textContent = "";
      if (btn) { btn.disabled = true; btn.textContent = "Prioritizing..."; }
      try {
        const headers = { "Content-Type": "application/json" };
        try {
          const tok = sessionStorage.getItem("medoraPatientToken");
          if (tok) headers.Authorization = `Bearer ${tok}`;
        } catch (_e) {}

        const res = await fetch(`${apiBase}/api/emergency/appointment`, {
          method: "POST",
          headers,
          body: JSON.stringify({
            patientName: document.getElementById("emgPatName").value.trim(),
            phone: document.getElementById("emgPatPhone").value.trim(),
            specialty: document.getElementById("emgSpecialty").value,
            symptom: document.getElementById("emgSymptom").value.trim()
          })
        });
        const data = await res.json();
        if (!res.ok) {
          if (errEl) errEl.textContent = data.error || "Could not book emergency appointment.";
          return;
        }
        const a = data.appointment;
        if (okEl) {
          okEl.textContent = `CONFIRMED PRIORITY (${a.priorityToken}): Assigned to ${a.doctorName} (${a.specialty}) — ${a.timeSlot}. You are prioritized ahead of all regular bookings.`;
        }
        emgForm.reset();
        if (window.MEDORA_GA) {
          MEDORA_GA.speakText(`Emergency priority appointment confirmed with ${a.doctorName}. Your priority token is ${a.priorityToken}.`, MEDORA_GA.getLang());
        }
      } catch (_err) {
        if (errEl) errEl.textContent = "Unable to connect to Express server.";
      } finally {
        if (btn) { btn.disabled = false; btn.textContent = "Book Priority Emergency Appointment Now"; }
      }
    });
  }

  applyEmgLang(MEDORA_GA.getLang(), false);
})();

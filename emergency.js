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
        if (window.MEDORA_SB && MEDORA_SB.isConfigured()) {
          MEDORA_SB.client.from("emergency_logs").insert({
            id: `SOS-${String(Date.now()).slice(-5)}`,
            latitude: p.coords.latitude,
            longitude: p.coords.longitude,
            maps_url: link
          }).then(() => {}).catch(() => {});
        }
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

  applyEmgLang(MEDORA_GA.getLang(), false);
})();

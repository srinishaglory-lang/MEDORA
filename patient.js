/* ===== MEDORA Patient Portal Logic ===== */
(function () {
  "use strict";

  const PORTAL_TEXT = {
    en: {
      pTitle: "Patient Care Portal",
      pSub: "AI symptom triage, appointment booking, medical records, and daily medication tracking.",
      openDrawerBtn: "Ask MEDORA AI",
      tabTriage: "AI Symptom Checker",
      tabAppts: "Book Appointment",
      tabRecords: "Medical Records",
      tabReminders: "Medicine Reminders"
    },
    ta: {
      pTitle: "நோயாளி பராமரிப்புப் பகுதி",
      pSub: "AI அறிகுறி பரிசோதனை, மருத்துவர் முன்பதிவு, மருத்துவ ஆவணங்கள் மற்றும் மருந்து நினைவூட்டல்.",
      openDrawerBtn: "MEDORA AI கேளுங்கள்",
      tabTriage: "AI அறிகுறி பரிசோதனை",
      tabAppts: "நேரம் முன்பதிவு",
      tabRecords: "மருத்துவ ஆவணங்கள்",
      tabReminders: "மருந்து நினைவூட்டல்"
    },
    hi: {
      pTitle: "मरीज़ देखभाल पोर्टल",
      pSub: "AI लक्षण जांच, डॉक्टर अपॉइंटमेंट, मेडिकल रिकॉर्ड और दैनिक दवा रिमाइंडर।",
      openDrawerBtn: "MEDORA AI से पूछें",
      tabTriage: "AI लक्षण जांच",
      tabAppts: "अपॉइंटमेंट बुक करें",
      tabRecords: "मेडिकल रिकॉर्ड",
      tabReminders: "दवा रिमाइंडर"
    }
  };

  let drawerHandle;

  function applyPortalLang(code, talk = false) {
    const lang = PORTAL_TEXT[code] ? code : "en";
    MEDORA_AI.applySharedHeader(lang);
    const t = PORTAL_TEXT[lang];
    Object.keys(t).forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.textContent = t[id];
    });
    if (drawerHandle) drawerHandle.setLanguage(lang, talk);
  }

  drawerHandle = MEDORA_AI.mountFloatingAssistant((lang, talk) => applyPortalLang(lang, talk));

  document.querySelectorAll(".lang").forEach((btn) => {
    btn.addEventListener("click", () => applyPortalLang(btn.dataset.lang, true));
  });

  document.getElementById("openDrawerBtn").addEventListener("click", () => {
    if (drawerHandle) drawerHandle.open();
  });

  /* ===== Tab Navigation + Hash Support ===== */
  function activateTab(tabName) {
    document.querySelectorAll(".tab-btn").forEach((b) =>
      b.classList.toggle("active", b.dataset.tab === tabName)
    );
    document.querySelectorAll(".tab-panel").forEach((p) =>
      p.classList.toggle("active", p.id === `panel-${tabName}`)
    );
  }

  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => activateTab(btn.dataset.tab));
  });

  if (window.location.hash) {
    const target = window.location.hash.replace("#", "");
    if (document.getElementById(`panel-${target}`)) {
      activateTab(target);
    }
  }

  /* ===== Structured AI Symptom Checker ===== */
  let lastTriageSummary = "";
  let lastPromptText = "";

  document.getElementById("symptomCheckForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const sym = document.getElementById("scPrimary").value;
    const dur = document.getElementById("scDuration").value;
    const sev = document.getElementById("scSeverity").value;
    const age = document.getElementById("scAgeGroup").value;
    const notes = document.getElementById("scNotes").value.trim();

    const badge = document.getElementById("scResultBadge");
    const out = document.getElementById("scOutput");

    let level = "Low / Self-Care";
    let cls = "badge low";
    let advice = "Monitor at home with rest and fluids. Book a routine consultation if symptoms do not improve within 48 hours.";

    if (sym === "chest pain" || sev === "severe") {
      level = sym === "chest pain" ? "Emergency (108)" : "Urgent Review";
      cls = "badge high";
      advice = sym === "chest pain"
        ? "Red-flag symptom detected. Call 108 / 112 immediately or open Emergency SOS. Do not exert yourself or drive."
        : "Because severity is marked Severe, please arrange an urgent same-day medical evaluation or visit Urgent Care.";
    } else if (sev === "moderate" || dur === "4 days" || dur === "1 week" || age !== "adult") {
      level = "Consult Doctor";
      cls = "badge medium";
      advice = "Recommended to schedule a physician consultation (video or in-clinic) today, especially considering duration or age group.";
    }

    badge.className = cls;
    badge.textContent = level;

    lastPromptText = `Symptom: ${sym}, Duration: ${dur}, Severity: ${sev}, Age group: ${age}${notes ? ", Notes: " + notes : ""}`;
    lastTriageSummary =
      `Urgency Classification: ${level}\n` +
      `Reported Profile: ${lastPromptText}\n\n` +
      `Clinical Guidance:\n• ${advice}\n` +
      `• Keep track of temperature, hydration, and any new warning signs.\n` +
      `• If you develop breathing trouble, confusion, or severe pain, seek emergency care immediately.`;

    out.textContent = lastTriageSummary;
  });

  document.getElementById("scVoiceBtn").addEventListener("click", () => {
    const text = lastTriageSummary || document.getElementById("scOutput").textContent;
    MEDORA_AI.speakText(text, MEDORA_AI.getLang());
  });

  document.getElementById("scSendToChatBtn").addEventListener("click", () => {
    if (drawerHandle) {
      drawerHandle.open();
      if (lastPromptText) drawerHandle.controller.ask(lastPromptText);
    }
  });

  /* ===== Appointments (Persisted in localStorage) ===== */
  const defaultAppts = [
    {
      id: "a1",
      doctor: "General Medicine — Dr. A. Kavitha",
      mode: "Video Tele-Consult",
      date: "2026-12-04",
      time: "11:30 AM",
      reason: "Annual preventive checkup & lab review"
    }
  ];

  function loadAppts() {
    try {
      const raw = localStorage.getItem("medoraAppts");
      return raw ? JSON.parse(raw) : defaultAppts;
    } catch (e) {
      return defaultAppts;
    }
  }
  function saveAppts(list) {
    try { localStorage.setItem("medoraAppts", JSON.stringify(list)); } catch (e) {}
  }

  function renderAppts() {
    const list = loadAppts();
    const wrap = document.getElementById("apptList");
    document.getElementById("apptCount").textContent = String(list.length);
    wrap.innerHTML = "";
    list.forEach((a) => {
      const row = document.createElement("div");
      row.className = "item-row";
      row.innerHTML = `
        <div class="item-main">
          <strong>${a.doctor}</strong>
          <span>${a.date} · ${a.time} · ${a.mode}</span>
          <span>${a.reason}</span>
        </div>
        <button type="button" class="pill" data-cancel="${a.id}">Cancel</button>
      `;
      row.querySelector("[data-cancel]").addEventListener("click", () => {
        const next = loadAppts().filter((x) => x.id !== a.id);
        saveAppts(next);
        renderAppts();
      });
      wrap.appendChild(row);
    });
    if (!list.length) {
      wrap.innerHTML = `<p style="color:var(--muted);font-size:0.9rem;">No upcoming appointments. Book one on the left.</p>`;
    }
  }

  const dateInput = document.getElementById("apptDate");
  if (dateInput) dateInput.value = "2026-12-05";

  document.getElementById("apptForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const list = loadAppts();
    list.unshift({
      id: "a" + Date.now(),
      doctor: document.getElementById("apptSpec").value,
      mode: document.getElementById("apptMode").value,
      date: document.getElementById("apptDate").value,
      time: document.getElementById("apptTime").value,
      reason: document.getElementById("apptReason").value.trim()
    });
    saveAppts(list);
    document.getElementById("apptReason").value = "";
    renderAppts();
  });

  /* ===== Medicine Reminders (Persisted in localStorage) ===== */
  const defaultMeds = [
    { id: "m1", name: "Metformin 500mg", time: "08:00 AM · After breakfast", taken: true },
    { id: "m2", name: "Cetirizine 10mg", time: "09:30 PM · Before sleep", taken: false },
    { id: "m3", name: "Vitamin D3 1000 IU", time: "01:00 PM · After lunch", taken: false }
  ];

  function loadMeds() {
    try {
      const raw = localStorage.getItem("medoraMeds");
      return raw ? JSON.parse(raw) : defaultMeds;
    } catch (e) {
      return defaultMeds;
    }
  }
  function saveMeds(list) {
    try { localStorage.setItem("medoraMeds", JSON.stringify(list)); } catch (e) {}
  }

  function renderMeds() {
    const list = loadMeds();
    const wrap = document.getElementById("medList");
    document.getElementById("medCount").textContent = String(list.length);
    const done = list.filter((m) => m.taken).length;
    document.getElementById("medDoneSub").textContent = `${done} of ${list.length} taken today`;
    wrap.innerHTML = "";
    list.forEach((m) => {
      const row = document.createElement("div");
      row.className = "item-row";
      row.innerHTML = `
        <div class="item-main">
          <strong>${m.name}</strong>
          <span>${m.time}</span>
        </div>
        <button type="button" class="pill ${m.taken ? "primary-pill" : ""}" data-toggle="${m.id}">
          ${m.taken ? "✓ Taken" : "Mark Taken"}
        </button>
      `;
      row.querySelector("[data-toggle]").addEventListener("click", () => {
        const next = loadMeds().map((x) => (x.id === m.id ? { ...x, taken: !x.taken } : x));
        saveMeds(next);
        renderMeds();
      });
      wrap.appendChild(row);
    });
  }

  document.getElementById("medForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const list = loadMeds();
    list.push({
      id: "m" + Date.now(),
      name: document.getElementById("medName").value.trim(),
      time: document.getElementById("medTime").value.trim(),
      taken: false
    });
    saveMeds(list);
    document.getElementById("medName").value = "";
    document.getElementById("medTime").value = "";
    renderMeds();
  });

  renderAppts();
  renderMeds();
  applyPortalLang(MEDORA_AI.getLang(), false);
})();

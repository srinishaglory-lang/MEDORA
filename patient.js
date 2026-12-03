/* ===== MEDORA Patient Portal Logic (Supabase Auth + PostgreSQL) ===== */
(function () {
  "use strict";

  const PORTAL_TEXT = {
    en: {
      patAuthBadge: "Patient Access",
      patAuthTitle: "Patient Sign In & Registration",
      patAuthSub: "Sign in with your Email / Patient ID or register a new patient account to manage symptoms, appointments, and records.",
      showPatientLoginBtn: "Patient Login",
      showPatientRegBtn: "New Registration",
      patLoginSubmit: "Sign In to Patient Portal",
      fillDemoPatientBtn: "Use Demo Patient (PT-1001)",
      patRegSubmit: "Register & Open Portal",
      pTitle: "Patient Care Portal",
      pSub: "Symptom triage, Google Assistant voice help, appointment booking, medical records, and medication tracking.",
      openDrawerBtn: "Ask Google Assistant",
      patientLogoutBtn: "Sign Out",
      tabTriage: "Symptom Checker",
      tabAppts: "Book Appointment",
      tabRecords: "Medical Records",
      tabReminders: "Medicine Reminders"
    },
    ta: {
      patAuthBadge: "நோயாளி அணுகல்",
      patAuthTitle: "நோயாளி உள்நுழைவு & பதிவு",
      patAuthSub: "உங்கள் Patient ID / மின்னஞ்சல் மூலம் உள்நுழையவும் அல்லது புதிய நோயாளி கணக்கை உருவாக்கவும்.",
      showPatientLoginBtn: "நோயாளி உள்நுழைவு",
      showPatientRegBtn: "புதிய பதிவு",
      patLoginSubmit: "உள்நுழைக",
      fillDemoPatientBtn: "Demo (PT-1001)",
      patRegSubmit: "பதிவு செய்து திறக்கவும்",
      pTitle: "நோயாளி பராமரிப்புப் பகுதி",
      pSub: "அறிகுறி பரிசோதனை, Google Assistant குரல் உதவி, மருத்துவர் முன்பதிவு, மருத்துவ ஆவணங்கள் மற்றும் மருந்து நினைவூட்டல்.",
      openDrawerBtn: "Google Assistant கேளுங்கள்",
      patientLogoutBtn: "வெளியேறு",
      tabTriage: "அறிகுறி பரிசோதனை",
      tabAppts: "நேரம் முன்பதிவு",
      tabRecords: "மருத்துவ ஆவணங்கள்",
      tabReminders: "மருந்து நினைவூட்டல்"
    },
    hi: {
      patAuthBadge: "मरीज़ प्रवेश",
      patAuthTitle: "मरीज़ साइन इन और पंजीकरण",
      patAuthSub: "अपनी Patient ID / ईमेल से साइन इन करें या नया मरीज़ खाता पंजीकृत करें।",
      showPatientLoginBtn: "मरीज़ लॉगिन",
      showPatientRegBtn: "नया पंजीकरण",
      patLoginSubmit: "मरीज़ पोर्टल में साइन इन करें",
      fillDemoPatientBtn: "डेमो मरीज़ (PT-1001)",
      patRegSubmit: "पंजीकरण करें और पोर्टल खोलें",
      pTitle: "मरीज़ देखभाल पोर्टल",
      pSub: "लक्षण जांच, Google Assistant वॉइस मदद, डॉक्टर अपॉइंटमेंट, मेडिकल रिकॉर्ड और दैनिक दवा रिमाइंडर।",
      openDrawerBtn: "Google Assistant से पूछें",
      patientLogoutBtn: "साइन आउट",
      tabTriage: "लक्षण जांच",
      tabAppts: "अपॉइंटमेंट बुक करें",
      tabRecords: "मेडिकल रिकॉर्ड",
      tabReminders: "दवा रिमाइंडर"
    }
  };

  let drawerHandle;
  let currentPatient = null;

  const authSection = document.getElementById("patientAuthSection");
  const dashSection = document.getElementById("patientDashboardSection");
  const showLoginBtn = document.getElementById("showPatientLoginBtn");
  const showRegBtn = document.getElementById("showPatientRegBtn");
  const loginForm = document.getElementById("patientLoginForm");
  const regForm = document.getElementById("patientRegisterForm");
  const loginErrorEl = document.getElementById("patLoginError");
  const loginSuccessEl = document.getElementById("patLoginSuccess");
  const regErrorEl = document.getElementById("patRegError");
  const regSuccessEl = document.getElementById("patRegSuccess");
  const loginSubmitBtn = document.getElementById("patLoginSubmit");
  const regSubmitBtn = document.getElementById("patRegSubmit");

  function setLoading(btn, isLoading, loadingText, defaultText) {
    if (!btn) return;
    btn.disabled = isLoading;
    btn.textContent = isLoading ? loadingText : defaultText;
  }

  function clearMessages() {
    if (loginErrorEl) loginErrorEl.textContent = "";
    if (loginSuccessEl) loginSuccessEl.textContent = "";
    if (regErrorEl) regErrorEl.textContent = "";
    if (regSuccessEl) regSuccessEl.textContent = "";
  }

  function switchAuthMode(mode) {
    const isLogin = mode === "login";
    loginForm.hidden = !isLogin;
    regForm.hidden = isLogin;
    showLoginBtn.classList.toggle("active", isLogin);
    showRegBtn.classList.toggle("active", !isLogin);
    showLoginBtn.setAttribute("aria-selected", String(isLogin));
    showRegBtn.setAttribute("aria-selected", String(!isLogin));
    clearMessages();
  }

  function showAuthGate(msg = "") {
    if (authSection) authSection.hidden = false;
    if (dashSection) dashSection.hidden = true;
    clearMessages();
    if (loginErrorEl && msg) loginErrorEl.textContent = msg;
  }

  async function unlockDashboard(patient, speakWelcome = false) {
    currentPatient = patient;
    if (authSection) authSection.hidden = true;
    if (dashSection) dashSection.hidden = false;
    clearMessages();

    const badge = document.getElementById("loggedPatientBadge");
    if (badge) {
      const parts = [patient.fullName, patient.patientId];
      if (patient.age) parts.push(`Age ${patient.age}`);
      if (patient.bloodGroup && patient.bloodGroup !== "Unknown") parts.push(patient.bloodGroup);
      badge.textContent = parts.join(" · ");
    }

    await Promise.all([renderAppts(), renderMeds(), renderRecords()]);

    if (speakWelcome && window.MEDORA_GA) {
      MEDORA_GA.speakText(
        `Welcome ${patient.fullName}. Your Patient Dashboard is ready. You can check symptoms, book appointments, or track medications.`,
        MEDORA_GA.getLang()
      );
    }
  }

  function applyPortalLang(code, talk = false) {
    const lang = PORTAL_TEXT[code] ? code : "en";
    MEDORA_GA.applySharedHeader(lang);
    const t = PORTAL_TEXT[lang];
    Object.keys(t).forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.textContent = t[id];
    });
    if (drawerHandle) drawerHandle.setLanguage(lang, talk);
  }

  drawerHandle = MEDORA_GA.mountFloatingAssistant((lang, talk) => applyPortalLang(lang, talk));

  document.querySelectorAll(".lang").forEach((btn) => {
    btn.addEventListener("click", () => applyPortalLang(btn.dataset.lang, true));
  });

  document.getElementById("openDrawerBtn").addEventListener("click", () => {
    if (drawerHandle) drawerHandle.open();
  });

  showLoginBtn.addEventListener("click", () => switchAuthMode("login"));
  showRegBtn.addEventListener("click", () => switchAuthMode("register"));

  document.getElementById("fillDemoPatientBtn").addEventListener("click", () => {
    document.getElementById("patLoginIdentifier").value = "PT-1001";
    document.getElementById("patLoginPassword").value = "patient123";
    clearMessages();
  });

  /* ===== Patient Login & Registration (Supabase Auth) ===== */
  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    clearMessages();
    const identifier = document.getElementById("patLoginIdentifier").value.trim();
    const password = document.getElementById("patLoginPassword").value;
    const defaultLabel = loginSubmitBtn ? loginSubmitBtn.textContent : "Sign In to Patient Portal";

    if (!identifier || !password) {
      loginErrorEl.textContent = "Please enter your Email / Patient ID and password.";
      return;
    }
    if (password.length < 6) {
      loginErrorEl.textContent = "Password must be at least 6 characters.";
      return;
    }

    setLoading(loginSubmitBtn, true, "Signing in...", defaultLabel);
    try {
      const result = await window.MEDORA_SB.loginPatient(identifier, password);
      if (loginSuccessEl) loginSuccessEl.textContent = "Sign in successful! Opening Patient Dashboard...";
      document.getElementById("patLoginPassword").value = "";
      await unlockDashboard(result.patient, true);
    } catch (err) {
      loginErrorEl.textContent = err?.message || "Invalid Email/Patient ID or password.";
    } finally {
      setLoading(loginSubmitBtn, false, "Signing in...", defaultLabel);
    }
  });

  regForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    clearMessages();
    const defaultLabel = regSubmitBtn ? regSubmitBtn.textContent : "Register & Open Portal";
    const payload = {
      fullName: document.getElementById("regFullName").value.trim(),
      email: document.getElementById("regEmail").value.trim(),
      phone: document.getElementById("regPhone").value.trim(),
      age: document.getElementById("regAge").value.trim(),
      gender: document.getElementById("regGender").value,
      bloodGroup: document.getElementById("regBloodGroup").value,
      password: document.getElementById("regPassword").value
    };

    if (!window.MEDORA_SB.isValidEmail(payload.email)) {
      regErrorEl.textContent = "Please enter a valid email address.";
      return;
    }
    if (!payload.password || payload.password.length < 6) {
      regErrorEl.textContent = "Password must be at least 6 characters.";
      return;
    }

    setLoading(regSubmitBtn, true, "Creating account...", defaultLabel);
    try {
      const result = await window.MEDORA_SB.registerPatient(payload);
      if (result.needsEmailConfirmation) {
        if (regSuccessEl) regSuccessEl.textContent = result.message;
        regForm.reset();
        return;
      }
      if (regSuccessEl) regSuccessEl.textContent = `Registered as ${result.patient.patientId}! Opening dashboard...`;
      regForm.reset();
      await unlockDashboard(result.patient, true);
    } catch (err) {
      regErrorEl.textContent = err?.message || "Registration failed. Please check your details.";
    } finally {
      setLoading(regSubmitBtn, false, "Creating account...", defaultLabel);
    }
  });

  document.getElementById("patientLogoutBtn").addEventListener("click", async () => {
    await window.MEDORA_SB.logout();
    currentPatient = null;
    switchAuthMode("login");
    showAuthGate("");
  });

  /* ===== Tab Navigation + Hash Support ===== */
  function activateTab(tabName) {
    document.querySelectorAll(".tab-btn[data-tab]").forEach((b) =>
      b.classList.toggle("active", b.dataset.tab === tabName)
    );
    document.querySelectorAll(".tab-panel").forEach((p) =>
      p.classList.toggle("active", p.id === `panel-${tabName}`)
    );
  }

  document.querySelectorAll(".tab-btn[data-tab]").forEach((btn) => {
    btn.addEventListener("click", () => activateTab(btn.dataset.tab));
  });

  if (window.location.hash) {
    const target = window.location.hash.replace("#", "");
    if (document.getElementById(`panel-${target}`)) {
      activateTab(target);
    }
  }

  /* ===== Structured AI Symptom Checker (Supabase PostgreSQL) ===== */
  let lastTriageSummary = "";
  let lastPromptText = "";

  document.getElementById("symptomCheckForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const sym = document.getElementById("scPrimary").value;
    const dur = document.getElementById("scDuration").value;
    const sev = document.getElementById("scSeverity").value;
    const ageGroup = document.getElementById("scAgeGroup").value;
    const condition = (document.getElementById("scCondition")?.value || "none").toLowerCase();
    const exactAge = Number(document.getElementById("scExactAge")?.value || currentPatient?.age || 35);
    const notes = document.getElementById("scNotes").value.trim();

    const mlMessage = notes || `I have ${sym} for ${dur} with ${sev} severity.`;

    let level = "ROUTINE";
    let cls = "badge medium";
    let priority = "low";
    let priorityLabel = "Routine";
    let advice = "Monitor at home with rest and fluids. Book a routine consultation if symptoms do not improve within 48 hours.";
    let mlDetails = "";

    // Try FastAPI ML Triage Classifier first
    const apiCandidates = window.location.port === "8001"
      ? ["/api/ml-triage"]
      : ["http://127.0.0.1:8001/api/ml-triage", "/api/ml-triage"];

    let mlResult = null;
    for (const url of apiCandidates) {
      try {
        const res = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message: mlMessage, condition, age: exactAge })
        });
        if (res.ok) {
          mlResult = await res.json();
          break;
        }
      } catch (err) {}
    }

    if (mlResult && mlResult.label) {
      level = mlResult.label;
      advice = mlResult.recommendation || advice;
      if (level === "EMERGENCY") {
        cls = "badge high";
        priority = "high";
        priorityLabel = "Urgent";
      } else if (level === "URGENT") {
        cls = "badge high";
        priority = "medium";
        priorityLabel = "Moderate";
      } else if (level === "ROUTINE") {
        cls = "badge medium";
        priority = "low";
        priorityLabel = "Routine";
      } else {
        cls = "badge low";
        priority = "low";
        priorityLabel = "Routine";
      }
      mlDetails =
        `Model Confidence: ${mlResult.confidence}% (${condition}, age ${exactAge})\n` +
        `Note: ${mlResult.disclaimer}\n\n`;
    } else {
      if (sym === "chest pain" || sev === "severe") {
        level = sym === "chest pain" ? "EMERGENCY" : "URGENT";
        cls = "badge high";
        priority = "high";
        priorityLabel = "Urgent";
        advice = sym === "chest pain"
          ? "Red-flag symptom detected. Call 108 / 112 immediately or open Emergency SOS. Do not exert yourself or drive."
          : "Because severity is marked Severe, please arrange an urgent same-day medical evaluation or visit Urgent Care.";
      } else if (sev === "moderate" || dur === "4 days" || dur === "1 week" || ageGroup !== "adult") {
        level = "URGENT";
        cls = "badge medium";
        priority = "medium";
        priorityLabel = "Moderate";
        advice = "Recommended to schedule a physician consultation (video or in-clinic) today, especially considering duration or age group.";
      } else {
        level = "SELF-CARE";
        cls = "badge low";
      }
    }

    lastPromptText = `Symptom: ${sym}, Condition: ${condition}, Age: ${exactAge}, Message: ${mlMessage}`;
    lastTriageSummary =
      `Urgency Classification: ${level}\n` +
      mlDetails +
      `Reported Profile: ${lastPromptText}\n\n` +
      `Clinical Guidance:\n• ${advice}\n` +
      `• Triage assistant only — a human doctor makes the final clinical decision.`;

    const badge = document.getElementById("scResultBadge");
    badge.className = cls;
    badge.textContent = level;
    document.getElementById("scOutput").textContent = lastTriageSummary;

    if (currentPatient && window.MEDORA_SB.isConfigured()) {
      const sb = window.MEDORA_SB.client;
      const queueId = `P-${String(Date.now()).slice(-5)}`;
      await sb.from("triage_queue").insert({
        id: queueId,
        patient_id: currentPatient.id,
        name: `${currentPatient.fullName} (${currentPatient.patientId})`,
        priority,
        priority_label: priorityLabel,
        complaint: `${sym} · ${dur} · ${sev}${notes ? ` (${notes})` : ""}`,
        vitals: "Patient-reported intake · Pending clinic vitals",
        triage_summary: advice,
        status: "Waiting"
      });
      await sb.from("medical_records").insert({
        id: `rec-${Date.now()}`,
        patient_id: currentPatient.id,
        title: `AI Triage Check: ${sym} (${level})`,
        summary: `${lastPromptText} · ${advice}`,
        status_label: level,
        badge_cls: priority
      });
      await renderRecords();
    }
  });

  document.getElementById("scVoiceBtn").addEventListener("click", () => {
    const text = lastTriageSummary || document.getElementById("scOutput").textContent;
    MEDORA_GA.speakText(text, MEDORA_GA.getLang());
  });

  document.getElementById("scSendToChatBtn").addEventListener("click", () => {
    if (drawerHandle) {
      drawerHandle.open();
      if (lastPromptText) drawerHandle.controller.ask(lastPromptText);
    }
  });

  const scBookBtn = document.getElementById("scBookDocBtn");
  if (scBookBtn) {
    scBookBtn.addEventListener("click", () => {
      const sym = document.getElementById("scPrimary").value;
      const sev = document.getElementById("scSeverity").value;
      const reasonEl = document.getElementById("apptReason");
      if (reasonEl && !reasonEl.value.trim()) {
        reasonEl.value = `Triage follow-up: ${sym} (${sev})`;
      }
      activateTab("appointments");
    });
  }

  /* ===== Appointments (Supabase PostgreSQL) ===== */
  async function renderAppts() {
    const wrap = document.getElementById("apptList");
    if (!currentPatient || !window.MEDORA_SB.isConfigured()) return;
    const { data, error } = await window.MEDORA_SB.client
      .from("appointments")
      .select("*")
      .eq("patient_id", currentPatient.id)
      .order("created_at", { ascending: false });
    const list = error ? [] : (data || []);
    document.getElementById("apptCount").textContent = String(list.length);
    wrap.innerHTML = "";
    list.forEach((a) => {
      const row = document.createElement("div");
      row.className = "item-row";
      const statusText = a.status || "Scheduled";
      const statusCls = statusText === "Completed" ? "low" : (statusText === "Confirmed" ? "info" : "medium");
      row.innerHTML = `
        <div class="item-main">
          <strong></strong>
          <span></span>
          <span></span>
        </div>
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
          <span class="badge ${statusCls}"></span>
          <button type="button" class="pill">Cancel</button>
        </div>
      `;
      row.querySelector("strong").textContent = a.doctor;
      const spans = row.querySelectorAll(".item-main span");
      spans[0].textContent = `${a.date} · ${a.time} · ${a.mode}`;
      spans[1].textContent = a.reason;
      row.querySelector(".badge").textContent = statusText;
      row.querySelector("button").addEventListener("click", async () => {
        await window.MEDORA_SB.client
          .from("appointments")
          .delete()
          .eq("id", a.id)
          .eq("patient_id", currentPatient.id);
        await renderAppts();
      });
      wrap.appendChild(row);
    });
    if (!list.length) {
      wrap.innerHTML = `<p style="color:var(--muted);font-size:0.9rem;">No upcoming appointments. Book one on the left.</p>`;
    }
  }

  const dateInput = document.getElementById("apptDate");
  if (dateInput) dateInput.value = "2026-12-05";

  document.getElementById("apptForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!currentPatient || !window.MEDORA_SB.isConfigured()) return;
    await window.MEDORA_SB.client.from("appointments").insert({
      id: `a${Date.now()}`,
      patient_id: currentPatient.id,
      doctor: document.getElementById("apptSpec").value,
      mode: document.getElementById("apptMode").value,
      date: document.getElementById("apptDate").value,
      time: document.getElementById("apptTime").value,
      reason: document.getElementById("apptReason").value.trim(),
      status: "Scheduled"
    });
    document.getElementById("apptReason").value = "";
    await renderAppts();
  });

  /* ===== Medical Records (Supabase PostgreSQL) ===== */
  async function renderRecords() {
    const wrap = document.getElementById("recordsList");
    const countEl = document.getElementById("recordsCount");
    if (!wrap || !currentPatient || !window.MEDORA_SB.isConfigured()) return;

    const { data, error } = await window.MEDORA_SB.client
      .from("medical_records")
      .select("*")
      .eq("patient_id", currentPatient.id)
      .order("created_at", { ascending: false });
    const records = error ? [] : (data || []);

    if (countEl) countEl.textContent = String(records.length);
    wrap.innerHTML = "";
    records.forEach((r) => {
      const row = document.createElement("div");
      row.className = "item-row";
      row.innerHTML = `
        <div class="item-main">
          <strong></strong>
          <span></span>
        </div>
        <span class="badge ${r.badge_cls || "info"}"></span>
      `;
      row.querySelector("strong").textContent = r.title;
      row.querySelector("span").textContent = r.summary;
      row.querySelector(".badge").textContent = r.status_label;
      wrap.appendChild(row);
    });
    if (!records.length) {
      wrap.innerHTML = `<p style="color:var(--muted);font-size:0.9rem;">No records yet. Run a Symptom Check or schedule a visit to build your health record.</p>`;
    }
  }

  /* ===== Medicine Reminders (Supabase PostgreSQL) ===== */
  async function renderMeds() {
    const wrap = document.getElementById("medList");
    if (!currentPatient || !window.MEDORA_SB.isConfigured()) return;
    const { data, error } = await window.MEDORA_SB.client
      .from("medications")
      .select("*")
      .eq("patient_id", currentPatient.id)
      .order("created_at", { ascending: true });
    const list = error ? [] : (data || []);
    document.getElementById("medCount").textContent = String(list.length);
    const done = list.filter((m) => m.taken).length;
    document.getElementById("medDoneSub").textContent = `${done} of ${list.length} taken today`;
    wrap.innerHTML = "";
    list.forEach((m) => {
      const row = document.createElement("div");
      row.className = "item-row";
      row.innerHTML = `
        <div class="item-main">
          <strong></strong>
          <span></span>
        </div>
        <div class="med-actions">
          <button type="button" class="pill toggle-med-btn ${m.taken ? "primary-pill" : ""}">
            ${m.taken ? "✓ Taken" : "Mark Taken"}
          </button>
          <button type="button" class="pill pill-danger delete-med-btn" title="Remove reminder">Remove</button>
        </div>
      `;
      row.querySelector("strong").textContent = m.name;
      row.querySelector("span").textContent = m.time;
      row.querySelector(".toggle-med-btn").addEventListener("click", async () => {
        await window.MEDORA_SB.client
          .from("medications")
          .update({ taken: !m.taken })
          .eq("id", m.id)
          .eq("patient_id", currentPatient.id);
        await renderMeds();
      });
      row.querySelector(".delete-med-btn").addEventListener("click", async () => {
        await window.MEDORA_SB.client
          .from("medications")
          .delete()
          .eq("id", m.id)
          .eq("patient_id", currentPatient.id);
        await renderMeds();
      });
      wrap.appendChild(row);
    });
    if (!list.length) {
      wrap.innerHTML = `<p style="color:var(--muted);font-size:0.9rem;">No medication reminders added yet. Add one on the right.</p>`;
    }
  }

  document.getElementById("medForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!currentPatient || !window.MEDORA_SB.isConfigured()) return;
    await window.MEDORA_SB.client.from("medications").insert({
      id: `m${Date.now()}`,
      patient_id: currentPatient.id,
      name: document.getElementById("medName").value.trim(),
      time: document.getElementById("medTime").value.trim(),
      taken: false
    });
    document.getElementById("medName").value = "";
    document.getElementById("medTime").value = "";
    await renderMeds();
  });

  (async () => {
    applyPortalLang(MEDORA_GA.getLang(), false);
    const patient = await window.MEDORA_SB.getCurrentPatientSession();
    if (patient) {
      await unlockDashboard(patient, false);
      return;
    }
    showAuthGate("");
  })();
})();

/* ===== MEDORA Doctor Portal Logic (Supabase Auth + PostgreSQL) ===== */
(function () {
  "use strict";

  const DOC_TEXT = {
    en: {
      docLoginBadge: "Clinician Verification",
      docLoginTitle: "Doctor Portal Sign In",
      docLoginSub: "Enter your Doctor Email / Login ID and password, or register a new clinician account.",
      docLoginIdLabel: "Doctor Email or Login ID",
      docPasscodeLabel: "Password",
      docLoginSubmit: "Sign In to Doctor Portal",
      fillDemoDocBtn: "Use Demo ID (DR-101)",
      dTitle: "Clinician Triage & Google Assistant",
      dSub: "Prioritized patient queue, vitals alerts, SOAP documentation, and Google Assistant voice support.",
      openDrawerBtn: "Open Google Assistant",
      docLogoutBtn: "Sign Out"
    },
    ta: {
      docLoginBadge: "மருத்துவர் சரிபார்ப்பு",
      docLoginTitle: "மருத்துவர் உள்நுழைவு",
      docLoginSub: "உங்கள் மருத்துவர் மின்னஞ்சல் / Login ID மற்றும் கடவுச்சொல்லை உள்ளிடவும்.",
      docLoginIdLabel: "மருத்துவர் மின்னஞ்சல் / Login ID",
      docPasscodeLabel: "கடவுச்சொல்",
      docLoginSubmit: "மருத்துவர் பகுதிக்குள் செல்",
      fillDemoDocBtn: "Demo ID (DR-101)",
      dTitle: "மருத்துவர் பணிப்பகுதி & Google Assistant",
      dSub: "நோயாளி முன்னுரிமைப் பட்டியல், உயிர் அளவுகள் மற்றும் SOAP குறிப்பு உருவாக்கி.",
      openDrawerBtn: "Google Assistant திற",
      docLogoutBtn: "வெளியேறு"
    },
    hi: {
      docLoginBadge: "डॉक्टर सत्यापन",
      docLoginTitle: "डॉक्टर पोर्टल साइन इन",
      docLoginSub: "मरीज़ ट्रायज कतार और SOAP नोट्स देखने के लिए अपना ईमेल / Login ID और पासवर्ड दर्ज करें।",
      docLoginIdLabel: "डॉक्टर ईमेल या Login ID",
      docPasscodeLabel: "पासवर्ड",
      docLoginSubmit: "डॉक्टर पोर्टल में प्रवेश करें",
      fillDemoDocBtn: "डेमो ID भरें (DR-101)",
      dTitle: "डॉक्टर ट्रायज व Google Assistant",
      dSub: "प्राथमिकता के अनुसार मरीज़ कतार, वाइटल्स अलर्ट और SOAP नोट जनरेटर।",
      openDrawerBtn: "Google Assistant खोलें",
      docLogoutBtn: "साइन आउट"
    }
  };

  let drawerHandle;
  let currentDoctor = null;

  const loginSection = document.getElementById("doctorLoginSection");
  const dashSection = document.getElementById("doctorDashboardSection");
  const showLoginBtn = document.getElementById("showDoctorLoginBtn");
  const showRegBtn = document.getElementById("showDoctorRegBtn");
  const loginForm = document.getElementById("doctorLoginForm");
  const regForm = document.getElementById("doctorRegisterForm");
  const loginIdInput = document.getElementById("docLoginId");
  const passcodeInput = document.getElementById("docPasscode");
  const loginErrorEl = document.getElementById("docLoginError");
  const loginSuccessEl = document.getElementById("docLoginSuccess");
  const regErrorEl = document.getElementById("docRegError");
  const regSuccessEl = document.getElementById("docRegSuccess");
  const loginSubmitBtn = document.getElementById("docLoginSubmit");
  const regSubmitBtn = document.getElementById("docRegSubmit");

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
    if (loginForm) loginForm.hidden = !isLogin;
    if (regForm) regForm.hidden = isLogin;
    if (showLoginBtn) {
      showLoginBtn.classList.toggle("active", isLogin);
      showLoginBtn.setAttribute("aria-selected", String(isLogin));
    }
    if (showRegBtn) {
      showRegBtn.classList.toggle("active", !isLogin);
      showRegBtn.setAttribute("aria-selected", String(!isLogin));
    }
    clearMessages();
  }

  function applyDocLang(code, talk = false) {
    const lang = DOC_TEXT[code] ? code : "en";
    MEDORA_GA.applySharedHeader(lang);
    const t = DOC_TEXT[lang];
    Object.keys(t).forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.textContent = t[id];
    });
    if (drawerHandle) drawerHandle.setLanguage(lang, talk);
  }

  drawerHandle = MEDORA_GA.mountFloatingAssistant((lang, talk) => applyDocLang(lang, talk));

  document.querySelectorAll(".topbar .lang").forEach((btn) => {
    btn.addEventListener("click", () => applyDocLang(btn.dataset.lang, true));
  });

  document.getElementById("openDrawerBtn").addEventListener("click", () => {
    if (drawerHandle) drawerHandle.open();
  });

  if (showLoginBtn) showLoginBtn.addEventListener("click", () => switchAuthMode("login"));
  if (showRegBtn) showRegBtn.addEventListener("click", () => switchAuthMode("register"));

  /* ===== Triage Queue Data ===== */
  let patients = [];
  let selectedId = "";
  let activeFilter = "all";
  let doneCount = 0;

  function showLoginGate(msg = "") {
    if (loginSection) loginSection.hidden = false;
    if (dashSection) dashSection.hidden = true;
    clearMessages();
    if (loginErrorEl && msg) loginErrorEl.textContent = msg;
    if (loginIdInput) loginIdInput.focus();
  }

  async function unlockDashboard(doctor, speakWelcome = false) {
    currentDoctor = doctor;
    if (loginSection) loginSection.hidden = true;
    if (dashSection) dashSection.hidden = false;
    clearMessages();

    const badge = document.getElementById("loggedDoctorBadge");
    if (badge) badge.textContent = `${doctor.name} (${doctor.loginId})`;
    const specSub = document.getElementById("docOnCallSub");
    if (specSub) specSub.textContent = `${doctor.specialty} & Triage`;

    await syncQueueFromServer();
    renderQueue();
    await loadSelectedPatient();
    await Promise.all([syncDoctorAppointments(), syncEmergencyAlerts()]);

    if (speakWelcome && window.MEDORA_GA) {
      MEDORA_GA.speakText(
        `Welcome ${doctor.name}. Your clinician triage dashboard is ready.`,
        MEDORA_GA.getLang()
      );
    }
  }

  async function syncQueueFromServer() {
    if (!window.MEDORA_SB.isConfigured()) return;
    const { data, error } = await window.MEDORA_SB.client
      .from("triage_queue")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) return;
    patients = (data || []).map((r) => ({
      id: r.id,
      name: r.name,
      priority: r.priority,
      priorityLabel: r.priority_label,
      complaint: r.complaint,
      vitals: r.vitals,
      triageSummary: r.triage_summary,
      status: r.status,
      examFindings: r.exam_findings || "",
      soapNote: r.soap_note || ""
    }));
    if (patients.length && !patients.some((p) => p.id === selectedId)) {
      selectedId = patients[0].id;
    }
    doneCount = patients.filter((p) => p.status === "Completed").length;
  }

  async function syncDoctorAppointments() {
    const wrap = document.getElementById("docApptsList");
    const countEl = document.getElementById("docApptCount");
    if (!wrap || !window.MEDORA_SB.isConfigured()) return;
    const { data, error } = await window.MEDORA_SB.client
      .from("appointments")
      .select("*, patients(full_name, patient_id)")
      .order("created_at", { ascending: false });
    if (error) return;
    const appts = data || [];
    if (countEl) countEl.textContent = String(appts.length);
    wrap.innerHTML = "";
    appts.forEach((a) => {
      const statusText = a.status || "Scheduled";
      const statusCls = statusText === "Completed" ? "low" : (statusText === "Confirmed" ? "info" : "medium");
      const patientName = a.patients?.full_name || a.patients?.patient_id || "Patient";
      const row = document.createElement("div");
      row.className = "item-row";
      row.innerHTML = `
        <div class="item-main">
          <strong></strong>
          <span></span>
          <span></span>
        </div>
        <div class="med-actions">
          <span class="badge ${statusCls}"></span>
          ${statusText === "Scheduled" ? '<button type="button" class="pill confirm-appt-btn">Confirm</button>' : ""}
          ${statusText !== "Completed" ? '<button type="button" class="pill primary-pill complete-appt-btn">Complete</button>' : ""}
        </div>
      `;
      row.querySelector("strong").textContent = `${patientName} · ${a.doctor}`;
      const spans = row.querySelectorAll(".item-main span");
      spans[0].textContent = `${a.date} · ${a.time} · ${a.mode}`;
      spans[1].textContent = a.reason;
      row.querySelector(".badge").textContent = statusText;
      const confirmBtn = row.querySelector(".confirm-appt-btn");
      if (confirmBtn) {
        confirmBtn.addEventListener("click", async () => {
          await window.MEDORA_SB.client
            .from("appointments")
            .update({ status: "Confirmed", doctor_id: currentDoctor?.id || null })
            .eq("id", a.id);
          await syncDoctorAppointments();
        });
      }
      const completeBtn = row.querySelector(".complete-appt-btn");
      if (completeBtn) {
        completeBtn.addEventListener("click", async () => {
          await window.MEDORA_SB.client
            .from("appointments")
            .update({ status: "Completed", doctor_id: currentDoctor?.id || null })
            .eq("id", a.id);
          await syncDoctorAppointments();
        });
      }
      wrap.appendChild(row);
    });
    if (!appts.length) {
      wrap.innerHTML = `<p style="color:var(--muted);font-size:0.9rem;">No patient appointments scheduled yet.</p>`;
    }
  }

  async function syncEmergencyAlerts() {
    const wrap = document.getElementById("docSosList");
    const countEl = document.getElementById("docSosCount");
    if (!wrap || !window.MEDORA_SB.isConfigured()) return;
    const { data, error } = await window.MEDORA_SB.client
      .from("emergency_logs")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(20);
    if (error) return;
    const alerts = data || [];
    if (countEl) countEl.textContent = String(alerts.length);
    wrap.innerHTML = "";
    alerts.forEach((s) => {
      const row = document.createElement("div");
      row.className = "item-row";
      const coords = (s.latitude != null && s.longitude != null)
        ? `GPS: ${Number(s.latitude).toFixed(4)}, ${Number(s.longitude).toFixed(4)}`
        : "GPS location shared";
      row.innerHTML = `
        <div class="item-main">
          <strong></strong>
          <span></span>
        </div>
        <a class="pill sos" target="_blank" rel="noopener">Open Map</a>
      `;
      row.querySelector("strong").textContent = `${s.id} · ${s.created_at}`;
      row.querySelector("span").textContent = coords;
      row.querySelector("a").href = s.maps_url || "https://www.google.com/maps";
      wrap.appendChild(row);
    });
    if (!alerts.length) {
      wrap.innerHTML = `<p style="color:var(--muted);font-size:0.9rem;">No active Emergency SOS alerts logged.</p>`;
    }
  }

  function renderQueue() {
    const wrap = document.getElementById("triageQueueList");
    const waiting = patients.filter((p) => p.status === "Waiting").length;
    document.getElementById("queueWaitingCount").textContent = String(waiting);
    document.getElementById("queueDoneCount").textContent = String(doneCount);

    wrap.innerHTML = "";
    const filtered = patients.filter((p) => activeFilter === "all" || p.priority === activeFilter);
    filtered.forEach((p) => {
      const row = document.createElement("div");
      row.className = `item-row${p.id === selectedId ? " selected" : ""}`;
      row.style.cursor = "pointer";
      row.innerHTML = `
        <div class="item-main">
          <strong></strong>
          <span></span>
          <span style="color:var(--blue-d);font-weight:600;"></span>
        </div>
        <div style="display:flex;flex-direction:column;align-items:flex-end;gap:6px;">
          <span class="badge ${p.priority}"></span>
          <span style="font-size:0.74rem;font-weight:700;color:var(--muted);"></span>
        </div>
      `;
      row.querySelector("strong").textContent = `${p.name} (${p.id})`;
      const leftSpans = row.querySelectorAll(".item-main span");
      leftSpans[0].textContent = p.complaint;
      leftSpans[1].textContent = p.vitals;
      row.querySelector(".badge").textContent = p.priorityLabel;
      row.querySelectorAll("div > span")[1].textContent = p.status;

      row.addEventListener("click", () => {
        selectedId = p.id;
        const findingsEl = document.getElementById("soapFindings");
        if (findingsEl) findingsEl.value = p.examFindings || "";
        loadSelectedPatient();
        renderQueue();
      });
      wrap.appendChild(row);
    });
    if (!filtered.length) {
      wrap.innerHTML = `<p style="color:var(--muted);font-size:0.9rem;">No triage entries in queue yet.</p>`;
    }
  }

  function generateSoapDraft(p, extraExam) {
    const exam = extraExam || "Pending focused physical examination.";
    return (
      `PATIENT: ${p.name} (${p.id}) | PRIORITY: ${p.priorityLabel.toUpperCase()}\n\n` +
      `S (Subjective):\n• Chief Complaint: ${p.complaint}\n\n` +
      `O (Objective):\n• Vitals: ${p.vitals}\n• Exam Notes: ${exam}\n\n` +
      `A (Assessment):\n• Clinical Triage Impression: ${p.triageSummary}\n\n` +
      `P (Plan):\n• Confirm differential with targeted diagnostics as indicated.\n• Discuss red-flag return precautions and schedule follow-up.`
    );
  }

  async function loadSelectedPatient(saveToDb = false) {
    const p = patients.find((x) => x.id === selectedId);
    if (!p) return;
    const badge = document.getElementById("selectedPriorityBadge");
    badge.className = `badge ${p.priority}`;
    badge.textContent = p.priorityLabel;

    const metaEl = document.getElementById("patientChartMeta");
    metaEl.innerHTML = "";
    const strong = document.createElement("strong");
    strong.style.color = "var(--navy)";
    strong.textContent = p.name;
    metaEl.appendChild(strong);
    metaEl.appendChild(document.createTextNode(` · ${p.vitals}`));
    metaEl.appendChild(document.createElement("br"));
    const span = document.createElement("span");
    const lbl = document.createElement("strong");
    lbl.textContent = "Triage Insight: ";
    span.appendChild(lbl);
    span.appendChild(document.createTextNode(p.triageSummary));
    metaEl.appendChild(span);

    const findings = document.getElementById("soapFindings").value.trim();
    const soapText = (!findings && p.soapNote) ? p.soapNote : generateSoapDraft(p, findings);
    document.getElementById("soapOutput").textContent = soapText;

    if (saveToDb && window.MEDORA_SB.isConfigured()) {
      await window.MEDORA_SB.client
        .from("triage_queue")
        .update({ exam_findings: findings, soap_note: soapText })
        .eq("id", p.id);
    }
  }

  /* ===== Login, Registration & Logout Handlers ===== */
  document.getElementById("fillDemoDocBtn").addEventListener("click", () => {
    loginIdInput.value = "DR-101";
    passcodeInput.value = "medora123";
    clearMessages();
  });

  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    clearMessages();
    const loginId = loginIdInput.value.trim();
    const passcode = passcodeInput.value;
    const defaultLabel = loginSubmitBtn ? loginSubmitBtn.textContent : "Sign In to Doctor Portal";

    if (!loginId || !passcode) {
      loginErrorEl.textContent = "Please enter both Doctor Email / Login ID and password.";
      return;
    }
    if (passcode.length < 6) {
      loginErrorEl.textContent = "Password must be at least 6 characters.";
      return;
    }

    setLoading(loginSubmitBtn, true, "Verifying clinician...", defaultLabel);
    try {
      const result = await window.MEDORA_SB.loginDoctor(loginId, passcode);
      if (loginSuccessEl) loginSuccessEl.textContent = "Verified! Opening Doctor Dashboard...";
      passcodeInput.value = "";
      await unlockDashboard(result.doctor, true);
    } catch (err) {
      loginErrorEl.textContent = err?.message || "Invalid Doctor credentials.";
    } finally {
      setLoading(loginSubmitBtn, false, "Verifying clinician...", defaultLabel);
    }
  });

  if (regForm) {
    regForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      clearMessages();
      const defaultLabel = regSubmitBtn ? regSubmitBtn.textContent : "Register & Open Portal";
      const payload = {
        name: document.getElementById("docRegName").value.trim(),
        email: document.getElementById("docRegEmail").value.trim(),
        phone: document.getElementById("docRegPhone").value.trim(),
        specialty: document.getElementById("docRegSpecialty").value.trim(),
        password: document.getElementById("docRegPassword").value
      };

      if (!window.MEDORA_SB.isValidEmail(payload.email)) {
        regErrorEl.textContent = "Please enter a valid email address.";
        return;
      }
      if (!payload.password || payload.password.length < 6) {
        regErrorEl.textContent = "Password must be at least 6 characters.";
        return;
      }

      setLoading(regSubmitBtn, true, "Registering doctor...", defaultLabel);
      try {
        const result = await window.MEDORA_SB.registerDoctor(payload);
        if (result.needsEmailConfirmation) {
          if (regSuccessEl) regSuccessEl.textContent = result.message;
          regForm.reset();
          return;
        }
        if (regSuccessEl) regSuccessEl.textContent = `Registered as ${result.doctor.loginId}! Opening dashboard...`;
        regForm.reset();
        await unlockDashboard(result.doctor, true);
      } catch (err) {
        regErrorEl.textContent = err?.message || "Doctor registration failed.";
      } finally {
        setLoading(regSubmitBtn, false, "Registering doctor...", defaultLabel);
      }
    });
  }

  document.getElementById("docLogoutBtn").addEventListener("click", async () => {
    await window.MEDORA_SB.logout();
    currentDoctor = null;
    switchAuthMode("login");
    showLoginGate("");
  });

  document.querySelectorAll("[data-filter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeFilter = btn.dataset.filter;
      document.querySelectorAll("[data-filter]").forEach((b) =>
        b.classList.toggle("active", b.dataset.filter === activeFilter)
      );
      renderQueue();
    });
  });

  document.getElementById("soapForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    await loadSelectedPatient(true);
    await syncQueueFromServer();
    const confirmEl = document.getElementById("copyConfirm");
    if (confirmEl) {
      confirmEl.textContent = "SOAP note saved to Supabase!";
      setTimeout(() => { confirmEl.textContent = ""; }, 2500);
    }
  });

  const refreshBtn = document.getElementById("refreshQueueBtn");
  if (refreshBtn) {
    refreshBtn.addEventListener("click", async () => {
      await syncQueueFromServer();
      renderQueue();
      await Promise.all([syncDoctorAppointments(), syncEmergencyAlerts()]);
    });
  }

  document.getElementById("markReviewedBtn").addEventListener("click", async () => {
    const p = patients.find((x) => x.id === selectedId);
    if (!p || p.status === "Completed") return;
    if (window.MEDORA_SB.isConfigured()) {
      await window.MEDORA_SB.client
        .from("triage_queue")
        .update({ status: "Completed" })
        .eq("id", p.id);
      await syncQueueFromServer();
      renderQueue();
    }
  });

  document.getElementById("copySoapBtn").addEventListener("click", () => {
    const text = document.getElementById("soapOutput").textContent;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text).then(() => {
        const el = document.getElementById("copyConfirm");
        el.textContent = "Copied to clipboard!";
        setTimeout(() => { el.textContent = ""; }, 2000);
      }).catch(() => {});
    }
  });

  (async () => {
    applyDocLang(MEDORA_GA.getLang(), false);
    const doctor = await window.MEDORA_SB.getCurrentDoctorSession();
    if (doctor) {
      await unlockDashboard(doctor, false);
      return;
    }
    showLoginGate("");
  })();
})();

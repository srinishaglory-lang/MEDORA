/* ===== MEDORA Patient Portal Logic (Node.js + Express + SQLite) ===== */
(function () {
  "use strict";

  const API_BASE =
    (window.location.protocol === "http:" || window.location.protocol === "https:") && window.location.port === "3000"
      ? ""
      : "http://127.0.0.1:3000";
  const api = (path) => `${API_BASE}${path}`;
  const TOKEN_KEY = "medoraPatientToken";
  let drawerHandle;
  let currentPatient = null;
  let allDoctors = [];
  let suggestedNextSlot = null;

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

  function getToken() {
    try { return sessionStorage.getItem(TOKEN_KEY) || ""; } catch (_e) { return ""; }
  }
  function saveToken(tok) {
    try { sessionStorage.setItem(TOKEN_KEY, tok); } catch (_e) {}
  }
  function clearToken() {
    try { sessionStorage.removeItem(TOKEN_KEY); } catch (_e) {}
  }
  function authHeaders(extra = {}) {
    const tok = getToken();
    return tok ? { ...extra, Authorization: `Bearer ${tok}` } : extra;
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
    clearMessages();
  }

  function showAuthGate(msg = "") {
    if (authSection) authSection.hidden = false;
    if (dashSection) dashSection.hidden = true;
    clearMessages();
    if (loginErrorEl && msg) loginErrorEl.textContent = msg;
  }

  async function unlockDashboard(user, speakWelcome = false) {
    currentPatient = user;
    if (authSection) authSection.hidden = true;
    if (dashSection) dashSection.hidden = false;
    clearMessages();

    const badge = document.getElementById("loggedPatientBadge");
    if (badge) {
      const parts = [user.name, user.code];
      if (user.age) parts.push(`Age ${user.age}`);
      if (user.bloodGroup && user.bloodGroup !== "Unknown") parts.push(user.bloodGroup);
      badge.textContent = parts.join(" Â· ");
    }

    await loadDoctors();
    await renderAppts();

    if (speakWelcome && window.MEDORA_GA) {
      MEDORA_GA.speakText(`Welcome ${user.name}. Your Patient Dashboard is ready.`, MEDORA_GA.getLang());
    }
  }

  drawerHandle = MEDORA_GA.mountFloatingAssistant((lang, talk) => {
    MEDORA_GA.applySharedHeader(lang);
    if (drawerHandle) drawerHandle.setLanguage(lang, talk);
  });

  document.querySelectorAll(".lang").forEach((btn) => {
    btn.addEventListener("click", () => {
      MEDORA_GA.applySharedHeader(btn.dataset.lang);
      if (drawerHandle) drawerHandle.setLanguage(btn.dataset.lang, true);
    });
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

  /* ===== Login & Registration (Node.js + Express + SQLite) ===== */
  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    clearMessages();
    const identifier = document.getElementById("patLoginIdentifier").value.trim();
    const password = document.getElementById("patLoginPassword").value;
    if (!identifier || !password) {
      loginErrorEl.textContent = "Please enter Email / Patient ID and password.";
      return;
    }

    loginSubmitBtn.disabled = true;
    loginSubmitBtn.textContent = "Signing in...";
    try {
      const res = await fetch(api("/api/auth/login"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier, password, role: "patient" }),
      });
      const data = await res.json();
      if (!res.ok) {
        loginErrorEl.textContent = data.error || "Invalid credentials.";
        return;
      }
      saveToken(data.token);
      if (loginSuccessEl) loginSuccessEl.textContent = "Login successful!";
      document.getElementById("patLoginPassword").value = "";
      await unlockDashboard(data.user, true);
    } catch (_err) {
      loginErrorEl.textContent = "Unable to connect to Express server.";
    } finally {
      loginSubmitBtn.disabled = false;
      loginSubmitBtn.textContent = "Sign In to Patient Portal";
    }
  });

  regForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    clearMessages();
    const payload = {
      name: document.getElementById("regFullName").value.trim(),
      email: document.getElementById("regEmail").value.trim(),
      phone: document.getElementById("regPhone").value.trim(),
      age: document.getElementById("regAge").value.trim(),
      gender: document.getElementById("regGender").value,
      bloodGroup: document.getElementById("regBloodGroup").value,
      password: document.getElementById("regPassword").value,
    };

    regSubmitBtn.disabled = true;
    regSubmitBtn.textContent = "Creating account...";
    try {
      const res = await fetch(api("/api/auth/register"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        regErrorEl.textContent = data.error || "Registration failed.";
        return;
      }
      saveToken(data.token);
      if (regSuccessEl) regSuccessEl.textContent = `Registered as ${data.user.code}!`;
      regForm.reset();
      await unlockDashboard(data.user, true);
    } catch (_err) {
      regErrorEl.textContent = "Unable to connect to Express server.";
    } finally {
      regSubmitBtn.disabled = false;
      regSubmitBtn.textContent = "Register & Open Portal";
    }
  });

  document.getElementById("patientLogoutBtn").addEventListener("click", async () => {
    if (getToken()) {
      try {
        await fetch(api("/api/auth/logout"), { method: "POST", headers: authHeaders() });
      } catch (_e) {}
    }
    clearToken();
    currentPatient = null;
    switchAuthMode("login");
    showAuthGate("");
  });

  /* ===== Tab Navigation ===== */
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

  /* ===== Smart Doctors & Slot Loading ===== */
  const specFilterEl = document.getElementById("apptSpecFilter");
  const docSelectEl = document.getElementById("apptDoctorSelect");
  const dateInputEl = document.getElementById("apptDate");
  const timeSelectEl = document.getElementById("apptTime");
  const nextSlotBanner = document.getElementById("nextSlotBanner");
  const nextSlotText = document.getElementById("nextSlotText");
  const useNextSlotBtn = document.getElementById("useNextSlotBtn");
  const apptErrEl = document.getElementById("apptError");
  const apptOkEl = document.getElementById("apptSuccess");

  const todayStr = new Date().toISOString().slice(0, 10);
  if (dateInputEl) {
    dateInputEl.min = todayStr;
    dateInputEl.value = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  }

  async function loadDoctors() {
    const spec = specFilterEl ? specFilterEl.value : "all";
    const res = await fetch(api(`/api/doctors?specialty=${encodeURIComponent(spec)}`));
    if (!res.ok) return;
    const data = await res.json();
    allDoctors = data.doctors || [];

    // Populate unique specializations in filter if on "all"
    if (spec === "all" && specFilterEl) {
      const specs = Array.from(new Set(allDoctors.map((d) => d.specialty))).sort();
      specFilterEl.innerHTML = `<option value="all">All Specializations</option>`;
      specs.forEach((s) => {
        const opt = document.createElement("option");
        opt.value = s;
        opt.textContent = s;
        specFilterEl.appendChild(opt);
      });
    }

    if (docSelectEl) {
      docSelectEl.innerHTML = "";
      allDoctors.forEach((d) => {
        const opt = document.createElement("option");
        opt.value = String(d.id);
        opt.textContent = `${d.name} â€” ${d.specialty}`;
        docSelectEl.appendChild(opt);
      });
    }
    await loadAvailableSlots();
  }

  async function loadAvailableSlots() {
    if (!docSelectEl || !docSelectEl.value || !dateInputEl || !timeSelectEl) return;
    const docId = docSelectEl.value;
    const dateVal = dateInputEl.value;
    const res = await fetch(api(`/api/doctors/${encodeURIComponent(docId)}/slots?date=${encodeURIComponent(dateVal)}`));
    if (!res.ok) return;
    const data = await res.json();
    const slots = data.availableSlots || [];

    timeSelectEl.innerHTML = "";
    if (slots.length === 0) {
      const opt = document.createElement("option");
      opt.value = "";
      opt.textContent = data.reason || "No free slots on this date";
      timeSelectEl.appendChild(opt);
    } else {
      slots.forEach((s) => {
        const opt = document.createElement("option");
        opt.value = s;
        opt.textContent = s;
        timeSelectEl.appendChild(opt);
      });
    }

    suggestedNextSlot = data.nextAvailable || null;
    if (nextSlotBanner && nextSlotText) {
      if (suggestedNextSlot) {
        nextSlotBanner.hidden = false;
        nextSlotText.textContent = `Next available slot: ${suggestedNextSlot.date} at ${suggestedNextSlot.timeSlot}`;
      } else {
        nextSlotBanner.hidden = true;
      }
    }
  }

  if (specFilterEl) specFilterEl.addEventListener("change", loadDoctors);
  if (docSelectEl) docSelectEl.addEventListener("change", loadAvailableSlots);
  if (dateInputEl) dateInputEl.addEventListener("change", loadAvailableSlots);
  if (useNextSlotBtn) {
    useNextSlotBtn.addEventListener("click", async () => {
      if (!suggestedNextSlot) return;
      dateInputEl.value = suggestedNextSlot.date;
      await loadAvailableSlots();
      timeSelectEl.value = suggestedNextSlot.timeSlot;
    });
  }

  /* ===== Appointments CRUD (Book, View, Reschedule, Cancel) ===== */
  async function renderAppts() {
    const wrap = document.getElementById("apptList");
    if (!wrap || !getToken()) return;
    const res = await fetch(api("/api/appointments"), { headers: authHeaders() });
    if (res.status === 401) {
      clearToken();
      showAuthGate("Session expired. Please sign in again.");
      return;
    }
    const data = await res.json();
    const list = data.appointments || [];
    document.getElementById("apptCount").textContent = String(list.length);
    wrap.innerHTML = "";

    list.forEach((a) => {
      const badgeCls =
        a.status === "confirmed" ? "info"
        : a.status === "completed" ? "low"
        : a.status === "cancelled" ? "high"
        : "medium";
      const row = document.createElement("div");
      row.className = "item-row";
      row.innerHTML = `
        <div class="item-main">
          <strong></strong>
          <span></span>
          <span></span>
        </div>
        <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
          <span class="badge ${badgeCls}"></span>
          ${!["completed", "cancelled"].includes(a.status) ? '<button type="button" class="pill resched-btn">Reschedule</button>' : ""}
          ${!["completed", "cancelled"].includes(a.status) ? '<button type="button" class="pill pill-danger cancel-btn">Cancel</button>' : ""}
        </div>
      `;
      row.querySelector("strong").textContent = `${a.doctor_name} (${a.specialty}) Â· Token #${a.token_number}`;
      const spans = row.querySelectorAll(".item-main span");
      spans[0].textContent = `${a.date} Â· ${a.time_slot}`;
      spans[1].textContent = `Reason: ${a.reason}`;
      row.querySelector(".badge").textContent = a.status.toUpperCase();

      const reschedBtn = row.querySelector(".resched-btn");
      if (reschedBtn) {
        reschedBtn.addEventListener("click", async () => {
          const newDate = prompt("Enter new date (YYYY-MM-DD):", a.date);
          if (!newDate) return;
          const slotRes = await fetch(api(`/api/doctors/${a.doctor_id}/slots?date=${encodeURIComponent(newDate)}`));
          const slotData = await slotRes.json();
          const free = slotData.availableSlots || [];
          if (!free.length) {
            alert(slotData.reason || "No free slots on that date.");
            return;
          }
          const newSlot = prompt(`Available slots on ${newDate}:\n${free.join(", ")}\n\nEnter exact time slot:`, free[0]);
          if (!newSlot) return;
          const r = await fetch(api(`/api/appointments/${a.id}/reschedule`), {
            method: "PATCH",
            headers: authHeaders({ "Content-Type": "application/json" }),
            body: JSON.stringify({ date: newDate.trim(), timeSlot: newSlot.trim() }),
          });
          const d = await r.json();
          if (!r.ok) {
            if (apptErrEl) apptErrEl.textContent = d.error || "Could not reschedule.";
            return;
          }
          if (apptOkEl) apptOkEl.textContent = `Rescheduled to ${d.appointment.date} ${d.appointment.time_slot} (Token #${d.appointment.token_number})`;
          await Promise.all([renderAppts(), loadAvailableSlots()]);
        });
      }

      const cancelBtn = row.querySelector(".cancel-btn");
      if (cancelBtn) {
        cancelBtn.addEventListener("click", async () => {
          const r = await fetch(api(`/api/appointments/${a.id}/cancel`), {
            method: "PATCH",
            headers: authHeaders(),
          });
          if (r.ok) {
            if (apptOkEl) apptOkEl.textContent = "Appointment cancelled.";
            await Promise.all([renderAppts(), loadAvailableSlots()]);
          }
        });
      }
      wrap.appendChild(row);
    });

    if (!list.length) {
      wrap.innerHTML = `<p style="color:var(--muted);font-size:0.9rem;">No appointments yet. Book one on the left.</p>`;
    }
  }

  document.getElementById("apptForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    if (apptErrEl) apptErrEl.textContent = "";
    if (apptOkEl) apptOkEl.textContent = "";
    const payload = {
      doctorId: Number(docSelectEl.value),
      date: dateInputEl.value,
      timeSlot: timeSelectEl.value,
      reason: document.getElementById("apptReason").value.trim(),
    };
    const res = await fetch(api("/api/appointments"), {
      method: "POST",
      headers: authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      if (apptErrEl) apptErrEl.textContent = data.error || "Booking failed.";
      await loadAvailableSlots();
      return;
    }
    document.getElementById("apptReason").value = "";
    if (apptOkEl) {
      apptOkEl.textContent = `Booked! Token #${data.appointment.token_number} on ${data.appointment.date} at ${data.appointment.time_slot}.`;
    }
    await Promise.all([renderAppts(), loadAvailableSlots()]);
  });

  /* ===== Automatic + On-Submit Triage Assessment ===== */
  let lastTriageSummary = "";
  let triageTimer = null;

  async function runTriageAssessment() {
    const sym = document.getElementById("scPrimary").value;
    const dur = document.getElementById("scDuration").value;
    const sev = document.getElementById("scSeverity").value;
    const ageGroup = document.getElementById("scAgeGroup").value;
    const condition = (document.getElementById("scCondition")?.value || "none").toLowerCase();
    const exactAge = Number(document.getElementById("scExactAge")?.value || currentPatient?.age || 35);
    const notes = document.getElementById("scNotes").value.trim();

    const mlMessage = notes || `I have ${sym} for ${dur} with ${sev} severity.`;

    let level = "SELF-CARE";
    let cls = "badge low";
    let advice = "Monitor at home with rest and fluids. Book a routine consultation if symptoms do not improve within 48 hours.";
    let mlDetails = "";

    // Try optional FastAPI ML Triage Classifier if running
    try {
      const res = await fetch("http://127.0.0.1:8001/api/ml-triage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: mlMessage, condition, age: exactAge }),
      });
      if (res.ok) {
        const ml = await res.json();
        if (ml && ml.label) {
          level = ml.label;
          advice = ml.recommendation || advice;
          cls = level === "EMERGENCY" || level === "URGENT" ? "badge high" : (level === "ROUTINE" ? "badge medium" : "badge low");
          mlDetails = `Model Confidence: ${ml.confidence}% (${condition}, age ${exactAge})\n`;
        }
      }
    } catch (_err) {}

    if (!mlDetails) {
      if (sym === "chest pain" || sev === "severe" || (condition === "heart disease" && (sym === "headache" || notes.toLowerCase().includes("breath")))) {
        level = sym === "chest pain" || condition === "heart disease" ? "EMERGENCY" : "URGENT";
        cls = "badge high";
        advice = level === "EMERGENCY"
          ? "Red-flag symptom detected. Call 108 / 112 immediately or open Emergency SOS."
          : "Urgent review recommended today. Please book the earliest available slot.";
      } else if (sev === "moderate" || dur === "4 days" || dur === "1 week" || condition !== "none" || ageGroup !== "adult") {
        level = "URGENT";
        cls = "badge medium";
        advice = "Recommended to book a same-day doctor consultation considering your condition, duration, or age group.";
      } else if (sym !== "cough" && sym !== "headache") {
        level = "ROUTINE";
        cls = "badge medium";
        advice = "Book a routine appointment in the next few days to review your symptoms.";
      }
    }

    lastTriageSummary =
      `Urgency Classification: ${level}\n` +
      mlDetails +
      `Symptom: ${sym} | Duration: ${dur} | Severity: ${sev} | Condition: ${condition} | Age: ${exactAge}` +
      (notes ? ` | Notes: ${notes}` : "") +
      `\n\nClinical Guidance:\n• ${advice}\n• Triage assistant only — a human doctor makes the final decision.`;

    const badge = document.getElementById("scResultBadge");
    const out = document.getElementById("scOutput");
    if (badge) {
      badge.className = cls;
      badge.textContent = level;
    }
    if (out) out.textContent = lastTriageSummary;
  }

  document.getElementById("symptomCheckForm").addEventListener("submit", (e) => {
    e.preventDefault();
    runTriageAssessment();
  });

  ["scPrimary", "scDuration", "scSeverity", "scAgeGroup", "scCondition", "scExactAge"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener("change", runTriageAssessment);
  });

  const scNotesEl = document.getElementById("scNotes");
  if (scNotesEl) {
    scNotesEl.addEventListener("input", () => {
      if (triageTimer) clearTimeout(triageTimer);
      triageTimer = setTimeout(runTriageAssessment, 350);
    });
  }

  const scVoiceBtn = document.getElementById("scVoiceBtn");
  if (scVoiceBtn) {
    scVoiceBtn.addEventListener("click", () => {
      const txt = lastTriageSummary || document.getElementById("scOutput")?.textContent || "";
      if (window.MEDORA_GA && txt) MEDORA_GA.speakText(txt, MEDORA_GA.getLang());
    });
  }

  const scChatBtn = document.getElementById("scSendToChatBtn");
  if (scChatBtn) {
    scChatBtn.addEventListener("click", () => {
      if (drawerHandle) {
        drawerHandle.open();
        const notes = document.getElementById("scNotes")?.value.trim();
        const sym = document.getElementById("scPrimary")?.value;
        drawerHandle.controller.ask(notes || sym || "Check my symptoms");
      }
    });
  }

  const scBookBtn = document.getElementById("scBookDocBtn");
  if (scBookBtn) {
    scBookBtn.addEventListener("click", () => {
      const sym = document.getElementById("scPrimary")?.value || "";
      const sev = document.getElementById("scSeverity")?.value || "";
      const reasonEl = document.getElementById("apptReason");
      if (reasonEl && !reasonEl.value.trim()) {
        reasonEl.value = `Triage follow-up: ${sym} (${sev})`;
      }
      activateTab("appointments");
    });
  }

  (async () => {
    const tok = getToken();
    if (tok) {
      try {
        const res = await fetch(api("/api/auth/me"), { headers: authHeaders() });
        if (res.ok) {
          const data = await res.json();
          if (data.user && data.user.role === "patient") {
            await unlockDashboard(data.user, false);
            return;
          }
        }
      } catch (_e) {}
      clearToken();
    }
    showAuthGate("");
  })();
})();

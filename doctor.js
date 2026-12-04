/* ===== MEDORA Doctor Portal Logic (Node.js + Express + SQLite) ===== */
(function () {
  "use strict";

  const API_BASE =
    (window.location.protocol === "http:" || window.location.protocol === "https:") && window.location.port === "3000"
      ? ""
      : "http://127.0.0.1:3000";
  const api = (path) => `${API_BASE}${path}`;
  const TOKEN_KEY = "medoraDoctorToken";
  let drawerHandle;
  let currentDoctor = null;

  const loginSection = document.getElementById("doctorLoginSection");
  const dashSection = document.getElementById("doctorDashboardSection");
  const loginForm = document.getElementById("doctorLoginForm");
  const loginIdInput = document.getElementById("docLoginId");
  const passcodeInput = document.getElementById("docPasscode");
  const loginErrorEl = document.getElementById("docLoginError");
  const loginSuccessEl = document.getElementById("docLoginSuccess");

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

  drawerHandle = MEDORA_GA.mountFloatingAssistant((lang, talk) => {
    MEDORA_GA.applySharedHeader(lang);
    if (drawerHandle) drawerHandle.setLanguage(lang, talk);
  });

  document.getElementById("openDrawerBtn").addEventListener("click", () => {
    if (drawerHandle) drawerHandle.open();
  });

  function showLoginGate(msg = "") {
    if (loginSection) loginSection.hidden = false;
    if (dashSection) dashSection.hidden = true;
    if (loginErrorEl) loginErrorEl.textContent = msg;
    if (loginSuccessEl) loginSuccessEl.textContent = "";
  }

  async function unlockDashboard(doctor, user) {
    currentDoctor = doctor;
    if (loginSection) loginSection.hidden = true;
    if (dashSection) dashSection.hidden = false;

    const badge = document.getElementById("loggedDoctorBadge");
    if (badge) badge.textContent = `${doctor.name} (${doctor.doctorCode})`;
    const specSub = document.getElementById("docOnCallSub");
    if (specSub) specSub.textContent = `${doctor.specialty} Â· ${user.email}`;

    // Populate availability form
    const days = doctor.availableDays || [];
    document.querySelectorAll('#docDaysChecks input[type="checkbox"]').forEach((cb) => {
      cb.checked = days.includes(cb.value);
    });
    const slotsEl = document.getElementById("docSlotsInput");
    if (slotsEl) slotsEl.value = (doctor.availableSlots || []).join(", ");

    await syncDoctorAppointments();
  }

  async function syncDoctorAppointments() {
    const wrap = document.getElementById("docApptsList");
    const countEl = document.getElementById("docApptCount");
    const msgEl = document.getElementById("docApptMsg");
    if (!wrap) return;

    const res = await fetch(api("/api/doctor/appointments"), { headers: authHeaders() });
    if (res.status === 401 || res.status === 403) {
      clearToken();
      showLoginGate("Session expired. Please sign in again.");
      return;
    }
    const data = await res.json();
    const appts = data.appointments || [];
    if (countEl) countEl.textContent = String(appts.length);

    const waiting = appts.filter((a) => a.status === "pending").length;
    const done = appts.filter((a) => a.status === "completed").length;
    const wEl = document.getElementById("queueWaitingCount");
    const dEl = document.getElementById("queueDoneCount");
    if (wEl) wEl.textContent = String(waiting);
    if (dEl) dEl.textContent = String(done);

    wrap.innerHTML = "";
    appts.forEach((a) => {
      const isEmg = Boolean(a.is_emergency);
      const badgeCls = isEmg
        ? "high"
        : (a.status === "confirmed" ? "info" : a.status === "completed" ? "low" : a.status === "cancelled" ? "high" : "medium");
      const row = document.createElement("div");
      row.className = "item-row";
      if (isEmg) row.style.borderColor = "#fecaca";
      row.innerHTML = `
        <div class="item-main">
          <strong></strong>
          <span></span>
          <span></span>
        </div>
        <div class="med-actions">
          ${isEmg ? '<span class="badge high">EMERGENCY PRIORITY</span>' : ""}
          <span class="badge ${badgeCls}"></span>
          ${a.status === "pending" ? '<button type="button" class="pill primary-pill accept-btn">Accept</button>' : ""}
          ${["pending", "confirmed"].includes(a.status) ? '<button type="button" class="pill complete-btn">Complete</button>' : ""}
          ${["pending", "confirmed"].includes(a.status) ? '<button type="button" class="pill pill-danger reject-btn">Reject</button>' : ""}
        </div>
      `;
      const tokLabel = isEmg ? "PRIORITY #0" : `Token #${a.token_number}`;
      row.querySelector("strong").textContent = `${tokLabel} · ${a.patient_name} (${a.patient_code})`;
      const spans = row.querySelectorAll(".item-main span");
      spans[0].textContent = `${a.date} Â· ${a.time_slot} Â· ${a.patient_phone || ""}`;
      spans[1].textContent = `Reason: ${a.reason}`;
      row.querySelector(".badge").textContent = a.status.toUpperCase();

      const updateStatus = async (status) => {
        const r = await fetch(api(`/api/doctor/appointments/${a.id}/status`), {
          method: "PATCH",
          headers: authHeaders({ "Content-Type": "application/json" }),
          body: JSON.stringify({ status }),
        });
        if (r.ok && msgEl) {
          msgEl.textContent = `Appointment #${a.token_number} marked ${status}.`;
        }
        await syncDoctorAppointments();
      };

      const acceptBtn = row.querySelector(".accept-btn");
      if (acceptBtn) acceptBtn.addEventListener("click", () => updateStatus("confirmed"));
      const completeBtn = row.querySelector(".complete-btn");
      if (completeBtn) completeBtn.addEventListener("click", () => updateStatus("completed"));
      const rejectBtn = row.querySelector(".reject-btn");
      if (rejectBtn) rejectBtn.addEventListener("click", () => updateStatus("cancelled"));

      wrap.appendChild(row);
    });

    if (!appts.length) {
      wrap.innerHTML = `<p style="color:var(--muted);font-size:0.9rem;">No appointments assigned yet.</p>`;
    }
  }

  document.getElementById("fillDemoDocBtn").addEventListener("click", () => {
    loginIdInput.value = "DR-101";
    passcodeInput.value = "doctor123";
    if (loginErrorEl) loginErrorEl.textContent = "";
  });

  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (loginErrorEl) loginErrorEl.textContent = "";
    const identifier = loginIdInput.value.trim();
    const password = passcodeInput.value;
    const res = await fetch(api("/api/auth/login"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ identifier, password, role: "doctor" }),
    });
    const data = await res.json();
    if (!res.ok) {
      if (loginErrorEl) loginErrorEl.textContent = data.error || "Invalid credentials.";
      return;
    }
    saveToken(data.token);
    passcodeInput.value = "";
    await unlockDashboard(data.doctor, data.user);
  });

  document.getElementById("docAvailabilityForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const days = Array.from(document.querySelectorAll('#docDaysChecks input:checked')).map((c) => c.value);
    const slots = document.getElementById("docSlotsInput").value
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const msgEl = document.getElementById("docAvailMsg");
    const res = await fetch(api("/api/doctor/availability"), {
      method: "PUT",
      headers: authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify({ availableDays: days, availableSlots: slots }),
    });
    const data = await res.json();
    if (!res.ok) {
      if (msgEl) { msgEl.style.color = "var(--danger)"; msgEl.textContent = data.error || "Failed to save."; }
      return;
    }
    if (msgEl) { msgEl.style.color = "var(--teal)"; msgEl.textContent = "Availability saved to SQLite!"; }
  });

  document.getElementById("docLogoutBtn").addEventListener("click", async () => {
    if (getToken()) {
      await fetch(api("/api/auth/logout"), { method: "POST", headers: authHeaders() }).catch(() => {});
    }
    clearToken();
    currentDoctor = null;
    showLoginGate("");
  });

  (async () => {
    const tok = getToken();
    if (tok) {
      const res = await fetch(api("/api/auth/me"), { headers: authHeaders() }).catch(() => null);
      if (res && res.ok) {
        const data = await res.json();
        if (data.user && data.user.role === "doctor" && data.doctor) {
          await unlockDashboard(data.doctor, data.user);
          return;
        }
      }
      clearToken();
    }
    showLoginGate("");
  })();
})();

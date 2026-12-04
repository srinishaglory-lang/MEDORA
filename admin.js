/* ===== MEDORA Admin Portal Logic (Node.js + Express + SQLite) ===== */
(function () {
  "use strict";

  const API_BASE =
    (window.location.protocol === "http:" || window.location.protocol === "https:") && window.location.port === "3000"
      ? ""
      : "http://127.0.0.1:3000";
  const api = (path) => `${API_BASE}${path}`;
  const TOKEN_KEY = "medoraAdminToken";
  const loginSection = document.getElementById("adminLoginSection");
  const dashSection = document.getElementById("adminDashboardSection");
  const loginForm = document.getElementById("adminLoginForm");
  const loginErr = document.getElementById("adminLoginError");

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

  function showLogin(msg = "") {
    loginSection.hidden = false;
    dashSection.hidden = true;
    loginErr.textContent = msg;
  }

  async function loadOverview() {
    const res = await fetch(api("/api/admin/overview"), { headers: authHeaders() });
    if (res.status === 401 || res.status === 403) {
      clearToken();
      showLogin("Session expired. Please sign in as Admin.");
      return;
    }
    const data = await res.json();
    document.getElementById("admTotalAppts").textContent = String(data.stats.totalAppointments);
    document.getElementById("admTodayAppts").textContent = String(data.stats.todayAppointments);
    document.getElementById("admTotalPatients").textContent = String(data.stats.totalPatients);
    document.getElementById("admTotalDoctors").textContent = String(data.stats.totalDoctors);

    // Doctors list
    const docsWrap = document.getElementById("admDoctorsList");
    docsWrap.innerHTML = "";
    data.doctors.forEach((d) => {
      const row = document.createElement("div");
      row.className = "item-row";
      row.innerHTML = `
        <div class="item-main">
          <strong></strong>
          <span></span>
        </div>
        <div class="med-actions">
          <span class="badge ${d.active ? "low" : "high"}">${d.active ? "Active" : "Inactive"}</span>
          <button type="button" class="pill edit-doc-btn">Edit</button>
          <button type="button" class="pill pill-danger del-doc-btn">Remove</button>
        </div>
      `;
      row.querySelector("strong").textContent = `${d.name} (${d.doctorCode})`;
      row.querySelector("span").textContent = `${d.specialty} Â· ${d.email}`;
      row.querySelector(".edit-doc-btn").addEventListener("click", () => {
        document.getElementById("editDoctorId").value = String(d.id);
        document.getElementById("admDocName").value = d.name;
        document.getElementById("admDocEmail").value = d.email;
        document.getElementById("admDocEmail").disabled = true;
        document.getElementById("admDocSpec").value = d.specialty;
        document.getElementById("admDocPassWrap").hidden = true;
        document.getElementById("admDocCancelEdit").hidden = false;
      });
      row.querySelector(".del-doc-btn").addEventListener("click", async () => {
        if (!confirm(`Remove ${d.name}?`)) return;
        await fetch(api(`/api/admin/doctors/${d.id}`), { method: "DELETE", headers: authHeaders() });
        await loadOverview();
      });
      docsWrap.appendChild(row);
    });

    // Appointments list
    const apptsWrap = document.getElementById("admApptsList");
    apptsWrap.innerHTML = "";
    data.appointments.forEach((a) => {
      const row = document.createElement("div");
      row.className = "item-row";
      row.innerHTML = `
        <div class="item-main">
          <strong></strong>
          <span></span>
        </div>
        <span class="badge info"></span>
      `;
      const isEmg = Boolean(a.is_emergency);
      const tokLabel = isEmg ? "EMERGENCY PRIORITY" : `Token #${a.token_number}`;
      row.querySelector("strong").textContent = `${tokLabel} · ${a.patient_name} (${a.patient_code}) -> ${a.doctor_name}`;
      row.querySelector("span").textContent = `${a.date} Â· ${a.time_slot} Â· ${a.reason}`;
      row.querySelector(".badge").textContent = a.status.toUpperCase();
      apptsWrap.appendChild(row);
    });

    // Patients list
    const patsWrap = document.getElementById("admPatientsList");
    patsWrap.innerHTML = "";
    data.patients.forEach((p) => {
      const row = document.createElement("div");
      row.className = "item-row";
      row.innerHTML = `
        <div class="item-main">
          <strong></strong>
          <span></span>
        </div>
        <span class="badge low">Patient</span>
      `;
      row.querySelector("strong").textContent = `${p.name} (${p.code})`;
      row.querySelector("span").textContent = `${p.email} Â· ${p.phone || "No phone"}`;
      patsWrap.appendChild(row);
    });
  }

  function resetDocForm() {
    document.getElementById("editDoctorId").value = "";
    document.getElementById("admDocName").value = "";
    document.getElementById("admDocEmail").value = "";
    document.getElementById("admDocEmail").disabled = false;
    document.getElementById("admDocSpec").value = "";
    document.getElementById("admDocPassWrap").hidden = false;
    document.getElementById("admDocCancelEdit").hidden = true;
  }

  document.getElementById("admDocCancelEdit").addEventListener("click", resetDocForm);

  document.getElementById("adminDoctorForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const errEl = document.getElementById("admDocError");
    const okEl = document.getElementById("admDocSuccess");
    errEl.textContent = "";
    okEl.textContent = "";

    const editId = document.getElementById("editDoctorId").value;
    const payload = {
      name: document.getElementById("admDocName").value.trim(),
      email: document.getElementById("admDocEmail").value.trim(),
      specialty: document.getElementById("admDocSpec").value.trim(),
      password: document.getElementById("admDocPass").value,
    };

    const url = editId ? `/api/admin/doctors/${editId}` : "/api/admin/doctors";
    const method = editId ? "PUT" : "POST";
    const res = await fetch(url, {
      method,
      headers: authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      errEl.textContent = data.error || "Could not save doctor.";
      return;
    }
    okEl.textContent = editId ? "Doctor updated!" : `Doctor added (${data.doctorCode})!`;
    resetDocForm();
    await loadOverview();
  });

  document.getElementById("fillDemoAdminBtn").addEventListener("click", () => {
    document.getElementById("adminLoginId").value = "ADM-01";
    document.getElementById("adminPassword").value = "admin123";
    loginErr.textContent = "";
  });

  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    loginErr.textContent = "";
    const identifier = document.getElementById("adminLoginId").value.trim();
    const password = document.getElementById("adminPassword").value;
    const res = await fetch(api("/api/auth/login"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ identifier, password, role: "admin" }),
    });
    const data = await res.json();
    if (!res.ok) {
      loginErr.textContent = data.error || "Invalid admin credentials.";
      return;
    }
    saveToken(data.token);
    loginSection.hidden = true;
    dashSection.hidden = false;
    document.getElementById("loggedAdminBadge").textContent = `${data.user.name} (${data.user.code})`;
    await loadOverview();
  });

  document.getElementById("adminRefreshBtn").addEventListener("click", loadOverview);
  document.getElementById("adminLogoutBtn").addEventListener("click", async () => {
    if (getToken()) {
      await fetch(api("/api/auth/logout"), { method: "POST", headers: authHeaders() }).catch(() => {});
    }
    clearToken();
    showLogin("");
  });

  (async () => {
    const tok = getToken();
    if (tok) {
      const res = await fetch(api("/api/auth/me"), { headers: authHeaders() }).catch(() => null);
      if (res && res.ok) {
        const data = await res.json();
        if (data.user && data.user.role === "admin") {
          loginSection.hidden = true;
          dashSection.hidden = false;
          document.getElementById("loggedAdminBadge").textContent = `${data.user.name} (${data.user.code})`;
          await loadOverview();
          return;
        }
      }
      clearToken();
    }
    showLogin("");
  })();
})();

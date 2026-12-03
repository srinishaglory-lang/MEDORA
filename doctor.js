/* ===== MEDORA Doctor Portal Logic ===== */
(function () {
  "use strict";

  const DOC_TEXT = {
    en: {
      dTitle: "Clinician Triage & AI Copilot",
      dSub: "Prioritized patient queue, vitals alerts, AI-assisted SOAP documentation, and clinic schedule.",
      openDrawerBtn: "Open AI Clinical Copilot"
    },
    ta: {
      dTitle: "மருத்துவர் பணிப்பகுதி & AI உதவியாளர்",
      dSub: "நோயாளி முன்னுரிமைப் பட்டியல், உயிர் அளவுகள் மற்றும் AI SOAP குறிப்பு உருவாக்கி.",
      openDrawerBtn: "AI மருத்துவ உதவியாளர்"
    },
    hi: {
      dTitle: "डॉक्टर ट्रायज व AI कोपायलट",
      dSub: "प्राथमिकता के अनुसार मरीज़ कतार, वाइटल्स अलर्ट और AI SOAP नोट जनरेटर।",
      openDrawerBtn: "AI क्लिनिकल कोपायलट खोलें"
    }
  };

  let drawerHandle;

  function applyDocLang(code, talk = false) {
    const lang = DOC_TEXT[code] ? code : "en";
    MEDORA_AI.applySharedHeader(lang);
    const t = DOC_TEXT[lang];
    Object.keys(t).forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.textContent = t[id];
    });
    if (drawerHandle) drawerHandle.setLanguage(lang, talk);
  }

  drawerHandle = MEDORA_AI.mountFloatingAssistant((lang, talk) => applyDocLang(lang, talk));

  document.querySelectorAll(".topbar .lang").forEach((btn) => {
    btn.addEventListener("click", () => applyDocLang(btn.dataset.lang, true));
  });

  document.getElementById("openDrawerBtn").addEventListener("click", () => {
    if (drawerHandle) drawerHandle.open();
  });

  /* ===== Triage Queue Data ===== */
  const patients = [
    {
      id: "P-1042",
      name: "Arjun Krishnan, 54M",
      priority: "high",
      priorityLabel: "Urgent",
      complaint: "Exertional chest tightness & mild diaphoresis (2 hrs)",
      vitals: "BP 156/94 · HR 102 bpm · SpO2 96% · Temp 98.4°F",
      triageSummary: "Rule out acute coronary syndrome (ACS) vs. unstable angina. Recommend immediate ECG & Troponin-I.",
      status: "Waiting"
    },
    {
      id: "P-1043",
      name: "Meenakshi Sundaram, 31F",
      priority: "medium",
      priorityLabel: "Moderate",
      complaint: "High fever (102.2°F) with myalgia & retro-orbital headache × 3 days",
      vitals: "BP 114/76 · HR 96 bpm · SpO2 99% · Temp 102.2°F",
      triageSummary: "Acute febrile illness; evaluate for viral fever vs. dengue/typhoid panel (CBC, NS1 antigen).",
      status: "Waiting"
    },
    {
      id: "P-1044",
      name: "Rohan Sharma, 8M",
      priority: "medium",
      priorityLabel: "Moderate",
      complaint: "Persistent dry cough & evening wheeze × 4 days",
      vitals: "HR 104 bpm · RR 24/min · SpO2 97% · Temp 99.6°F",
      triageSummary: "Suspected reactive airway / post-viral bronchospasm. Auscultate lung fields; consider nebulization.",
      status: "Waiting"
    },
    {
      id: "P-1045",
      name: "Lakshmi Narayanan, 63F",
      priority: "low",
      priorityLabel: "Routine",
      complaint: "Follow-up for Type 2 Diabetes & Hypertension medication refill",
      vitals: "BP 128/80 · HR 74 bpm · SpO2 99% · FBS 112 mg/dL",
      triageSummary: "Stable chronic parameters. Review recent HbA1c and renew 90-day maintenance prescription.",
      status: "Waiting"
    }
  ];

  let selectedId = patients[0].id;
  let activeFilter = "all";
  let doneCount = 12;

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
          <strong>${p.name} <span style="font-weight:600;color:var(--muted);">(${p.id})</span></strong>
          <span>${p.complaint}</span>
          <span style="color:var(--blue-d);font-weight:600;">${p.vitals}</span>
        </div>
        <div style="display:flex;flex-direction:column;align-items:flex-end;gap:6px;">
          <span class="badge ${p.priority}">${p.priorityLabel}</span>
          <span style="font-size:0.74rem;font-weight:700;color:var(--muted);">${p.status}</span>
        </div>
      `;
      row.addEventListener("click", () => {
        selectedId = p.id;
        loadSelectedPatient();
        renderQueue();
      });
      wrap.appendChild(row);
    });
  }

  function generateSoapDraft(p, extraExam) {
    const exam = extraExam || "Pending focused physical examination.";
    return (
      `PATIENT: ${p.name} (${p.id}) | PRIORITY: ${p.priorityLabel.toUpperCase()}\n\n` +
      `S (Subjective):\n• Chief Complaint: ${p.complaint}\n\n` +
      `O (Objective):\n• Vitals: ${p.vitals}\n• Exam Notes: ${exam}\n\n` +
      `A (Assessment):\n• AI Clinical Triage Impression: ${p.triageSummary}\n\n` +
      `P (Plan):\n• Confirm differential with targeted diagnostics as indicated.\n• Discuss red-flag return precautions and schedule follow-up.`
    );
  }

  function loadSelectedPatient() {
    const p = patients.find((x) => x.id === selectedId);
    if (!p) return;
    const badge = document.getElementById("selectedPriorityBadge");
    badge.className = `badge ${p.priority}`;
    badge.textContent = p.priorityLabel;

    document.getElementById("patientChartMeta").innerHTML =
      `<strong style="color:var(--navy);">${p.name}</strong> · ${p.vitals}<br>` +
      `<span><strong>AI Triage Insight:</strong> ${p.triageSummary}</span>`;

    document.getElementById("soapOutput").textContent = generateSoapDraft(
      p,
      document.getElementById("soapFindings").value.trim()
    );
  }

  document.querySelectorAll("[data-filter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeFilter = btn.dataset.filter;
      document.querySelectorAll("[data-filter]").forEach((b) =>
        b.classList.toggle("active", b.dataset.filter === activeFilter)
      );
      renderQueue();
    });
  });

  document.getElementById("soapForm").addEventListener("submit", (e) => {
    e.preventDefault();
    loadSelectedPatient();
  });

  document.getElementById("markReviewedBtn").addEventListener("click", () => {
    const p = patients.find((x) => x.id === selectedId);
    if (p && p.status !== "Completed") {
      p.status = "Completed";
      doneCount += 1;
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

  renderQueue();
  loadSelectedPatient();
  applyDocLang(MEDORA_AI.getLang(), false);
})();

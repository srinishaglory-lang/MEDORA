const { useState, useEffect, useCallback, useRef } = React;

const PATIENT_ID_RE = /^PT-\d{4}$/;
const INACTIVITY_MS = 15 * 60 * 1000;

function VitalsChart({ history }) {
  if (!history || history.length === 0) {
    return <p className="sub">No weight/height history recorded yet.</p>;
  }

  const w = 440;
  const h = 190;
  const pad = 34;
  const weights = history.map((d) => Number(d.weight_kg));
  const minW = Math.min(...weights) - 2;
  const maxW = Math.max(...weights) + 2;
  const span = Math.max(maxW - minW, 1);

  const pts = history.map((d, i) => {
    const x = history.length === 1
      ? w / 2
      : pad + (i / (history.length - 1)) * (w - pad * 2);
    const y = h - pad - ((Number(d.weight_kg) - minW) / span) * (h - pad * 2);
    return { ...d, x, y };
  });

  const poly = pts.map((p) => `${p.x},${p.y}`).join(" ");

  return (
    <div>
      <svg className="chart-svg" viewBox={`0 0 ${w} ${h}`} role="img" aria-label="Weight history chart">
        <line x1={pad} y1={h - pad} x2={w - pad} y2={h - pad} stroke="#cbd5e1" strokeWidth="1.5" />
        <line x1={pad} y1={pad} x2={pad} y2={h - pad} stroke="#cbd5e1" strokeWidth="1.5" />
        {pts.length > 1 && (
          <polyline fill="none" stroke="#0284c7" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" points={poly} />
        )}
        {pts.map((p) => (
          <g key={p.id || p.recorded_at}>
            <circle cx={p.x} cy={p.y} r="5" fill="#0d9488" stroke="#ffffff" strokeWidth="2" />
            <text x={p.x} y={p.y - 10} textAnchor="middle" fontSize="11" fontWeight="700" fill="#0f172a">
              {p.weight_kg}kg
            </text>
            <text x={p.x} y={h - 12} textAnchor="middle" fontSize="10" fill="#64748b">
              {String(p.recorded_at).slice(5, 10)}
            </text>
          </g>
        ))}
      </svg>
      <p style={{ fontSize: "0.78rem", color: "#64748b" }}>
        Latest height: <strong>{history[history.length - 1].height_cm} cm</strong> ·{" "}
        {history.length} measurement(s) recorded
      </p>
    </div>
  );
}

function App() {
  const [token, setToken] = useState(() => sessionStorage.getItem("portalToken") || "");
  const [patientIdInput, setPatientIdInput] = useState("");
  const [passwordInput, setPasswordInput] = useState("");
  const [authError, setAuthError] = useState("");
  const [authLoading, setAuthLoading] = useState(false);

  const [record, setRecord] = useState(null);
  const [statusMsg, setStatusMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  // Vitals form
  const [newHeight, setNewHeight] = useState("");
  const [newWeight, setNewWeight] = useState("");

  // Medicine form (Add / Edit)
  const [editingId, setEditingId] = useState(null);
  const [medName, setMedName] = useState("");
  const [medDosage, setMedDosage] = useState("");
  const [medFreq, setMedFreq] = useState("");
  const [medTime, setMedTime] = useState("");
  const [medStatus, setMedStatus] = useState("taken");
  const [medNotes, setMedNotes] = useState("");

  const idleTimerRef = useRef(null);

  const handleLogout = useCallback(async (reason = "") => {
    const activeToken = sessionStorage.getItem("portalToken");
    if (activeToken) {
      try {
        await fetch("/api/logout", {
          method: "POST",
          headers: { Authorization: `Bearer ${activeToken}` },
        });
      } catch (_e) {}
    }
    sessionStorage.removeItem("portalToken");
    setToken("");
    setRecord(null);
    setAuthError(reason);
  }, []);

  const fetchRecord = useCallback(async (activeToken) => {
    const res = await fetch("/api/patient/record", {
      headers: { Authorization: `Bearer ${activeToken}` },
    });
    const data = await res.json();
    if (res.status === 401) {
      await handleLogout(data.error || "Session expired. Please log in again.");
      return;
    }
    if (!res.ok) {
      setErrorMsg(data.error || "Failed to load patient record.");
      return;
    }
    setRecord(data);
    setNewHeight(String(data.patient.heightCm));
    setNewWeight(String(data.patient.weightKg));
  }, [handleLogout]);

  useEffect(() => {
    if (token) {
      fetchRecord(token);
    }
  }, [token, fetchRecord]);

  // 15-minute inactivity auto-logout
  useEffect(() => {
    if (!token) return undefined;
    const resetTimer = () => {
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
      idleTimerRef.current = setTimeout(() => {
        handleLogout("Logged out automatically after 15 minutes of inactivity.");
      }, INACTIVITY_MS);
    };
    const events = ["mousemove", "keydown", "click", "scroll", "touchstart"];
    events.forEach((ev) => window.addEventListener(ev, resetTimer));
    resetTimer();
    return () => {
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
      events.forEach((ev) => window.removeEventListener(ev, resetTimer));
    };
  }, [token, handleLogout]);

  async function handleLogin(e) {
    e.preventDefault();
    setAuthError("");
    const normalizedId = patientIdInput.trim().toUpperCase();
    if (!PATIENT_ID_RE.test(normalizedId)) {
      setAuthError("Invalid Patient ID format. Must be PT-#### (e.g., PT-1002).");
      return;
    }
    if (!passwordInput) {
      setAuthError("Please enter your password.");
      return;
    }

    setAuthLoading(true);
    try {
      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ patientId: normalizedId, password: passwordInput }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || "Login failed.");
        return;
      }
      sessionStorage.setItem("portalToken", data.token);
      setPasswordInput("");
      setToken(data.token);
    } catch (_err) {
      setAuthError("Unable to reach server.");
    } finally {
      setAuthLoading(false);
    }
  }

  async function handleSaveVitals(e) {
    e.preventDefault();
    setErrorMsg("");
    setStatusMsg("");
    const res = await fetch("/api/patient/vitals", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ heightCm: Number(newHeight), weightKg: Number(newWeight) }),
    });
    const data = await res.json();
    if (!res.ok) {
      if (res.status === 401) return handleLogout(data.error);
      setErrorMsg(data.error || "Could not update vitals.");
      return;
    }
    setStatusMsg("Height & weight updated.");
    await fetchRecord(token);
  }

  function startEditMed(m) {
    setEditingId(m.id);
    setMedName(m.medicine_name);
    setMedDosage(m.dosage);
    setMedFreq(m.frequency);
    setMedTime(m.time_taken);
    setMedStatus(m.status);
    setMedNotes(m.notes || "");
  }

  function resetMedForm() {
    setEditingId(null);
    setMedName("");
    setMedDosage("");
    setMedFreq("");
    setMedTime("");
    setMedStatus("taken");
    setMedNotes("");
  }

  async function handleSaveMedicine(e) {
    e.preventDefault();
    setErrorMsg("");
    setStatusMsg("");
    const payload = {
      medicine_name: medName,
      dosage: medDosage,
      frequency: medFreq,
      time_taken: medTime,
      status: medStatus,
      notes: medNotes,
    };
    const url = editingId ? `/api/patient/medicines/${editingId}` : "/api/patient/medicines";
    const method = editingId ? "PUT" : "POST";

    const res = await fetch(url, {
      method,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      if (res.status === 401) return handleLogout(data.error);
      setErrorMsg(data.error || "Could not save medicine entry.");
      return;
    }
    setStatusMsg(editingId ? "Medicine entry updated." : "Medicine entry added.");
    resetMedForm();
    await fetchRecord(token);
  }

  if (!token || !record) {
    return (
      <div className="shell">
        <div className="auth-wrap">
          <div className="card login-card">
            <h2>MEDORA Patient Portal</h2>
            <p className="sub">Sign in with your Patient ID (PT-####) and password.</p>
            {authError && <div className="alert-err">{authError}</div>}
            <form onSubmit={handleLogin}>
              <div className="field">
                <label htmlFor="pid">Patient ID</label>
                <input
                  id="pid"
                  type="text"
                  placeholder="PT-1002"
                  value={patientIdInput}
                  onChange={(e) => setPatientIdInput(e.target.value)}
                  required
                />
              </div>
              <div className="field">
                <label htmlFor="pwd">Password</label>
                <input
                  id="pwd"
                  type="password"
                  placeholder="Enter your password"
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  required
                />
              </div>
              <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                <button className="btn primary" type="submit" disabled={authLoading}>
                  {authLoading ? "Signing in..." : "Sign In"}
                </button>
                <button
                  className="btn"
                  type="button"
                  onClick={() => {
                    setPatientIdInput("PT-1002");
                    setPasswordInput("Portal@1002");
                    setAuthError("");
                  }}
                >
                  Fill Demo (PT-1002)
                </button>
              </div>
            </form>
            <div className="demo-box">
              <strong>Demo Patient:</strong> <code>PT-1002</code> / Password: <code>Portal@1002</code><br />
              <strong>Isolation Test:</strong> <code>PT-1003</code> / Password: <code>Portal@1003</code>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const { patient, vitalsHistory, medicines } = record;

  return (
    <div className="shell">
      <header className="topbar">
        <div className="brand">
          MEDORA <span>Patient Portal</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
          <span style={{ fontSize: "0.88rem", fontWeight: 700 }}>
            {patient.fullName} ({patient.patientId})
          </span>
          <button className="btn danger" type="button" onClick={() => handleLogout("")}>
            Logout
          </button>
        </div>
      </header>

      {errorMsg && <div className="alert-err">{errorMsg}</div>}
      {statusMsg && <div className="alert-ok">{statusMsg}</div>}

      <section className="kpi-grid">
        <div className="kpi">
          <div className="kpi-label">Patient</div>
          <div className="kpi-val" style={{ fontSize: "1.1rem" }}>{patient.fullName}</div>
          <div className="kpi-sub">{patient.patientId}</div>
        </div>
        <div className="kpi">
          <div className="kpi-label">Height</div>
          <div className="kpi-val">{patient.heightCm} cm</div>
          <div className="kpi-sub">Recorded</div>
        </div>
        <div className="kpi">
          <div className="kpi-label">Weight</div>
          <div className="kpi-val">{patient.weightKg} kg</div>
          <div className="kpi-sub">Latest</div>
        </div>
        <div className="kpi">
          <div className="kpi-label">BMI (Auto)</div>
          <div className="kpi-val">{patient.bmi}</div>
          <div className="kpi-sub">{patient.category}</div>
        </div>
      </section>

      <div className="main-grid">
        <section className="card">
          <h2>Weight &amp; Height History</h2>
          <p className="sub">Automatic BMI updates whenever you log new measurements.</p>
          <VitalsChart history={vitalsHistory} />
          <form onSubmit={handleSaveVitals} style={{ marginTop: "14px" }}>
            <div className="row-2">
              <div className="field">
                <label htmlFor="hInput">Height (cm)</label>
                <input id="hInput" type="number" step="0.1" value={newHeight} onChange={(e) => setNewHeight(e.target.value)} required />
              </div>
              <div className="field">
                <label htmlFor="wInput">Weight (kg)</label>
                <input id="wInput" type="number" step="0.1" value={newWeight} onChange={(e) => setNewWeight(e.target.value)} required />
              </div>
            </div>
            <button className="btn primary" type="submit">Log Measurement</button>
          </form>
        </section>

        <section className="card">
          <h2>{editingId ? "Edit Medicine Entry" : "Add Medicine Intake"}</h2>
          <p className="sub">Track doses, timings, status (taken / missed), and notes.</p>
          <form onSubmit={handleSaveMedicine}>
            <div className="row-2">
              <div className="field">
                <label htmlFor="mName">Medicine Name</label>
                <input id="mName" type="text" placeholder="Metformin" value={medName} onChange={(e) => setMedName(e.target.value)} required />
              </div>
              <div className="field">
                <label htmlFor="mDose">Dosage</label>
                <input id="mDose" type="text" placeholder="500 mg" value={medDosage} onChange={(e) => setMedDosage(e.target.value)} required />
              </div>
            </div>
            <div className="row-2">
              <div className="field">
                <label htmlFor="mFreq">Frequency</label>
                <input id="mFreq" type="text" placeholder="Twice daily" value={medFreq} onChange={(e) => setMedFreq(e.target.value)} required />
              </div>
              <div className="field">
                <label htmlFor="mTime">Time Taken</label>
                <input id="mTime" type="text" placeholder="2026-12-04 08:30" value={medTime} onChange={(e) => setMedTime(e.target.value)} required />
              </div>
            </div>
            <div className="row-2">
              <div className="field">
                <label htmlFor="mStatus">Status</label>
                <select id="mStatus" value={medStatus} onChange={(e) => setMedStatus(e.target.value)}>
                  <option value="taken">Taken</option>
                  <option value="missed">Missed</option>
                </select>
              </div>
              <div className="field">
                <label htmlFor="mNotes">Notes</label>
                <input id="mNotes" type="text" placeholder="After breakfast" value={medNotes} onChange={(e) => setMedNotes(e.target.value)} />
              </div>
            </div>
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
              <button className="btn primary" type="submit">{editingId ? "Save Changes" : "Add Entry"}</button>
              {editingId && (
                <button className="btn" type="button" onClick={resetMedForm}>Cancel Edit</button>
              )}
            </div>
          </form>
        </section>
      </div>

      <section className="card">
        <h2>Medicine Intake Log ({medicines.length})</h2>
        <p className="sub">Each entry includes date and time stamps.</p>
        {medicines.length === 0 ? (
          <p className="sub">No medicine entries yet.</p>
        ) : (
          medicines.map((m) => (
            <div className="med-item" key={m.id}>
              <div>
                <strong>{m.medicine_name}</strong> · {m.dosage} ({m.frequency})
                <div style={{ fontSize: "0.83rem", color: "#64748b", marginTop: "3px" }}>
                  Time taken: <strong>{m.time_taken}</strong> · Notes: {m.notes || "—"}
                </div>
                <div style={{ fontSize: "0.75rem", color: "#94a3b8", marginTop: "2px" }}>
                  Logged: {new Date(m.created_at).toLocaleString()} · Updated: {new Date(m.updated_at).toLocaleString()}
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <span className={`badge ${m.status}`}>{m.status.toUpperCase()}</span>
                <button className="btn" type="button" onClick={() => startEditMed(m)}>Edit</button>
              </div>
            </div>
          ))
        )}
      </section>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);

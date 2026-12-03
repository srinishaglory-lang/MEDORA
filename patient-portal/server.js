const crypto = require("crypto");
const path = require("path");
const express = require("express");
const cors = require("cors");
const bcrypt = require("bcrypt");

const { initDb, dbGet, dbAll, dbRun } = require("./db");
const { requireAuth } = require("./middleware/auth");

const app = express();
const PORT = Number(process.env.PORT) || 4000;
const PATIENT_ID_RE = /^PT-\d{4}$/;
const MAX_FAILED_ATTEMPTS = 5;
const LOCK_DURATION_MS = 15 * 60 * 1000;

app.set("trust proxy", 1);

// HTTPS-ready security headers
app.use((_req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "no-referrer");
  res.setHeader("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
  next();
});

app.use(cors());
app.use(express.json({ limit: "100kb" }));
app.use(express.static(path.join(__dirname, "public")));

function computeBmi(heightCm, weightKg) {
  const hMeters = Number(heightCm) / 100;
  if (!hMeters || hMeters <= 0) return { bmi: 0, category: "Unknown" };
  const bmi = Number((Number(weightKg) / (hMeters * hMeters)).toFixed(1));
  let category = "Normal";
  if (bmi < 18.5) category = "Underweight";
  else if (bmi >= 25 && bmi < 30) category = "Overweight";
  else if (bmi >= 30) category = "Obese";
  return { bmi, category };
}

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", service: "medora-patient-portal" });
});

// POST /api/login
app.post("/api/login", async (req, res) => {
  try {
    const patientId = String(req.body?.patientId || "").trim().toUpperCase();
    const password = String(req.body?.password || "");

    if (!PATIENT_ID_RE.test(patientId)) {
      return res.status(400).json({
        error: "Invalid Patient ID format. Expected PT-#### (for example, PT-1002).",
      });
    }
    if (!password) {
      return res.status(400).json({ error: "Password is required." });
    }

    const patient = await dbGet("SELECT * FROM patients WHERE patient_id = ?", [patientId]);
    if (!patient) {
      return res.status(401).json({ error: "Invalid Patient ID or password." });
    }

    const now = Date.now();
    if (patient.locked_until && patient.locked_until > now) {
      const minsLeft = Math.ceil((patient.locked_until - now) / 60000);
      return res.status(423).json({
        error: `Account locked due to 5 failed login attempts. Try again in ${minsLeft} minute(s).`,
        lockedUntil: patient.locked_until,
      });
    }

    // Reset expired lock
    if (patient.locked_until && patient.locked_until <= now) {
      await dbRun(
        "UPDATE patients SET failed_attempts = 0, locked_until = NULL WHERE patient_id = ?",
        [patientId]
      );
      patient.failed_attempts = 0;
    }

    const ok = await bcrypt.compare(password, patient.password_hash);
    if (!ok) {
      const nextAttempts = (patient.failed_attempts || 0) + 1;
      if (nextAttempts >= MAX_FAILED_ATTEMPTS) {
        const lockedUntil = now + LOCK_DURATION_MS;
        await dbRun(
          "UPDATE patients SET failed_attempts = ?, locked_until = ? WHERE patient_id = ?",
          [nextAttempts, lockedUntil, patientId]
        );
        return res.status(423).json({
          error: "Too many failed attempts (5/5). Account locked for 15 minutes.",
          lockedUntil,
        });
      }
      await dbRun(
        "UPDATE patients SET failed_attempts = ? WHERE patient_id = ?",
        [nextAttempts, patientId]
      );
      const remaining = MAX_FAILED_ATTEMPTS - nextAttempts;
      return res.status(401).json({
        error: `Wrong password. ${remaining} attempt(s) remaining before 15-minute lockout.`,
      });
    }

    await dbRun(
      "UPDATE patients SET failed_attempts = 0, locked_until = NULL WHERE patient_id = ?",
      [patientId]
    );

    const token = crypto.randomBytes(32).toString("hex");
    await dbRun(
      "INSERT INTO sessions (token, patient_id, last_activity, created_at) VALUES (?, ?, ?, ?)",
      [token, patientId, now, now]
    );

    return res.json({
      token,
      patient: {
        patientId: patient.patient_id,
        fullName: patient.full_name,
      },
    });
  } catch (err) {
    return res.status(500).json({ error: "Login failed. Please try again." });
  }
});

// POST /api/logout
app.post("/api/logout", requireAuth, async (req, res) => {
  await dbRun("DELETE FROM sessions WHERE token = ?", [req.auth.token]);
  return res.json({ loggedOut: true });
});

// GET /api/patient/record (own record only)
app.get("/api/patient/record", requireAuth, async (req, res) => {
  try {
    const pid = req.auth.patientId;
    const patient = await dbGet(
      "SELECT patient_id, full_name, height_cm, weight_kg, created_at FROM patients WHERE patient_id = ?",
      [pid]
    );
    if (!patient) {
      return res.status(404).json({ error: "Patient record not found." });
    }

    const vitalsHistory = await dbAll(
      "SELECT id, height_cm, weight_kg, recorded_at FROM vitals_history WHERE patient_id = ? ORDER BY recorded_at ASC",
      [pid]
    );
    const medicines = await dbAll(
      `SELECT id, medicine_name, dosage, frequency, time_taken, status, notes, created_at, updated_at
       FROM medicine_logs WHERE patient_id = ? ORDER BY id DESC`,
      [pid]
    );

    return res.json({
      patient: {
        patientId: patient.patient_id,
        fullName: patient.full_name,
        heightCm: patient.height_cm,
        weightKg: patient.weight_kg,
        ...computeBmi(patient.height_cm, patient.weight_kg),
      },
      vitalsHistory,
      medicines,
    });
  } catch (err) {
    return res.status(500).json({ error: "Failed to load patient record." });
  }
});

// POST /api/patient/vitals (log new height/weight for authenticated patient)
app.post("/api/patient/vitals", requireAuth, async (req, res) => {
  try {
    const pid = req.auth.patientId;
    const heightCm = Number(req.body?.heightCm);
    const weightKg = Number(req.body?.weightKg);

    if (!Number.isFinite(heightCm) || heightCm < 30 || heightCm > 260) {
      return res.status(400).json({ error: "Height must be between 30 and 260 cm." });
    }
    if (!Number.isFinite(weightKg) || weightKg < 2 || weightKg > 400) {
      return res.status(400).json({ error: "Weight must be between 2 and 400 kg." });
    }

    const nowIso = new Date().toISOString();
    await dbRun(
      "UPDATE patients SET height_cm = ?, weight_kg = ? WHERE patient_id = ?",
      [heightCm, weightKg, pid]
    );
    const result = await dbRun(
      "INSERT INTO vitals_history (patient_id, height_cm, weight_kg, recorded_at) VALUES (?, ?, ?, ?)",
      [pid, heightCm, weightKg, nowIso]
    );

    return res.status(201).json({
      id: result.lastID,
      height_cm: heightCm,
      weight_kg: weightKg,
      recorded_at: nowIso,
      ...computeBmi(heightCm, weightKg),
    });
  } catch (err) {
    return res.status(500).json({ error: "Failed to save vitals." });
  }
});

// POST /api/patient/medicines
app.post("/api/patient/medicines", requireAuth, async (req, res) => {
  try {
    const pid = req.auth.patientId;
    const medicineName = String(req.body?.medicine_name || "").trim();
    const dosage = String(req.body?.dosage || "").trim();
    const frequency = String(req.body?.frequency || "").trim();
    const timeTaken = String(req.body?.time_taken || "").trim();
    const status = String(req.body?.status || "taken").trim().toLowerCase();
    const notes = String(req.body?.notes || "").trim();

    if (!medicineName || !dosage || !frequency || !timeTaken) {
      return res.status(400).json({ error: "Medicine name, dosage, frequency, and time taken are required." });
    }
    if (!["taken", "missed"].includes(status)) {
      return res.status(400).json({ error: "Status must be 'taken' or 'missed'." });
    }

    const nowIso = new Date().toISOString();
    const result = await dbRun(
      `INSERT INTO medicine_logs
       (patient_id, medicine_name, dosage, frequency, time_taken, status, notes, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [pid, medicineName, dosage, frequency, timeTaken, status, notes, nowIso, nowIso]
    );

    const created = await dbGet("SELECT * FROM medicine_logs WHERE id = ? AND patient_id = ?", [result.lastID, pid]);
    return res.status(201).json({ medicine: created });
  } catch (err) {
    return res.status(500).json({ error: "Failed to add medicine entry." });
  }
});

// PUT /api/patient/medicines/:id (edit only own entry)
app.put("/api/patient/medicines/:id", requireAuth, async (req, res) => {
  try {
    const pid = req.auth.patientId;
    const medId = Number(req.params.id);
    if (!Number.isInteger(medId) || medId <= 0) {
      return res.status(400).json({ error: "Invalid medicine entry ID." });
    }

    const existing = await dbGet("SELECT * FROM medicine_logs WHERE id = ? AND patient_id = ?", [medId, pid]);
    if (!existing) {
      return res.status(404).json({ error: "Medicine entry not found." });
    }

    const medicineName = String(req.body?.medicine_name || existing.medicine_name).trim();
    const dosage = String(req.body?.dosage || existing.dosage).trim();
    const frequency = String(req.body?.frequency || existing.frequency).trim();
    const timeTaken = String(req.body?.time_taken || existing.time_taken).trim();
    const status = String(req.body?.status || existing.status).trim().toLowerCase();
    const notes = req.body?.notes !== undefined ? String(req.body.notes).trim() : existing.notes;

    if (!["taken", "missed"].includes(status)) {
      return res.status(400).json({ error: "Status must be 'taken' or 'missed'." });
    }

    const nowIso = new Date().toISOString();
    await dbRun(
      `UPDATE medicine_logs
       SET medicine_name = ?, dosage = ?, frequency = ?, time_taken = ?, status = ?, notes = ?, updated_at = ?
       WHERE id = ? AND patient_id = ?`,
      [medicineName, dosage, frequency, timeTaken, status, notes, nowIso, medId, pid]
    );

    const updated = await dbGet("SELECT * FROM medicine_logs WHERE id = ? AND patient_id = ?", [medId, pid]);
    return res.json({ medicine: updated });
  } catch (err) {
    return res.status(500).json({ error: "Failed to update medicine entry." });
  }
});

if (require.main === module) {
  initDb()
    .then(() => {
      app.listen(PORT, "127.0.0.1", () => {
        console.log(`MEDORA Patient Portal running at http://127.0.0.1:${PORT}`);
      });
    })
    .catch((err) => {
      console.error("Failed to initialize portal database:", err);
      process.exit(1);
    });
}

module.exports = { app, initDb };

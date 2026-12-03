const path = require("path");
const sqlite3 = require("sqlite3").verbose();
const bcrypt = require("bcrypt");

const DB_PATH = path.join(__dirname, "portal.db");
const db = new sqlite3.Database(DB_PATH);

function dbRun(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) reject(err);
      else resolve({ lastID: this.lastID, changes: this.changes });
    });
  });
}

function dbGet(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
}

function dbAll(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
}

async function initDb() {
  await dbRun("PRAGMA foreign_keys = ON");

  await dbRun(`
    CREATE TABLE IF NOT EXISTS patients (
      patient_id TEXT PRIMARY KEY,
      full_name TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      height_cm REAL NOT NULL,
      weight_kg REAL NOT NULL,
      failed_attempts INTEGER NOT NULL DEFAULT 0,
      locked_until INTEGER DEFAULT NULL,
      created_at TEXT NOT NULL
    )
  `);

  await dbRun(`
    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      patient_id TEXT NOT NULL,
      last_activity INTEGER NOT NULL,
      created_at INTEGER NOT NULL,
      FOREIGN KEY (patient_id) REFERENCES patients(patient_id) ON DELETE CASCADE
    )
  `);

  await dbRun(`
    CREATE TABLE IF NOT EXISTS vitals_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      patient_id TEXT NOT NULL,
      height_cm REAL NOT NULL,
      weight_kg REAL NOT NULL,
      recorded_at TEXT NOT NULL,
      FOREIGN KEY (patient_id) REFERENCES patients(patient_id) ON DELETE CASCADE
    )
  `);

  await dbRun(`
    CREATE TABLE IF NOT EXISTS medicine_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      patient_id TEXT NOT NULL,
      medicine_name TEXT NOT NULL,
      dosage TEXT NOT NULL,
      frequency TEXT NOT NULL,
      time_taken TEXT NOT NULL,
      status TEXT NOT NULL CHECK (status IN ('taken', 'missed')),
      notes TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (patient_id) REFERENCES patients(patient_id) ON DELETE CASCADE
    )
  `);

  const existing1002 = await dbGet("SELECT patient_id FROM patients WHERE patient_id = ?", ["PT-1002"]);
  if (!existing1002) {
    const hash1002 = await bcrypt.hash("Portal@1002", 10);
    const nowIso = new Date().toISOString();
    await dbRun(
      `INSERT INTO patients (patient_id, full_name, password_hash, height_cm, weight_kg, created_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
      ["PT-1002", "Aarav Sharma", hash1002, 174, 72.5, nowIso]
    );

    const vitalsSeed = [
      ["PT-1002", 174, 76.0, "2026-08-05T09:00:00Z"],
      ["PT-1002", 174, 75.1, "2026-09-05T09:00:00Z"],
      ["PT-1002", 174, 74.2, "2026-10-05T09:00:00Z"],
      ["PT-1002", 174, 73.4, "2026-11-05T09:00:00Z"],
      ["PT-1002", 174, 72.5, "2026-12-03T09:00:00Z"],
    ];
    for (const v of vitalsSeed) {
      await dbRun(
        "INSERT INTO vitals_history (patient_id, height_cm, weight_kg, recorded_at) VALUES (?, ?, ?, ?)",
        v
      );
    }

    const medsSeed = [
      ["PT-1002", "Metformin", "500 mg", "Twice daily", "2026-12-03 08:15", "taken", "Taken after breakfast", nowIso, nowIso],
      ["PT-1002", "Atorvastatin", "20 mg", "Once nightly", "2026-12-02 22:00", "taken", "No side effects", nowIso, nowIso],
      ["PT-1002", "Vitamin D3", "1000 IU", "Once daily", "2026-12-02 13:30", "missed", "Forgot during travel", nowIso, nowIso],
    ];
    for (const m of medsSeed) {
      await dbRun(
        `INSERT INTO medicine_logs
         (patient_id, medicine_name, dosage, frequency, time_taken, status, notes, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        m
      );
    }
  }

  // Second sample patient (PT-1003) to demonstrate strict tenant isolation
  const existing1003 = await dbGet("SELECT patient_id FROM patients WHERE patient_id = ?", ["PT-1003"]);
  if (!existing1003) {
    const hash1003 = await bcrypt.hash("Portal@1003", 10);
    const nowIso = new Date().toISOString();
    await dbRun(
      `INSERT INTO patients (patient_id, full_name, password_hash, height_cm, weight_kg, created_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
      ["PT-1003", "Meera Nair", hash1003, 162, 58.0, nowIso]
    );
    await dbRun(
      "INSERT INTO vitals_history (patient_id, height_cm, weight_kg, recorded_at) VALUES (?, ?, ?, ?)",
      ["PT-1003", 162, 58.0, nowIso]
    );
    await dbRun(
      `INSERT INTO medicine_logs
       (patient_id, medicine_name, dosage, frequency, time_taken, status, notes, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      ["PT-1003", "Albuterol Inhaler", "2 puffs", "As needed", "2026-12-03 07:45", "taken", "Morning wheeze", nowIso, nowIso]
    );
  }
}

module.exports = { db, dbRun, dbGet, dbAll, initDb };

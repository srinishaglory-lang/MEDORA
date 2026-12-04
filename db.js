const path = require('path');
const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcrypt');

const dbPath = path.resolve(__dirname, process.env.PORTAL_DB_PATH || './medora_appointments.db');
const db = new sqlite3.Database(dbPath);

function dbGet(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) return reject(err);
      resolve(row || null);
    });
  });
}

function dbAll(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) return reject(err);
      resolve(rows || []);
    });
  });
}

function dbRun(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function onRun(err) {
      if (err) return reject(err);
      resolve({ lastID: this.lastID, changes: this.changes });
    });
  });
}

async function ensureColumn(table, column, colDef) {
  const cols = await dbAll(`PRAGMA table_info(${table})`);
  if (!cols.some((c) => c.name === column)) {
    await dbRun(`ALTER TABLE ${table} ADD COLUMN ${column} ${colDef}`);
  }
}

async function initDb() {
  await dbRun('PRAGMA foreign_keys = ON');

  await dbRun(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      role TEXT NOT NULL CHECK (role IN ('patient', 'doctor', 'admin')),
      code TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      phone TEXT NOT NULL DEFAULT '',
      age INTEGER,
      gender TEXT NOT NULL DEFAULT 'Prefer not to say',
      blood_group TEXT NOT NULL DEFAULT 'Unknown',
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL
    )
  `);

  await dbRun(`
    CREATE TABLE IF NOT EXISTS doctors (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER UNIQUE NOT NULL,
      doctor_code TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      specialty TEXT NOT NULL,
      available_days TEXT NOT NULL DEFAULT '["Mon","Tue","Wed","Thu","Fri","Sat"]',
      available_slots TEXT NOT NULL DEFAULT '["09:00 AM","09:30 AM","10:00 AM","10:30 AM","11:00 AM","11:30 AM","02:00 PM","02:30 PM","03:00 PM","04:00 PM"]',
      active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);

  await dbRun(`
    CREATE TABLE IF NOT EXISTS appointments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      patient_id INTEGER,
      guest_name TEXT NOT NULL DEFAULT '',
      guest_phone TEXT NOT NULL DEFAULT '',
      doctor_id INTEGER NOT NULL,
      date TEXT NOT NULL,
      time_slot TEXT NOT NULL,
      reason TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'completed', 'cancelled')),
      is_emergency INTEGER NOT NULL DEFAULT 0,
      token_number INTEGER NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (patient_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE CASCADE
    )
  `);
  await ensureColumn('appointments', 'is_emergency', 'INTEGER NOT NULL DEFAULT 0');
  await ensureColumn('appointments', 'guest_name', "TEXT NOT NULL DEFAULT ''");
  await ensureColumn('appointments', 'guest_phone', "TEXT NOT NULL DEFAULT ''");

  // Database-enforced double-booking prevention for active slots
  await dbRun(`
    CREATE UNIQUE INDEX IF NOT EXISTS idx_no_double_booking
    ON appointments(doctor_id, date, time_slot)
    WHERE status IN ('pending', 'confirmed')
  `);

  await dbRun(`
    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL,
      role TEXT NOT NULL,
      created_at INTEGER NOT NULL,
      expires_at INTEGER NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);

  const userCount = await dbGet('SELECT COUNT(*) AS cnt FROM users');
  if (userCount && userCount.cnt === 0) {
    const nowIso = new Date().toISOString();
    const patientHash = await bcrypt.hash('patient123', 10);
    const doctorHash = await bcrypt.hash('doctor123', 10);
    const adminHash = await bcrypt.hash('admin123', 10);

    // Demo Patients
    const p1 = await dbRun(
      `INSERT INTO users (role, code, name, email, phone, age, gender, blood_group, password_hash, created_at)
       VALUES ('patient', 'PT-1001', 'Aarav Sharma', 'aarav@medora.ai', '+91 98765 43210', 29, 'Male', 'O+', ?, ?)`,
      [patientHash, nowIso]
    );
    await dbRun(
      `INSERT INTO users (role, code, name, email, phone, age, gender, blood_group, password_hash, created_at)
       VALUES ('patient', 'PT-1002', 'Meera Nair', 'meera@medora.ai', '+91 98765 11223', 34, 'Female', 'A+', ?, ?)`,
      [patientHash, nowIso]
    );

    // Demo Admin
    await dbRun(
      `INSERT INTO users (role, code, name, email, phone, password_hash, created_at)
       VALUES ('admin', 'ADM-01', 'Clinic Administrator', 'admin@medora.ai', '+91 90000 00001', ?, ?)`,
      [adminHash, nowIso]
    );

    // Sample Doctors
    const sampleDoctors = [
      {
        code: 'DR-101',
        name: 'Dr. A. Kavitha',
        email: 'kavitha@medora.ai',
        specialty: 'General Medicine',
        days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
        slots: ['09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '02:00 PM', '03:00 PM', '04:00 PM'],
      },
      {
        code: 'DR-102',
        name: 'Dr. R. Menon',
        email: 'menon@medora.ai',
        specialty: 'Cardiology',
        days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
        slots: ['09:30 AM', '10:30 AM', '11:30 AM', '02:30 PM', '03:30 PM', '04:30 PM'],
      },
      {
        code: 'DR-103',
        name: 'Dr. S. Priya',
        email: 'priya@medora.ai',
        specialty: 'Pediatrics',
        days: ['Mon', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        slots: ['09:00 AM', '10:00 AM', '11:00 AM', '12:00 PM', '03:00 PM', '04:00 PM', '05:00 PM'],
      },
    ];

    let firstDoctorId = null;
    for (const d of sampleDoctors) {
      const u = await dbRun(
        `INSERT INTO users (role, code, name, email, phone, password_hash, created_at)
         VALUES ('doctor', ?, ?, ?, '+91 98000 00100', ?, ?)`,
        [d.code, d.name, d.email, doctorHash, nowIso]
      );
      const doc = await dbRun(
        `INSERT INTO doctors (user_id, doctor_code, name, email, specialty, available_days, available_slots, active, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?)`,
        [u.lastID, d.code, d.name, d.email, d.specialty, JSON.stringify(d.days), JSON.stringify(d.slots), nowIso]
      );
      if (!firstDoctorId) firstDoctorId = doc.lastID;
    }

    // Seed one future sample appointment for PT-1001
    const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
    if (firstDoctorId) {
      await dbRun(
        `INSERT INTO appointments (patient_id, doctor_id, date, time_slot, reason, status, token_number, created_at, updated_at)
         VALUES (?, ?, ?, '10:00 AM', 'Annual preventive checkup', 'confirmed', 1, ?, ?)`,
        [p1.lastID, firstDoctorId, tomorrow, nowIso, nowIso]
      );
    }
  }

  // Ensure additional specialized doctors exist even on pre-existing DBs
  const extraDoctors = [
    {
      code: 'DR-104',
      name: 'Dr. V. Natarajan',
      email: 'natarajan@medora.ai',
      specialty: 'ENT',
      days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
      slots: ['09:00 AM', '10:00 AM', '11:00 AM', '02:00 PM', '03:30 PM', '05:00 PM'],
    },
    {
      code: 'DR-105',
      name: 'Dr. N. Kapoor',
      email: 'kapoor@medora.ai',
      specialty: 'Dermatology',
      days: ['Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
      slots: ['10:00 AM', '11:00 AM', '12:00 PM', '02:30 PM', '04:00 PM'],
    },
    {
      code: 'DR-106',
      name: 'Dr. K. Raghavan',
      email: 'raghavan@medora.ai',
      specialty: 'Neurology',
      days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      slots: ['09:00 AM', '10:30 AM', '12:00 PM', '03:00 PM', '04:30 PM'],
    },
    {
      code: 'DR-107',
      name: 'Dr. M. Deshmukh',
      email: 'deshmukh@medora.ai',
      specialty: 'Orthopedics',
      days: ['Mon', 'Tue', 'Thu', 'Fri', 'Sat'],
      slots: ['09:30 AM', '11:00 AM', '02:00 PM', '03:30 PM', '05:00 PM'],
    },
    {
      code: 'DR-108',
      name: 'Dr. P. Iyer',
      email: 'iyer@medora.ai',
      specialty: 'Pulmonology',
      days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      slots: ['09:00 AM', '10:00 AM', '11:30 AM', '02:30 PM', '04:00 PM'],
    },
    {
      code: 'DR-109',
      name: 'Dr. R. Verma',
      email: 'verma@medora.ai',
      specialty: 'Emergency Medicine',
      days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      slots: ['08:00 AM', '09:00 AM', '10:00 AM', '11:00 AM', '02:00 PM', '04:00 PM', '06:00 PM'],
    },
  ];
  const docHash = await bcrypt.hash('doctor123', 10);
  const nowIso2 = new Date().toISOString();
  for (const d of extraDoctors) {
    const exists = await dbGet('SELECT id FROM doctors WHERE doctor_code = ? OR email = ?', [d.code, d.email]);
    if (!exists) {
      const u = await dbRun(
        `INSERT INTO users (role, code, name, email, phone, password_hash, created_at)
         VALUES ('doctor', ?, ?, ?, '+91 98000 00100', ?, ?)`,
        [d.code, d.name, d.email, docHash, nowIso2]
      );
      await dbRun(
        `INSERT INTO doctors (user_id, doctor_code, name, email, specialty, available_days, available_slots, active, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?)`,
        [u.lastID, d.code, d.name, d.email, d.specialty, JSON.stringify(d.days), JSON.stringify(d.slots), nowIso2]
      );
    }
  }
}

module.exports = { db, initDb, dbGet, dbAll, dbRun };

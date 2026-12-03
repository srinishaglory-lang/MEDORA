-- MEDORA AI - SQL Testing Database Schema & Seed Data
-- Compatible with SQLite (e.g. test_medora.db)

PRAGMA foreign_keys = ON;

-- 1. Auth Users (used by Node.js/Express JWT auth)
CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    created_at TEXT NOT NULL
);

-- 2. Patients
CREATE TABLE IF NOT EXISTS patients (
    patient_id TEXT PRIMARY KEY,
    full_name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    phone TEXT NOT NULL,
    age INTEGER,
    gender TEXT NOT NULL DEFAULT 'Prefer not to say',
    blood_group TEXT NOT NULL DEFAULT 'Unknown',
    password_hash TEXT NOT NULL,
    created_at TEXT NOT NULL
);

-- 3. Patient Sessions
CREATE TABLE IF NOT EXISTS patient_sessions (
    token TEXT PRIMARY KEY,
    patient_id TEXT NOT NULL,
    created_at TEXT NOT NULL,
    FOREIGN KEY (patient_id) REFERENCES patients(patient_id) ON DELETE CASCADE
);

-- 4. Appointments
CREATE TABLE IF NOT EXISTS appointments (
    id TEXT PRIMARY KEY,
    patient_id TEXT NOT NULL,
    doctor TEXT NOT NULL,
    mode TEXT NOT NULL,
    date TEXT NOT NULL,
    time TEXT NOT NULL,
    reason TEXT NOT NULL,
    created_at TEXT NOT NULL,
    FOREIGN KEY (patient_id) REFERENCES patients(patient_id) ON DELETE CASCADE
); 

-- 5. Medications
CREATE TABLE IF NOT EXISTS medications (
    id TEXT PRIMARY KEY,
    patient_id TEXT NOT NULL,
    name TEXT NOT NULL,
    time TEXT NOT NULL,
    taken INTEGER NOT NULL DEFAULT 0,
    FOREIGN KEY (patient_id) REFERENCES patients(patient_id) ON DELETE CASCADE
);

-- 6. Medical Records
CREATE TABLE IF NOT EXISTS medical_records (
    id TEXT PRIMARY KEY,
    patient_id TEXT NOT NULL,
    title TEXT NOT NULL,
    summary TEXT NOT NULL,
    status_label TEXT NOT NULL,
    badge_cls TEXT NOT NULL DEFAULT 'low',
    created_at TEXT NOT NULL,
    FOREIGN KEY (patient_id) REFERENCES patients(patient_id) ON DELETE CASCADE
);

-- 7. Triage Queue
CREATE TABLE IF NOT EXISTS triage_queue (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    priority TEXT NOT NULL,
    priority_label TEXT NOT NULL,
    complaint TEXT NOT NULL,
    vitals TEXT NOT NULL,
    triage_summary TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'Waiting'
);

-- 8. Doctors
CREATE TABLE IF NOT EXISTS doctors (
    login_id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    specialty TEXT NOT NULL,
    passcode_hash TEXT NOT NULL
);

-- 9. Doctor Sessions
CREATE TABLE IF NOT EXISTS doctor_sessions (
    token TEXT PRIMARY KEY,
    login_id TEXT NOT NULL,
    created_at TEXT NOT NULL,
    FOREIGN KEY (login_id) REFERENCES doctors(login_id) ON DELETE CASCADE
);

-- 10. Emergency SOS Logs
CREATE TABLE IF NOT EXISTS emergency_logs (
    id TEXT PRIMARY KEY,
    latitude REAL,
    longitude REAL,
    maps_url TEXT NOT NULL,
    created_at TEXT NOT NULL
);

-- ==================== TEST SEED DATA ====================

INSERT OR IGNORE INTO users (id, name, email, password_hash, created_at) VALUES
(1, 'Test User', 'testuser@medora.ai', '$2b$10$testingplaceholderhash0000000000000000000000000000000', '2026-12-04T00:00:00Z'),
(2, 'Aarav Sharma', 'aarav@medora.ai', '$2b$10$testingplaceholderhash0000000000000000000000000000000', '2026-12-04T00:00:00Z');

INSERT OR IGNORE INTO patients (patient_id, full_name, email, phone, age, gender, blood_group, password_hash, created_at) VALUES
('PT-1001', 'Aarav Sharma', 'aarav@medora.ai', '+91 98765 43210', 29, 'Male', 'O+', 'test-salt$test-hash', '2026-12-04T00:00:00'),
('PT-1002', 'Diya Nair', 'diya.test@medora.ai', '+91 91234 56780', 34, 'Female', 'A+', 'test-salt$test-hash', '2026-12-04T00:00:00');

INSERT OR IGNORE INTO doctors (login_id, name, specialty, passcode_hash) VALUES
('DR-101', 'Dr. A. Kavitha', 'General Medicine', 'a665a45920422f9d417e4867efdc4fb8a04a1f3fff1fa07e998e86f7f7a27ae3'),
('DR-102', 'Dr. R. Menon', 'Cardiology', 'a665a45920422f9d417e4867efdc4fb8a04a1f3fff1fa07e998e86f7f7a27ae3'),
('DR-103', 'Dr. S. Priya', 'Pediatrics', 'a665a45920422f9d417e4867efdc4fb8a04a1f3fff1fa07e998e86f7f7a27ae3');

INSERT OR IGNORE INTO appointments (id, patient_id, doctor, mode, date, time, reason, created_at) VALUES
('a-test-1', 'PT-1001', 'General Medicine — Dr. A. Kavitha', 'Video Tele-Consult', '2026-12-05', '10:30 AM', 'Test follow-up consultation', '2026-12-04T00:00:00'),
('a-test-2', 'PT-1002', 'Cardiology — Dr. R. Menon', 'In-Clinic Visit', '2026-12-06', '03:00 PM', 'Routine ECG & BP review', '2026-12-04T00:00:00');

INSERT OR IGNORE INTO medications (id, patient_id, name, time, taken) VALUES
('m-test-1', 'PT-1001', 'Metformin 500mg', '08:00 AM · After breakfast', 1),
('m-test-2', 'PT-1001', 'Vitamin D3 1000 IU', '01:00 PM · After lunch', 0),
('m-test-3', 'PT-1002', 'Atorvastatin 10mg', '09:30 PM · Before sleep', 0);

INSERT OR IGNORE INTO medical_records (id, patient_id, title, summary, status_label, badge_cls, created_at) VALUES
('rec-test-1', 'PT-1001', 'Complete Blood Count (CBC)', 'Hemoglobin 13.8 g/dL, WBC Normal (Test Record)', 'Normal', 'low', '2026-12-04T00:00:00'),
('rec-test-2', 'PT-1002', 'Lipid Profile Panel', 'LDL 95 mg/dL, HDL 52 mg/dL (Test Record)', 'Optimal', 'low', '2026-12-04T00:00:00');

INSERT OR IGNORE INTO triage_queue (id, name, priority, priority_label, complaint, vitals, triage_summary, status) VALUES
('P-TEST-1', 'Arjun Krishnan, 54M', 'high', 'Urgent', 'Exertional chest tightness (Test Case)', 'BP 156/94 · HR 102 bpm · SpO2 96%', 'Rule out ACS; immediate ECG recommended.', 'Waiting'),
('P-TEST-2', 'Meenakshi Sundaram, 31F', 'medium', 'Moderate', 'High fever 102.2°F × 3 days (Test Case)', 'BP 114/76 · HR 96 bpm · SpO2 99%', 'Evaluate viral fever vs. dengue panel.', 'Waiting');

INSERT OR IGNORE INTO emergency_logs (id, latitude, longitude, maps_url, created_at) VALUES
('SOS-TEST-1', 13.0827, 80.2707, 'https://www.google.com/maps/search/hospitals+near+13.0827,80.2707', '2026-12-04T00:00:00');

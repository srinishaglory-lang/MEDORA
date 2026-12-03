"""Storage abstraction for MEDORA AI supporting Supabase (PostgREST) and local SQLite."""

from __future__ import annotations

import hashlib
import hmac
import json
import os
import secrets
import sqlite3
import urllib.error
import urllib.parse
import urllib.request
from contextlib import contextmanager
from datetime import datetime
from pathlib import Path
from typing import Any, Iterator, Protocol


def load_env_file(env_path: Path) -> None:
    """Load key=value pairs from a .env file into os.environ without overwriting existing vars."""
    if not env_path.is_file():
        return
    for raw_line in env_path.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, val = line.split("=", 1)
        key = key.strip()
        val = val.strip().strip('"').strip("'")
        if key:
            os.environ.setdefault(key, val)


def hash_passcode(passcode: str) -> str:
    """Hash clinician passcode using SHA-256."""
    return hashlib.sha256(passcode.encode("utf-8")).hexdigest()


def hash_password_salted(password: str) -> str:
    """Hash patient password using per-user salt and PBKDF2-HMAC-SHA256."""
    salt = secrets.token_hex(16)
    digest = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), bytes.fromhex(salt), 100_000).hex()
    return f"{salt}${digest}"


def verify_password_salted(password: str, stored: str) -> bool:
    """Verify a plaintext password against a stored salt$digest string."""
    if "$" not in (stored or ""):
        return False
    salt, expected = stored.split("$", 1)
    try:
        actual = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), bytes.fromhex(salt), 100_000).hex()
    except ValueError:
        return False
    return hmac.compare_digest(actual, expected)


def serialize_patient(row: dict[str, Any] | sqlite3.Row) -> dict[str, Any]:
    """Convert a patient DB row into a safe API response object."""
    return {
        "patientId": row["patient_id"],
        "fullName": row["full_name"],
        "email": row["email"],
        "phone": row["phone"],
        "age": row["age"],
        "gender": row["gender"],
        "bloodGroup": row["blood_group"],
    }


def _next_patient_id(existing_ids: list[str]) -> str:
    """Compute the next sequential PT-XXXX identifier from existing patient IDs."""
    max_num = 1000
    for pid in existing_ids:
        if isinstance(pid, str) and pid.startswith("PT-"):
            try:
                max_num = max(max_num, int(pid.split("-", 1)[1]))
            except ValueError:
                pass
    return f"PT-{max_num + 1}"


def _demo_seed_data() -> dict[str, Any]:
    """Return initial demo records shared by SQLite and Supabase seeders."""
    now_iso = datetime.now().isoformat(timespec="seconds")
    return {
        "patient": {
            "patient_id": "PT-1001",
            "full_name": "Aarav Sharma",
            "email": "aarav@medora.ai",
            "phone": "+91 98765 43210",
            "age": 29,
            "gender": "Male",
            "blood_group": "O+",
            "password_hash": hash_password_salted("patient123"),
            "created_at": now_iso,
        },
        "appointment": {
            "id": "a1",
            "patient_id": "PT-1001",
            "doctor": "General Medicine — Dr. A. Kavitha",
            "mode": "Video Tele-Consult",
            "date": "2026-12-04",
            "time": "11:30 AM",
            "reason": "Annual preventive checkup & lab review",
            "created_at": now_iso,
        },
        "medications": [
            {"id": "m1", "patient_id": "PT-1001", "name": "Metformin 500mg", "time": "08:00 AM · After breakfast", "taken": 1},
            {"id": "m2", "patient_id": "PT-1001", "name": "Cetirizine 10mg", "time": "09:30 PM · Before sleep", "taken": 0},
            {"id": "m3", "patient_id": "PT-1001", "name": "Vitamin D3 1000 IU", "time": "01:00 PM · After lunch", "taken": 0},
        ],
        "medical_records": [
            {
                "id": "rec-1",
                "patient_id": "PT-1001",
                "title": "Complete Blood Count (CBC) & CRP Panel",
                "summary": "Ordered by Dr. A. Kavitha · 18 Nov 2026 · Hemoglobin 13.8 g/dL, WBC Normal",
                "status_label": "Normal",
                "badge_cls": "low",
                "created_at": now_iso,
            },
            {
                "id": "rec-2",
                "patient_id": "PT-1001",
                "title": "Lipid & HbA1c Metabolic Check",
                "summary": "Ordered by Dr. R. Menon · 02 Nov 2026 · HbA1c 5.6%, LDL 98 mg/dL",
                "status_label": "Optimal",
                "badge_cls": "low",
                "created_at": now_iso,
            },
            {
                "id": "rec-3",
                "patient_id": "PT-1001",
                "title": "Active Prescription: Seasonal Allergic Rhinitis",
                "summary": "Cetirizine 10mg (Bedtime) · Montelukast 10mg · Saline Nasal Spray",
                "status_label": "Active Rx",
                "badge_cls": "info",
                "created_at": now_iso,
            },
            {
                "id": "rec-4",
                "patient_id": "PT-1001",
                "title": "Chest X-Ray (PA View)",
                "summary": "Radiology Dept · 14 Sep 2026 · Clear lung fields, normal cardiac silhouette",
                "status_label": "Cleared",
                "badge_cls": "low",
                "created_at": now_iso,
            },
        ],
        "triage_queue": [
            {
                "id": "P-1042",
                "name": "Arjun Krishnan, 54M",
                "priority": "high",
                "priority_label": "Urgent",
                "complaint": "Exertional chest tightness & mild diaphoresis (2 hrs)",
                "vitals": "BP 156/94 · HR 102 bpm · SpO2 96% · Temp 98.4°F",
                "triage_summary": "Rule out acute coronary syndrome (ACS) vs. unstable angina. Recommend immediate ECG & Troponin-I.",
                "status": "Waiting",
            },
            {
                "id": "P-1043",
                "name": "Meenakshi Sundaram, 31F",
                "priority": "medium",
                "priority_label": "Moderate",
                "complaint": "High fever (102.2°F) with myalgia & retro-orbital headache × 3 days",
                "vitals": "BP 114/76 · HR 96 bpm · SpO2 99% · Temp 102.2°F",
                "triage_summary": "Acute febrile illness; evaluate for viral fever vs. dengue/typhoid panel (CBC, NS1 antigen).",
                "status": "Waiting",
            },
            {
                "id": "P-1044",
                "name": "Rohan Sharma, 8M",
                "priority": "medium",
                "priority_label": "Moderate",
                "complaint": "Persistent dry cough & evening wheeze × 4 days",
                "vitals": "HR 104 bpm · RR 24/min · SpO2 97% · Temp 99.6°F",
                "triage_summary": "Suspected reactive airway / post-viral bronchospasm. Auscultate lung fields; consider nebulization.",
                "status": "Waiting",
            },
            {
                "id": "P-1045",
                "name": "Lakshmi Narayanan, 63F",
                "priority": "low",
                "priority_label": "Routine",
                "complaint": "Follow-up for Type 2 Diabetes & Hypertension medication refill",
                "vitals": "BP 128/80 · HR 74 bpm · SpO2 99% · FBS 112 mg/dL",
                "triage_summary": "Stable chronic parameters. Review recent HbA1c and renew 90-day maintenance prescription.",
                "status": "Waiting",
            },
        ],
        "doctors": [
            {"login_id": "DR-101", "name": "Dr. A. Kavitha", "specialty": "General Medicine", "passcode_hash": hash_passcode("medora123")},
            {"login_id": "DR-102", "name": "Dr. R. Menon", "specialty": "Cardiology", "passcode_hash": hash_passcode("cardio123")},
            {"login_id": "DR-103", "name": "Dr. S. Priya", "specialty": "Pediatrics", "passcode_hash": hash_passcode("pedia123")},
        ],
    }


class StorageBackend(Protocol):
    """Protocol implemented by SQLiteBackend and SupabaseBackend."""

    backend_name: str

    def init_db(self) -> None: ...
    def verify_doctor_token(self, token: str) -> dict[str, str] | None: ...
    def verify_patient_token(self, token: str) -> dict[str, Any] | None: ...
    def get_patient_records(self, patient_id: str) -> list[dict[str, Any]]: ...
    def get_appointments(self, patient_id: str) -> list[dict[str, Any]]: ...
    def create_appointment(self, appt: dict[str, Any]) -> None: ...
    def delete_appointment(self, appt_id: str, patient_id: str) -> None: ...
    def get_medications(self, patient_id: str) -> list[dict[str, Any]]: ...
    def create_medication(self, med: dict[str, Any]) -> None: ...
    def toggle_medication(self, med_id: str, patient_id: str) -> bool | None: ...
    def delete_medication(self, med_id: str, patient_id: str) -> bool: ...
    def get_triage_queue(self) -> list[dict[str, Any]]: ...
    def get_triage_patient(self, patient_id: str) -> dict[str, Any] | None: ...
    def complete_triage_patient(self, patient_id: str) -> bool: ...
    def save_triage_soap(self, patient_id: str, exam_findings: str, soap_note: str) -> bool: ...
    def upsert_triage_entry(self, entry: dict[str, Any]) -> None: ...
    def add_medical_record(self, record: dict[str, Any]) -> None: ...
    def log_emergency_sos(self, sos_id: str, lat: Any, lng: Any, maps_url: str, created_at: str) -> None: ...
    def get_all_appointments(self) -> list[dict[str, Any]]: ...
    def update_appointment_status(self, appt_id: str, status: str) -> bool: ...
    def get_emergency_logs(self) -> list[dict[str, Any]]: ...
    def get_system_stats(self) -> dict[str, Any]: ...
    def register_patient(
        self,
        full_name: str,
        email: str,
        phone: str,
        age: int | None,
        gender: str,
        blood_group: str,
        password: str,
    ) -> tuple[str, dict[str, Any]] | None: ...
    def login_patient(self, identifier: str, password: str) -> tuple[str, dict[str, Any]] | None: ...
    def logout_patient(self, token: str) -> None: ...
    def login_doctor(self, login_id: str, passcode: str) -> tuple[str, dict[str, str]] | None: ...
    def logout_doctor(self, token: str) -> None: ...


class SQLiteBackend:
    """Local SQLite storage backend."""

    backend_name = "sqlite3"

    def __init__(self, db_path: Path) -> None:
        self.db_path = db_path

    @contextmanager
    def _conn(self) -> Iterator[sqlite3.Connection]:
        conn = sqlite3.connect(self.db_path)
        conn.row_factory = sqlite3.Row
        try:
            yield conn
        finally:
            conn.close()

    @staticmethod
    def _ensure_column(conn: sqlite3.Connection, table: str, column: str, col_def: str) -> None:
        cols = {row["name"] for row in conn.execute(f"PRAGMA table_info({table})").fetchall()}
        if column not in cols:
            conn.execute(f"ALTER TABLE {table} ADD COLUMN {column} {col_def}")

    def init_db(self) -> None:
        with self._conn() as conn:
            conn.execute(
                """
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
                )
                """
            )
            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS patient_sessions (
                    token TEXT PRIMARY KEY,
                    patient_id TEXT NOT NULL,
                    created_at TEXT NOT NULL
                )
                """
            )
            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS appointments (
                    id TEXT PRIMARY KEY,
                    patient_id TEXT NOT NULL DEFAULT 'PT-1001',
                    doctor TEXT NOT NULL,
                    mode TEXT NOT NULL,
                    date TEXT NOT NULL,
                    time TEXT NOT NULL,
                    reason TEXT NOT NULL,
                    created_at TEXT NOT NULL
                )
                """
            )
            self._ensure_column(conn, "appointments", "patient_id", "TEXT NOT NULL DEFAULT 'PT-1001'")
            self._ensure_column(conn, "appointments", "status", "TEXT NOT NULL DEFAULT 'Scheduled'")
            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS medications (
                    id TEXT PRIMARY KEY,
                    patient_id TEXT NOT NULL DEFAULT 'PT-1001',
                    name TEXT NOT NULL,
                    time TEXT NOT NULL,
                    taken INTEGER NOT NULL DEFAULT 0
                )
                """
            )
            self._ensure_column(conn, "medications", "patient_id", "TEXT NOT NULL DEFAULT 'PT-1001'")
            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS medical_records (
                    id TEXT PRIMARY KEY,
                    patient_id TEXT NOT NULL,
                    title TEXT NOT NULL,
                    summary TEXT NOT NULL,
                    status_label TEXT NOT NULL,
                    badge_cls TEXT NOT NULL DEFAULT 'low',
                    created_at TEXT NOT NULL
                )
                """
            )
            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS triage_queue (
                    id TEXT PRIMARY KEY,
                    name TEXT NOT NULL,
                    priority TEXT NOT NULL,
                    priority_label TEXT NOT NULL,
                    complaint TEXT NOT NULL,
                    vitals TEXT NOT NULL,
                    triage_summary TEXT NOT NULL,
                    status TEXT NOT NULL DEFAULT 'Waiting',
                    exam_findings TEXT NOT NULL DEFAULT '',
                    soap_note TEXT NOT NULL DEFAULT ''
                )
                """
            )
            self._ensure_column(conn, "triage_queue", "exam_findings", "TEXT NOT NULL DEFAULT ''")
            self._ensure_column(conn, "triage_queue", "soap_note", "TEXT NOT NULL DEFAULT ''")
            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS doctors (
                    login_id TEXT PRIMARY KEY,
                    name TEXT NOT NULL,
                    specialty TEXT NOT NULL,
                    passcode_hash TEXT NOT NULL
                )
                """
            )
            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS doctor_sessions (
                    token TEXT PRIMARY KEY,
                    login_id TEXT NOT NULL,
                    created_at TEXT NOT NULL
                )
                """
            )
            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS emergency_logs (
                    id TEXT PRIMARY KEY,
                    latitude REAL,
                    longitude REAL,
                    maps_url TEXT NOT NULL,
                    created_at TEXT NOT NULL
                )
                """
            )

            seed = _demo_seed_data()
            if conn.execute("SELECT COUNT(*) FROM patients").fetchone()[0] == 0:
                p = seed["patient"]
                conn.execute(
                    """
                    INSERT INTO patients
                    (patient_id, full_name, email, phone, age, gender, blood_group, password_hash, created_at)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                    """,
                    (p["patient_id"], p["full_name"], p["email"], p["phone"], p["age"], p["gender"], p["blood_group"], p["password_hash"], p["created_at"]),
                )
            if conn.execute("SELECT COUNT(*) FROM appointments").fetchone()[0] == 0:
                a = seed["appointment"]
                conn.execute(
                    "INSERT INTO appointments (id, patient_id, doctor, mode, date, time, reason, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
                    (a["id"], a["patient_id"], a["doctor"], a["mode"], a["date"], a["time"], a["reason"], a["created_at"]),
                )
            if conn.execute("SELECT COUNT(*) FROM medications").fetchone()[0] == 0:
                conn.executemany(
                    "INSERT INTO medications (id, patient_id, name, time, taken) VALUES (?, ?, ?, ?, ?)",
                    [(m["id"], m["patient_id"], m["name"], m["time"], m["taken"]) for m in seed["medications"]],
                )
            if conn.execute("SELECT COUNT(*) FROM medical_records").fetchone()[0] == 0:
                conn.executemany(
                    "INSERT INTO medical_records (id, patient_id, title, summary, status_label, badge_cls, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
                    [(r["id"], r["patient_id"], r["title"], r["summary"], r["status_label"], r["badge_cls"], r["created_at"]) for r in seed["medical_records"]],
                )
            if conn.execute("SELECT COUNT(*) FROM triage_queue").fetchone()[0] == 0:
                conn.executemany(
                    "INSERT INTO triage_queue (id, name, priority, priority_label, complaint, vitals, triage_summary, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
                    [(t["id"], t["name"], t["priority"], t["priority_label"], t["complaint"], t["vitals"], t["triage_summary"], t["status"]) for t in seed["triage_queue"]],
                )
            if conn.execute("SELECT COUNT(*) FROM doctors").fetchone()[0] == 0:
                conn.executemany(
                    "INSERT INTO doctors (login_id, name, specialty, passcode_hash) VALUES (?, ?, ?, ?)",
                    [(d["login_id"], d["name"], d["specialty"], d["passcode_hash"]) for d in seed["doctors"]],
                )
            conn.commit()

    def verify_doctor_token(self, token: str) -> dict[str, str] | None:
        clean = (token or "").strip()
        if not clean:
            return None
        with self._conn() as conn:
            row = conn.execute(
                """
                SELECT d.login_id, d.name, d.specialty
                FROM doctor_sessions s
                JOIN doctors d ON d.login_id = s.login_id
                WHERE s.token = ?
                """,
                (clean,),
            ).fetchone()
        if not row:
            return None
        return {"loginId": row["login_id"], "name": row["name"], "specialty": row["specialty"]}

    def verify_patient_token(self, token: str) -> dict[str, Any] | None:
        clean = (token or "").strip()
        if not clean:
            return None
        with self._conn() as conn:
            row = conn.execute(
                """
                SELECT p.patient_id, p.full_name, p.email, p.phone, p.age, p.gender, p.blood_group
                FROM patient_sessions s
                JOIN patients p ON p.patient_id = s.patient_id
                WHERE s.token = ?
                """,
                (clean,),
            ).fetchone()
        return serialize_patient(row) if row else None

    def get_patient_records(self, patient_id: str) -> list[dict[str, Any]]:
        with self._conn() as conn:
            rows = conn.execute(
                "SELECT * FROM medical_records WHERE patient_id = ? ORDER BY created_at DESC",
                (patient_id,),
            ).fetchall()
        return [
            {
                "id": r["id"],
                "title": r["title"],
                "summary": r["summary"],
                "statusLabel": r["status_label"],
                "badgeClass": r["badge_cls"],
            }
            for r in rows
        ]

    def get_appointments(self, patient_id: str) -> list[dict[str, Any]]:
        with self._conn() as conn:
            rows = conn.execute(
                "SELECT * FROM appointments WHERE patient_id = ? ORDER BY created_at DESC",
                (patient_id,),
            ).fetchall()
        return [dict(r) for r in rows]

    def create_appointment(self, appt: dict[str, Any]) -> None:
        with self._conn() as conn:
            conn.execute(
                "INSERT INTO appointments (id, patient_id, doctor, mode, date, time, reason, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
                (appt["id"], appt["patient_id"], appt["doctor"], appt["mode"], appt["date"], appt["time"], appt["reason"], appt.get("status", "Scheduled"), appt["created_at"]),
            )
            conn.commit()

    def delete_appointment(self, appt_id: str, patient_id: str) -> None:
        with self._conn() as conn:
            conn.execute("DELETE FROM appointments WHERE id = ? AND patient_id = ?", (appt_id, patient_id))
            conn.commit()

    def get_medications(self, patient_id: str) -> list[dict[str, Any]]:
        with self._conn() as conn:
            rows = conn.execute("SELECT * FROM medications WHERE patient_id = ?", (patient_id,)).fetchall()
        return [{**dict(r), "taken": bool(r["taken"])} for r in rows]

    def create_medication(self, med: dict[str, Any]) -> None:
        with self._conn() as conn:
            conn.execute(
                "INSERT INTO medications (id, patient_id, name, time, taken) VALUES (?, ?, ?, ?, 0)",
                (med["id"], med["patient_id"], med["name"], med["time"]),
            )
            conn.commit()

    def toggle_medication(self, med_id: str, patient_id: str) -> bool | None:
        with self._conn() as conn:
            row = conn.execute(
                "SELECT taken FROM medications WHERE id = ? AND patient_id = ?",
                (med_id, patient_id),
            ).fetchone()
            if not row:
                return None
            next_taken = 0 if row["taken"] else 1
            conn.execute(
                "UPDATE medications SET taken = ? WHERE id = ? AND patient_id = ?",
                (next_taken, med_id, patient_id),
            )
            conn.commit()
        return bool(next_taken)

    def delete_medication(self, med_id: str, patient_id: str) -> bool:
        with self._conn() as conn:
            cur = conn.execute(
                "DELETE FROM medications WHERE id = ? AND patient_id = ?",
                (med_id, patient_id),
            )
            conn.commit()
            return cur.rowcount > 0

    def get_triage_queue(self) -> list[dict[str, Any]]:
        with self._conn() as conn:
            rows = conn.execute("SELECT * FROM triage_queue").fetchall()
        return [
            {
                "id": r["id"],
                "name": r["name"],
                "priority": r["priority"],
                "priorityLabel": r["priority_label"],
                "complaint": r["complaint"],
                "vitals": r["vitals"],
                "triageSummary": r["triage_summary"],
                "status": r["status"],
                "examFindings": r["exam_findings"] if "exam_findings" in r.keys() else "",
                "soapNote": r["soap_note"] if "soap_note" in r.keys() else "",
            }
            for r in rows
        ]

    def get_triage_patient(self, patient_id: str) -> dict[str, Any] | None:
        with self._conn() as conn:
            row = conn.execute("SELECT * FROM triage_queue WHERE id = ?", (patient_id,)).fetchone()
        return dict(row) if row else None

    def complete_triage_patient(self, patient_id: str) -> bool:
        with self._conn() as conn:
            cur = conn.execute("UPDATE triage_queue SET status = 'Completed' WHERE id = ?", (patient_id,))
            conn.commit()
            return cur.rowcount > 0

    def save_triage_soap(self, patient_id: str, exam_findings: str, soap_note: str) -> bool:
        with self._conn() as conn:
            cur = conn.execute(
                "UPDATE triage_queue SET exam_findings = ?, soap_note = ? WHERE id = ?",
                (exam_findings, soap_note, patient_id),
            )
            conn.commit()
            return cur.rowcount > 0

    def upsert_triage_entry(self, entry: dict[str, Any]) -> None:
        with self._conn() as conn:
            conn.execute(
                """
                INSERT OR REPLACE INTO triage_queue
                (id, name, priority, priority_label, complaint, vitals, triage_summary, status)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    entry["id"],
                    entry["name"],
                    entry["priority"],
                    entry["priority_label"],
                    entry["complaint"],
                    entry["vitals"],
                    entry["triage_summary"],
                    entry.get("status", "Waiting"),
                ),
            )
            conn.commit()

    def add_medical_record(self, record: dict[str, Any]) -> None:
        with self._conn() as conn:
            conn.execute(
                """
                INSERT INTO medical_records
                (id, patient_id, title, summary, status_label, badge_cls, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    record["id"],
                    record["patient_id"],
                    record["title"],
                    record["summary"],
                    record["status_label"],
                    record["badge_cls"],
                    record["created_at"],
                ),
            )
            conn.commit()

    def log_emergency_sos(self, sos_id: str, lat: Any, lng: Any, maps_url: str, created_at: str) -> None:
        with self._conn() as conn:
            conn.execute(
                "INSERT INTO emergency_logs (id, latitude, longitude, maps_url, created_at) VALUES (?, ?, ?, ?, ?)",
                (sos_id, lat, lng, maps_url, created_at),
            )
            conn.commit()

    def get_all_appointments(self) -> list[dict[str, Any]]:
        with self._conn() as conn:
            rows = conn.execute(
                """
                SELECT a.id, a.patient_id, a.doctor, a.mode, a.date, a.time, a.reason,
                       COALESCE(a.status, 'Scheduled') AS status, a.created_at,
                       COALESCE(p.full_name, a.patient_id) AS patient_name
                FROM appointments a
                LEFT JOIN patients p ON p.patient_id = a.patient_id
                ORDER BY a.created_at DESC
                """
            ).fetchall()
        return [dict(r) for r in rows]

    def update_appointment_status(self, appt_id: str, status: str) -> bool:
        with self._conn() as conn:
            cur = conn.execute("UPDATE appointments SET status = ? WHERE id = ?", (status, appt_id))
            conn.commit()
            return cur.rowcount > 0

    def get_emergency_logs(self) -> list[dict[str, Any]]:
        with self._conn() as conn:
            rows = conn.execute(
                "SELECT id, latitude, longitude, maps_url, created_at FROM emergency_logs ORDER BY created_at DESC LIMIT 20"
            ).fetchall()
        return [dict(r) for r in rows]

    def get_system_stats(self) -> dict[str, Any]:
        with self._conn() as conn:
            patients = conn.execute("SELECT COUNT(*) FROM patients").fetchone()[0]
            appointments = conn.execute("SELECT COUNT(*) FROM appointments").fetchone()[0]
            waiting_triage = conn.execute("SELECT COUNT(*) FROM triage_queue WHERE status = 'Waiting'").fetchone()[0]
            completed_triage = conn.execute("SELECT COUNT(*) FROM triage_queue WHERE status = 'Completed'").fetchone()[0]
            medications = conn.execute("SELECT COUNT(*) FROM medications").fetchone()[0]
            records = conn.execute("SELECT COUNT(*) FROM medical_records").fetchone()[0]
            emergencies = conn.execute("SELECT COUNT(*) FROM emergency_logs").fetchone()[0]
            doctors = conn.execute("SELECT COUNT(*) FROM doctors").fetchone()[0]
        return {
            "db": self.backend_name,
            "patients": patients,
            "appointments": appointments,
            "waitingTriage": waiting_triage,
            "completedTriage": completed_triage,
            "medications": medications,
            "records": records,
            "emergencies": emergencies,
            "doctors": doctors,
        }

    def register_patient(
        self,
        full_name: str,
        email: str,
        phone: str,
        age: int | None,
        gender: str,
        blood_group: str,
        password: str,
    ) -> tuple[str, dict[str, Any]] | None:
        now_iso = datetime.now().isoformat(timespec="seconds")
        with self._conn() as conn:
            if conn.execute("SELECT 1 FROM patients WHERE email = ?", (email,)).fetchone():
                return None
            existing_ids = [r["patient_id"] for r in conn.execute("SELECT patient_id FROM patients").fetchall()]
            patient_id = _next_patient_id(existing_ids)
            conn.execute(
                """
                INSERT INTO patients
                (patient_id, full_name, email, phone, age, gender, blood_group, password_hash, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (patient_id, full_name, email, phone, age, gender, blood_group, hash_password_salted(password), now_iso),
            )
            conn.execute(
                """
                INSERT INTO medical_records
                (id, patient_id, title, summary, status_label, badge_cls, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    f"rec-welcome-{patient_id}",
                    patient_id,
                    "Patient Registration & Baseline Profile",
                    f"Registered {full_name} · Blood Group: {blood_group} · Phone: {phone}",
                    "Verified",
                    "info",
                    now_iso,
                ),
            )
            token = secrets.token_urlsafe(24)
            conn.execute(
                "INSERT INTO patient_sessions (token, patient_id, created_at) VALUES (?, ?, ?)",
                (token, patient_id, now_iso),
            )
            row = conn.execute("SELECT * FROM patients WHERE patient_id = ?", (patient_id,)).fetchone()
            conn.commit()
        return token, serialize_patient(row)

    def login_patient(self, identifier: str, password: str) -> tuple[str, dict[str, Any]] | None:
        with self._conn() as conn:
            row = conn.execute(
                "SELECT * FROM patients WHERE email = ? OR UPPER(patient_id) = ?",
                (identifier.lower(), identifier.upper()),
            ).fetchone()
            if not row or not verify_password_salted(password, row["password_hash"]):
                return None
            token = secrets.token_urlsafe(24)
            conn.execute(
                "INSERT INTO patient_sessions (token, patient_id, created_at) VALUES (?, ?, ?)",
                (token, row["patient_id"], datetime.now().isoformat(timespec="seconds")),
            )
            conn.commit()
        return token, serialize_patient(row)

    def logout_patient(self, token: str) -> None:
        if not token:
            return
        with self._conn() as conn:
            conn.execute("DELETE FROM patient_sessions WHERE token = ?", (token,))
            conn.commit()

    def login_doctor(self, login_id: str, passcode: str) -> tuple[str, dict[str, str]] | None:
        with self._conn() as conn:
            doc = conn.execute(
                "SELECT login_id, name, specialty, passcode_hash FROM doctors WHERE login_id = ?",
                (login_id,),
            ).fetchone()
            if not doc or not hmac.compare_digest(doc["passcode_hash"], hash_passcode(passcode)):
                return None
            token = secrets.token_urlsafe(24)
            conn.execute(
                "INSERT INTO doctor_sessions (token, login_id, created_at) VALUES (?, ?, ?)",
                (token, doc["login_id"], datetime.now().isoformat(timespec="seconds")),
            )
            conn.commit()
        return token, {"loginId": doc["login_id"], "name": doc["name"], "specialty": doc["specialty"]}

    def logout_doctor(self, token: str) -> None:
        if not token:
            return
        with self._conn() as conn:
            conn.execute("DELETE FROM doctor_sessions WHERE token = ?", (token,))
            conn.commit()


class SupabaseBackend:
    """Supabase PostgREST storage backend using standard-library urllib."""

    backend_name = "supabase"

    def __init__(self, supabase_url: str, api_key: str) -> None:
        self.base_url = supabase_url.rstrip("/")
        self.api_key = api_key

    def _rest(
        self,
        method: str,
        table: str,
        params: dict[str, str] | None = None,
        body: Any = None,
        prefer: str | None = None,
    ) -> Any:
        url = f"{self.base_url}/rest/v1/{table}"
        if params:
            url = f"{url}?{urllib.parse.urlencode(params)}"
        headers = {
            "apikey": self.api_key,
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type": "application/json",
            "Accept": "application/json",
        }
        if prefer:
            headers["Prefer"] = prefer
        data = json.dumps(body).encode("utf-8") if body is not None else None
        req = urllib.request.Request(url, data=data, headers=headers, method=method)
        try:
            with urllib.request.urlopen(req, timeout=10) as resp:
                raw = resp.read().decode("utf-8")
                return json.loads(raw) if raw else []
        except urllib.error.HTTPError as err:
            detail = err.read().decode("utf-8", errors="replace")
            raise RuntimeError(f"Supabase REST error {err.code} on {table}: {detail}") from err

    def init_db(self) -> None:
        """Seed demo rows in Supabase if tables are empty (tables must exist from supabase_schema.sql)."""
        seed = _demo_seed_data()
        if not self._rest("GET", "patients", {"select": "patient_id", "limit": "1"}):
            self._rest("POST", "patients", body=seed["patient"], prefer="return=minimal")
        if not self._rest("GET", "appointments", {"select": "id", "limit": "1"}):
            self._rest("POST", "appointments", body=seed["appointment"], prefer="return=minimal")
        if not self._rest("GET", "medications", {"select": "id", "limit": "1"}):
            self._rest("POST", "medications", body=seed["medications"], prefer="return=minimal")
        if not self._rest("GET", "medical_records", {"select": "id", "limit": "1"}):
            self._rest("POST", "medical_records", body=seed["medical_records"], prefer="return=minimal")
        if not self._rest("GET", "triage_queue", {"select": "id", "limit": "1"}):
            self._rest("POST", "triage_queue", body=seed["triage_queue"], prefer="return=minimal")
        if not self._rest("GET", "doctors", {"select": "login_id", "limit": "1"}):
            self._rest("POST", "doctors", body=seed["doctors"], prefer="return=minimal")

    def verify_doctor_token(self, token: str) -> dict[str, str] | None:
        clean = (token or "").strip()
        if not clean:
            return None
        sessions = self._rest("GET", "doctor_sessions", {"token": f"eq.{clean}", "select": "login_id", "limit": "1"})
        if not sessions:
            return None
        login_id = sessions[0]["login_id"]
        docs = self._rest("GET", "doctors", {"login_id": f"eq.{login_id}", "select": "login_id,name,specialty", "limit": "1"})
        if not docs:
            return None
        doc = docs[0]
        return {"loginId": doc["login_id"], "name": doc["name"], "specialty": doc["specialty"]}

    def verify_patient_token(self, token: str) -> dict[str, Any] | None:
        clean = (token or "").strip()
        if not clean:
            return None
        sessions = self._rest("GET", "patient_sessions", {"token": f"eq.{clean}", "select": "patient_id", "limit": "1"})
        if not sessions:
            return None
        pid = sessions[0]["patient_id"]
        rows = self._rest(
            "GET",
            "patients",
            {"patient_id": f"eq.{pid}", "select": "patient_id,full_name,email,phone,age,gender,blood_group", "limit": "1"},
        )
        return serialize_patient(rows[0]) if rows else None

    def get_patient_records(self, patient_id: str) -> list[dict[str, Any]]:
        rows = self._rest(
            "GET",
            "medical_records",
            {"patient_id": f"eq.{patient_id}", "order": "created_at.desc"},
        )
        return [
            {
                "id": r["id"],
                "title": r["title"],
                "summary": r["summary"],
                "statusLabel": r["status_label"],
                "badgeClass": r["badge_cls"],
            }
            for r in rows
        ]

    def get_appointments(self, patient_id: str) -> list[dict[str, Any]]:
        return self._rest(
            "GET",
            "appointments",
            {"patient_id": f"eq.{patient_id}", "order": "created_at.desc"},
        )

    def create_appointment(self, appt: dict[str, Any]) -> None:
        self._rest("POST", "appointments", body=appt, prefer="return=minimal")

    def delete_appointment(self, appt_id: str, patient_id: str) -> None:
        self._rest("DELETE", "appointments", {"id": f"eq.{appt_id}", "patient_id": f"eq.{patient_id}"})

    def get_medications(self, patient_id: str) -> list[dict[str, Any]]:
        rows = self._rest("GET", "medications", {"patient_id": f"eq.{patient_id}"})
        return [{**r, "taken": bool(r["taken"])} for r in rows]

    def create_medication(self, med: dict[str, Any]) -> None:
        self._rest("POST", "medications", body={**med, "taken": 0}, prefer="return=minimal")

    def toggle_medication(self, med_id: str, patient_id: str) -> bool | None:
        rows = self._rest(
            "GET",
            "medications",
            {"id": f"eq.{med_id}", "patient_id": f"eq.{patient_id}", "select": "taken", "limit": "1"},
        )
        if not rows:
            return None
        next_taken = 0 if rows[0]["taken"] else 1
        self._rest(
            "PATCH",
            "medications",
            {"id": f"eq.{med_id}", "patient_id": f"eq.{patient_id}"},
            body={"taken": next_taken},
            prefer="return=minimal",
        )
        return bool(next_taken)

    def delete_medication(self, med_id: str, patient_id: str) -> bool:
        deleted = self._rest(
            "DELETE",
            "medications",
            {"id": f"eq.{med_id}", "patient_id": f"eq.{patient_id}"},
            prefer="return=representation",
        )
        return len(deleted) > 0

    def get_triage_queue(self) -> list[dict[str, Any]]:
        rows = self._rest("GET", "triage_queue", {"select": "*"})
        return [
            {
                "id": r["id"],
                "name": r["name"],
                "priority": r["priority"],
                "priorityLabel": r["priority_label"],
                "complaint": r["complaint"],
                "vitals": r["vitals"],
                "triageSummary": r["triage_summary"],
                "status": r["status"],
                "examFindings": r.get("exam_findings", ""),
                "soapNote": r.get("soap_note", ""),
            }
            for r in rows
        ]

    def get_triage_patient(self, patient_id: str) -> dict[str, Any] | None:
        rows = self._rest("GET", "triage_queue", {"id": f"eq.{patient_id}", "limit": "1"})
        return rows[0] if rows else None

    def complete_triage_patient(self, patient_id: str) -> bool:
        updated = self._rest(
            "PATCH",
            "triage_queue",
            {"id": f"eq.{patient_id}"},
            body={"status": "Completed"},
            prefer="return=representation",
        )
        return len(updated) > 0

    def save_triage_soap(self, patient_id: str, exam_findings: str, soap_note: str) -> bool:
        updated = self._rest(
            "PATCH",
            "triage_queue",
            {"id": f"eq.{patient_id}"},
            body={"exam_findings": exam_findings, "soap_note": soap_note},
            prefer="return=representation",
        )
        return len(updated) > 0

    def upsert_triage_entry(self, entry: dict[str, Any]) -> None:
        self._rest(
            "POST",
            "triage_queue",
            params={"on_conflict": "id"},
            body={**entry, "status": entry.get("status", "Waiting")},
            prefer="resolution=merge-duplicates,return=minimal",
        )

    def add_medical_record(self, record: dict[str, Any]) -> None:
        self._rest("POST", "medical_records", body=record, prefer="return=minimal")

    def log_emergency_sos(self, sos_id: str, lat: Any, lng: Any, maps_url: str, created_at: str) -> None:
        self._rest(
            "POST",
            "emergency_logs",
            body={"id": sos_id, "latitude": lat, "longitude": lng, "maps_url": maps_url, "created_at": created_at},
            prefer="return=minimal",
        )

    def get_all_appointments(self) -> list[dict[str, Any]]:
        return self._rest("GET", "appointments", {"order": "created_at.desc"})

    def update_appointment_status(self, appt_id: str, status: str) -> bool:
        updated = self._rest(
            "PATCH",
            "appointments",
            {"id": f"eq.{appt_id}"},
            body={"status": status},
            prefer="return=representation",
        )
        return len(updated) > 0

    def get_emergency_logs(self) -> list[dict[str, Any]]:
        return self._rest("GET", "emergency_logs", {"order": "created_at.desc", "limit": "20"})

    def get_system_stats(self) -> dict[str, Any]:
        return {
            "db": self.backend_name,
            "patients": len(self._rest("GET", "patients", {"select": "patient_id"})),
            "appointments": len(self._rest("GET", "appointments", {"select": "id"})),
            "waitingTriage": len(self._rest("GET", "triage_queue", {"status": "eq.Waiting", "select": "id"})),
            "completedTriage": len(self._rest("GET", "triage_queue", {"status": "eq.Completed", "select": "id"})),
            "medications": len(self._rest("GET", "medications", {"select": "id"})),
            "records": len(self._rest("GET", "medical_records", {"select": "id"})),
            "emergencies": len(self._rest("GET", "emergency_logs", {"select": "id"})),
            "doctors": len(self._rest("GET", "doctors", {"select": "login_id"})),
        }

    def register_patient(
        self,
        full_name: str,
        email: str,
        phone: str,
        age: int | None,
        gender: str,
        blood_group: str,
        password: str,
    ) -> tuple[str, dict[str, Any]] | None:
        if self._rest("GET", "patients", {"email": f"eq.{email}", "select": "patient_id", "limit": "1"}):
            return None
        existing = self._rest("GET", "patients", {"select": "patient_id"})
        patient_id = _next_patient_id([r["patient_id"] for r in existing])
        now_iso = datetime.now().isoformat(timespec="seconds")
        patient_row = {
            "patient_id": patient_id,
            "full_name": full_name,
            "email": email,
            "phone": phone,
            "age": age,
            "gender": gender,
            "blood_group": blood_group,
            "password_hash": hash_password_salted(password),
            "created_at": now_iso,
        }
        created = self._rest("POST", "patients", body=patient_row, prefer="return=representation")
        self._rest(
            "POST",
            "medical_records",
            body={
                "id": f"rec-welcome-{patient_id}",
                "patient_id": patient_id,
                "title": "Patient Registration & Baseline Profile",
                "summary": f"Registered {full_name} · Blood Group: {blood_group} · Phone: {phone}",
                "status_label": "Verified",
                "badge_cls": "info",
                "created_at": now_iso,
            },
            prefer="return=minimal",
        )
        token = secrets.token_urlsafe(24)
        self._rest(
            "POST",
            "patient_sessions",
            body={"token": token, "patient_id": patient_id, "created_at": now_iso},
            prefer="return=minimal",
        )
        return token, serialize_patient(created[0])

    def login_patient(self, identifier: str, password: str) -> tuple[str, dict[str, Any]] | None:
        rows = self._rest(
            "GET",
            "patients",
            {"or": f"(email.eq.{identifier.lower()},patient_id.eq.{identifier.upper()})", "limit": "1"},
        )
        if not rows or not verify_password_salted(password, rows[0]["password_hash"]):
            return None
        row = rows[0]
        token = secrets.token_urlsafe(24)
        self._rest(
            "POST",
            "patient_sessions",
            body={"token": token, "patient_id": row["patient_id"], "created_at": datetime.now().isoformat(timespec="seconds")},
            prefer="return=minimal",
        )
        return token, serialize_patient(row)

    def logout_patient(self, token: str) -> None:
        if token:
            self._rest("DELETE", "patient_sessions", {"token": f"eq.{token}"})

    def login_doctor(self, login_id: str, passcode: str) -> tuple[str, dict[str, str]] | None:
        docs = self._rest("GET", "doctors", {"login_id": f"eq.{login_id}", "limit": "1"})
        if not docs or not hmac.compare_digest(docs[0]["passcode_hash"], hash_passcode(passcode)):
            return None
        doc = docs[0]
        token = secrets.token_urlsafe(24)
        self._rest(
            "POST",
            "doctor_sessions",
            body={"token": token, "login_id": doc["login_id"], "created_at": datetime.now().isoformat(timespec="seconds")},
            prefer="return=minimal",
        )
        return token, {"loginId": doc["login_id"], "name": doc["name"], "specialty": doc["specialty"]}

    def logout_doctor(self, token: str) -> None:
        if token:
            self._rest("DELETE", "doctor_sessions", {"token": f"eq.{token}"})


def create_backend(base_dir: Path, db_path: Path | None = None) -> StorageBackend:
    """Create SupabaseBackend when configured in env/.env, else fall back to SQLiteBackend."""
    load_env_file(base_dir / ".env")
    supa_url = os.environ.get("SUPABASE_URL", "").strip()
    supa_key = (os.environ.get("SUPABASE_SERVICE_ROLE_KEY") or os.environ.get("SUPABASE_KEY") or "").strip()
    if (
        supa_url
        and supa_key
        and "YOUR-PROJECT" not in supa_url
        and "YOUR-SERVICE-ROLE-KEY" not in supa_key
    ):
        return SupabaseBackend(supa_url, supa_key)
    return SQLiteBackend(db_path or (base_dir / "medora.db"))

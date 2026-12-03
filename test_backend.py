"""Automated unittest suite for the MEDORA AI Python backend."""

from __future__ import annotations

import json
import tempfile
import threading
import unittest
import urllib.error
import urllib.request
from http.server import ThreadingHTTPServer
from pathlib import Path

import app


class MedoraBackendTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls._tmpdir = tempfile.TemporaryDirectory()
        cls._orig_db = app.DB_PATH
        app.DB_PATH = Path(cls._tmpdir.name) / "test_medora.db"
        app.init_db()

        cls.server = ThreadingHTTPServer(("127.0.0.1", 0), app.MedoraHandler)
        cls.port = cls.server.server_address[1]
        cls.thread = threading.Thread(target=cls.server.serve_forever, daemon=True)
        cls.thread.start()

    @classmethod
    def tearDownClass(cls) -> None:
        cls.server.shutdown()
        cls.server.server_close()
        app.DB_PATH = cls._orig_db
        cls._tmpdir.cleanup()

    def request(
        self,
        path: str,
        method: str = "GET",
        body: dict | None = None,
        headers: dict[str, str] | None = None,
    ) -> tuple[int, str]:
        data = json.dumps(body).encode("utf-8") if body is not None else None
        req_headers = dict(headers or {})
        if data is not None:
            req_headers["Content-Type"] = "application/json"
        req = urllib.request.Request(
            f"http://127.0.0.1:{self.port}{path}",
            data=data,
            headers=req_headers,
            method=method,
        )
        try:
            with urllib.request.urlopen(req, timeout=5) as resp:
                return resp.status, resp.read().decode("utf-8")
        except urllib.error.HTTPError as err:
            try:
                return err.code, err.read().decode("utf-8")
            finally:
                err.close()

    def test_static_pages_and_security(self) -> None:
        for path in ("/", "/index.html", "/patient.html", "/Patient.html", "/doctor.html", "/emergency.html", "/style.css", "/script.js"):
            status, _ = self.request(path)
            self.assertEqual(status, 200, f"Expected 200 for {path}")

        status, _ = self.request("/app.py")
        self.assertEqual(status, 403)

    def test_home_config_and_assistant(self) -> None:
        status, health = self.request("/api/health")
        self.assertEqual(status, 200)
        self.assertEqual(json.loads(health)["status"], "ok")

        for lang in ("en", "ta", "hi"):
            st, cfg = self.request(f"/api/home-config?lang={lang}")
            self.assertEqual(st, 200)
            self.assertIn("voiceWelcome", json.loads(cfg))

        st, p_nav = self.request("/api/assistant/query", "POST", {"query": "open patient", "lang": "en"})
        self.assertEqual(st, 200)
        self.assertEqual(json.loads(p_nav)["navigateTo"], "patient.html")

        st, d_nav = self.request("/api/assistant/query", "POST", {"query": "open doctor", "lang": "en"})
        self.assertEqual(st, 200)
        self.assertEqual(json.loads(d_nav)["navigateTo"], "doctor.html")

    def test_patient_registration_login_and_crud(self) -> None:
        st, _ = self.request("/api/appointments")
        self.assertEqual(st, 401)

        st, reg_raw = self.request(
            "/api/patient/register",
            "POST",
            {
                "fullName": "Test Patient",
                "email": "testpatient@medora.ai",
                "phone": "+91 91234 56789",
                "age": 30,
                "gender": "Female",
                "bloodGroup": "A+",
                "password": "password123",
            },
        )
        self.assertEqual(st, 201)
        reg_data = json.loads(reg_raw)
        ptok = reg_data["token"]
        pid = reg_data["patient"]["patientId"]
        phdrs = {"X-Patient-Token": ptok}

        # Duplicate email rejected
        st, _ = self.request(
            "/api/patient/register",
            "POST",
            {
                "fullName": "Test Duplicate",
                "email": "testpatient@medora.ai",
                "phone": "+91 91234 56789",
                "age": 30,
                "password": "password123",
            },
        )
        self.assertEqual(st, 409)

        # Appointment CRUD
        st, appt_created = self.request(
            "/api/appointments",
            "POST",
            {
                "doctor": "General Medicine — Dr. A. Kavitha",
                "mode": "Video Tele-Consult",
                "date": "2026-12-10",
                "time": "10:00 AM",
                "reason": "Routine follow-up",
            },
            headers=phdrs,
        )
        self.assertEqual(st, 201)
        aid = json.loads(appt_created)["id"]

        st, appts_raw = self.request("/api/appointments", headers=phdrs)
        self.assertEqual(len(json.loads(appts_raw)["appointments"]), 1)

        st, _ = self.request(f"/api/appointments/{aid}", "DELETE", headers=phdrs)
        self.assertEqual(st, 200)

        # Medication CRUD
        st, med_created = self.request("/api/medications", "POST", {"name": "Zinc 50mg", "time": "08:00 PM"}, headers=phdrs)
        self.assertEqual(st, 201)
        mid = json.loads(med_created)["id"]
        st, med_toggled = self.request(f"/api/medications/{mid}", "PATCH", headers=phdrs)
        self.assertTrue(json.loads(med_toggled)["taken"])
        st, _ = self.request(f"/api/medications/{mid}", "DELETE", headers=phdrs)
        self.assertEqual(st, 200)

        # Triage & Records
        st, triage_raw = self.request(
            "/api/triage",
            "POST",
            {"primary": "fever", "duration": "2 days", "severity": "moderate", "ageGroup": "adult"},
            headers=phdrs,
        )
        self.assertEqual(st, 200)
        self.assertEqual(json.loads(triage_raw)["level"], "Consult Doctor")

        st, recs_raw = self.request("/api/patient/records", headers=phdrs)
        self.assertGreaterEqual(len(json.loads(recs_raw)["records"]), 2)

        # Logout & login with Patient ID
        st, _ = self.request("/api/patient/logout", "POST", {}, headers=phdrs)
        self.assertEqual(st, 200)
        st, _ = self.request("/api/patient/session", headers=phdrs)
        self.assertEqual(st, 401)
        st, relogin = self.request("/api/patient/login", "POST", {"identifier": pid, "password": "password123"})
        self.assertEqual(st, 200)

    def test_doctor_login_queue_and_soap(self) -> None:
        st, _ = self.request("/api/doctor/queue")
        self.assertEqual(st, 401)

        st, _ = self.request("/api/doctor/login", "POST", {"loginId": "DR-101", "passcode": "wrong"})
        self.assertEqual(st, 401)

        st, login_raw = self.request("/api/doctor/login", "POST", {"loginId": "DR-101", "passcode": "medora123"})
        self.assertEqual(st, 200)
        dtok = json.loads(login_raw)["token"]
        dhdrs = {"X-Doctor-Token": dtok}

        st, q_raw = self.request("/api/doctor/queue", headers=dhdrs)
        self.assertEqual(st, 200)
        patients = json.loads(q_raw)["patients"]
        self.assertGreaterEqual(len(patients), 4)

        st, soap_raw = self.request("/api/doctor/soap", "POST", {"patientId": patients[0]["id"], "findings": "Clear lungs"}, headers=dhdrs)
        self.assertEqual(st, 200)
        self.assertIn("Subjective", json.loads(soap_raw)["soap"])
        self.assertTrue(json.loads(soap_raw)["saved"])

        # Verify SOAP persisted in SQLite
        st, q_after = self.request("/api/doctor/queue", headers=dhdrs)
        self.assertEqual(json.loads(q_after)["patients"][0]["examFindings"], "Clear lungs")

        # Doctor appointments & emergency logs
        st, appts_raw = self.request("/api/doctor/appointments", headers=dhdrs)
        self.assertEqual(st, 200)
        doc_appts = json.loads(appts_raw)["appointments"]
        self.assertGreaterEqual(len(doc_appts), 1)
        st, upd_raw = self.request(
            f"/api/doctor/appointments/{doc_appts[0]['id']}",
            "PATCH",
            {"status": "Confirmed"},
            headers=dhdrs,
        )
        self.assertEqual(st, 200)
        self.assertEqual(json.loads(upd_raw)["status"], "Confirmed")

        st, emg_raw = self.request("/api/doctor/emergencies", headers=dhdrs)
        self.assertEqual(st, 200)
        self.assertIn("emergencies", json.loads(emg_raw))

        st, stats_raw = self.request("/api/stats")
        self.assertEqual(st, 200)
        self.assertEqual(json.loads(stats_raw)["db"], "sqlite3")

        st, done_raw = self.request(f"/api/doctor/queue/{patients[-1]['id']}", "PATCH", headers=dhdrs)
        self.assertEqual(st, 200)
        self.assertEqual(json.loads(done_raw)["status"], "Completed")

        st, _ = self.request("/api/doctor/logout", "POST", {}, headers=dhdrs)
        self.assertEqual(st, 200)
        st, _ = self.request("/api/doctor/session", headers=dhdrs)
        self.assertEqual(st, 401)

    def test_emergency_sos_logging(self) -> None:
        st, raw = self.request(
            "/api/emergency/sos",
            "POST",
            {"latitude": 13.0827, "longitude": 80.2707, "mapsUrl": "https://www.google.com/maps?q=13.0827,80.2707"},
        )
        self.assertEqual(st, 201)
        self.assertTrue(json.loads(raw)["sosId"].startswith("SOS-"))


if __name__ == "__main__":
    unittest.main()

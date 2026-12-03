"""MEDORA AI - Python Backend & Static Frontend Server."""

from __future__ import annotations

import json
import os
import re
import time
from datetime import datetime
from http import HTTPStatus
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from typing import Any
from urllib.parse import parse_qs, quote_plus, urlparse

from storage import SQLiteBackend, StorageBackend, create_backend

BASE_DIR = Path(__file__).resolve().parent
DB_PATH = BASE_DIR / "medora.db"
STORAGE: StorageBackend | None = None
ALLOWED_STATIC_EXTENSIONS = {".html", ".css", ".js", ".svg", ".png", ".jpg", ".ico", ".json"}

HOME_I18N: dict[str, dict[str, str]] = {
    "en": {
        "bubbleText": "Hello! Welcome to medora  AI! I'm your AI healthcare assistant. How can I help you today?",
        "selectLangTitle": "Select Your Language",
        "roleQuestion": "Are you a Patient or Doctor?",
        "patientText": "PATIENT",
        "doctorText": "DOCTOR",
        "voiceWelcome": (
            "Hello! Welcome to Medora AI! I'm your Google Assistant healthcare guide. "
            "Step 1: Select your language — English, Tamil, or Hindi. "
            "Step 2: Click Patient to open the Patient Dashboard, or click Doctor to open the Doctor Dashboard. "
            "You can also tap Speak and say Patient or Doctor."
        ),
        "voiceNextStep": (
            "Language set to English. Next step: tap Patient to check symptoms and book appointments, "
            "or tap Doctor to open the clinician triage dashboard."
        ),
    },
    "ta": {
        "bubbleText": "வணக்கம்! மெடோரா (medora AI)-க்கு நல்வரவு! நான் உங்கள் AI மருத்துவ உதவியாளர். இன்று உங்களுக்கு எவ்வாறு உதவலாம்?",
        "selectLangTitle": "உங்கள் மொழியைத் தேர்ந்தெடுக்கவும்",
        "roleQuestion": "நீங்கள் நோயாளியா அல்லது மருத்துவரா?",
        "patientText": "PATIENT · நோயாளி",
        "doctorText": "DOCTOR · மருத்துவர்",
        "voiceWelcome": (
            "வணக்கம்! மெடோரா ஏஐ-க்கு நல்வரவு! நான் உங்கள் Google Assistant மருத்துவ உதவியாளர். "
            "படி 1: ஆங்கிலம், தமிழ் அல்லது இந்தி மொழியைத் தேர்ந்தெடுக்கவும். "
            "படி 2: நோயாளி பகுதிக்கு Patient பட்டனையும், மருத்துவர் பகுதிக்கு Doctor பட்டனையும் அழுத்தவும்."
        ),
        "voiceNextStep": (
            "தமிழ் மொழி தேர்ந்தெடுக்கப்பட்டது. அடுத்த படி: அறிகுறிகள் மற்றும் முன்பதிவுக்கு Patient பட்டனை அழுத்தவும், "
            "அல்லது மருத்துவர் பகுதிக்கு Doctor பட்டனை அழுத்தவும்."
        ),
    },
    "hi": {
        "bubbleText": "नमस्ते! मेदोरा (medora AI) में आपका स्वागत है! मैं आपका AI स्वास्थ्य सहायक हूँ। आज मैं आपकी क्या मदद कर सकता हूँ?",
        "selectLangTitle": "अपनी भाषा चुनें",
        "roleQuestion": "क्या आप मरीज़ हैं या डॉक्टर?",
        "patientText": "PATIENT · मरीज़",
        "doctorText": "DOCTOR · डॉक्टर",
        "voiceWelcome": (
            "नमस्ते! मेदोरा एआई में आपका स्वागत है! मैं आपका Google Assistant स्वास्थ्य गाइड हूँ। "
            "चरण 1: अंग्रेज़ी, तमिल या हिन्दी भाषा चुनें। "
            "चरण 2: मरीज़ डैशबोर्ड के लिए Patient या डॉक्टर डैशबोर्ड के लिए Doctor बटन दबाएं।"
        ),
        "voiceNextStep": (
            "हिन्दी भाषा चुनी गई है। अगला कदम: लक्षण जांच और अपॉइंटमेंट के लिए Patient दबाएं, "
            "या डॉक्टर डैशबोर्ड के लिए Doctor बटन दबाएं।"
        ),
    },
}


def get_storage() -> StorageBackend:
    """Return the active storage backend, initializing it on first use."""
    global STORAGE
    if STORAGE is None:
        STORAGE = create_backend(BASE_DIR, db_path=DB_PATH)
    return STORAGE


def init_db() -> None:
    """Initialize storage backend (Supabase or local SQLite) and seed demo data."""
    global STORAGE
    if STORAGE is None or isinstance(STORAGE, SQLiteBackend):
        STORAGE = create_backend(BASE_DIR, db_path=DB_PATH)
    STORAGE.init_db()


def verify_doctor_token(token: str) -> dict[str, str] | None:
    """Resolve an active doctor session token to clinician profile details."""
    return get_storage().verify_doctor_token(token)


def verify_patient_token(token: str) -> dict[str, Any] | None:
    """Resolve an active patient session token to patient profile details."""
    return get_storage().verify_patient_token(token)


def analyze_assistant_query(raw_query: str, lang: str) -> dict[str, Any]:
    """Process a natural-language voice/text command from the frontend assistant."""
    lang = lang if lang in HOME_I18N else "en"
    q = (raw_query or "").strip()
    n = q.lower()

    if any(w in n for w in ("tamil", "தமிழ்")):
        return {"switchLanguage": "ta"}
    if any(w in n for w in ("hindi", "हिन्दी", "हिंदी")):
        return {"switchLanguage": "hi"}
    if "english" in n:
        return {"switchLanguage": "en"}

    if any(w in n for w in ("patient", "நோயாளி", "मरीज़", "मरीज")):
        msgs = {
            "en": ("Opening Patient Portal", "Navigating to the Patient Portal for sign in, registration, symptom checks, and appointments."),
            "ta": ("நோயாளி பகுதி திறக்கிறது", "பதிவு, உள்நுழைவு மற்றும் மருத்துவ சேவைகளுக்காக நோயாளி பகுதிக்கு செல்கிறோம்."),
            "hi": ("मरीज़ पोर्टल खुल रहा है", "पंजीकरण, लॉगिन और लक्षण जांच के लिए मरीज़ पोर्टल खोल रहे हैं।"),
        }
        title, body = msgs[lang]
        return {
            "urgency": "consult",
            "badge": "Navigation",
            "title": title,
            "body": body,
            "steps": [],
            "navigateTo": "patient.html",
            "actions": [{"label": "Patient Portal", "href": "patient.html"}],
        }

    if any(w in n for w in ("doctor", "clinician", "மருத்துவர்", "डॉक्टर")):
        msgs = {
            "en": ("Opening Doctor Portal", "Navigating to the Doctor Portal. Please sign in with your Doctor Login ID."),
            "ta": ("மருத்துவர் பகுதி திறக்கிறது", "மருத்துவர் பகுதிக்குச் செல்கிறோம். உங்கள் Doctor Login ID மூலம் உள்நுழையவும்."),
            "hi": ("डॉक्टर पोर्टल खुल रहा है", "डॉक्टर पोर्टल खोल रहे हैं। कृपया अपनी डॉक्टर लॉगिन आईडी से साइन इन करें।"),
        }
        title, body = msgs[lang]
        return {
            "urgency": "consult",
            "badge": "Navigation",
            "title": title,
            "body": body,
            "steps": [],
            "navigateTo": "doctor.html",
            "actions": [{"label": "Doctor Portal", "href": "doctor.html"}],
        }

    if any(w in n for w in ("emergency", "sos", "108", "112", "chest pain", "breathing", "heart attack", "நெஞ்சு", "அவசர", "सीने", "आपातकाल")):
        msgs = {
            "en": (
                "Emergency SOS Guidance",
                "If someone has chest pain, breathing trouble, or severe distress, call 108 or 112 immediately.",
                ["Call 108 / 112 right away", "Keep the person seated and calm", "Open Emergency SOS for GPS sharing"],
            ),
            "ta": (
                "அவசர உதவி (108 / 112)",
                "நெஞ்சு வலி அல்லது மூச்சுத் திணறல் இருந்தால் உடனே 108 அல்லது 112-ஐ அழைக்கவும்.",
                ["உடனே 108 / 112 அழைக்கவும்", "நபரை அமைதியாக அமர வைக்கவும்", "Emergency SOS பக்கத்தைத் திறக்கவும்"],
            ),
            "hi": (
                "आपातकालीन सहायता (108 / 112)",
                "सीने में दर्द या सांस की तकलीफ होने पर तुरंत 108 या 112 पर कॉल करें।",
                ["तुरंत 108 / 112 पर कॉल करें", "व्यक्ति को शांत बैठाएं", "Emergency SOS पेज खोलें"],
            ),
        }
        title, body, steps = msgs[lang]
        return {
            "urgency": "emergency",
            "badge": "Emergency SOS",
            "title": title,
            "body": body,
            "steps": steps,
            "warning": "Seek emergency medical care immediately.",
            "actions": [
                {"label": "Emergency SOS", "href": "emergency.html", "danger": True},
                {"label": "Call 108", "href": "tel:108", "danger": True},
            ],
        }

    search_url = f"https://www.google.com/search?q={quote_plus(q + ' medical guidance')}"
    maps_url = "https://www.google.com/maps/search/hospitals+near+me"

    if any(w in n for w in ("fever", "temperature", "chills", "காய்ச்சல்", "बुखार")):
        return {
            "urgency": "consult",
            "badge": "Python Triage · Fever",
            "title": "Fever Assessment & Next Steps" if lang == "en" else ("காய்ச்சல் வழிகாட்டுதல்" if lang == "ta" else "बुखार के लिए सलाह"),
            "body": (
                "Stay hydrated with water or ORS, monitor your temperature every 4 hours, and rest. "
                "Book a doctor consultation if fever exceeds 102°F or lasts over 48 hours."
            ),
            "steps": [
                "Hydrate frequently and rest in a cool room",
                "Open Patient Portal to run a full symptom check",
                "Consult a physician if fever persists > 2 days",
            ],
            "actions": [
                {"label": "Patient Portal", "href": "patient.html"},
                {"label": "Nearby Hospitals", "href": maps_url, "external": True},
            ],
        }

    if any(w in n for w in ("hospital", "clinic", "near me", "maps", "மருத்துவமனை", "अस्पताल")):
        return {
            "urgency": "consult",
            "badge": "Google Maps",
            "title": "Nearby Hospitals & Clinics",
            "body": "Use Google Maps below to find the closest hospitals, clinics, and 24/7 emergency centers.",
            "steps": ["Tap Nearby Hospitals to open Google Maps", "Or book an appointment in the Patient Portal"],
            "actions": [
                {"label": "Nearby Hospitals (Maps)", "href": maps_url, "external": True},
                {"label": "Patient Portal", "href": "patient.html"},
            ],
        }

    return {
        "urgency": "consult",
        "badge": "Medora AI Assistant",
        "title": "How I Can Guide You Next",
        "body": (
            f'I received: "{q}". You can select Patient to sign in or register and run a symptom check, '
            "select Doctor for the clinical triage dashboard, or search Google below."
        ),
        "steps": [
            "Tap PATIENT for Registration, Login, Symptoms & Appointments",
            "Tap DOCTOR for Login ID Triage Queue & SOAP Notes",
            "Ask about fever, headache, cough, or nearby hospitals",
        ],
        "actions": [
            {"label": "Search on Google", "href": search_url, "external": True},
            {"label": "Patient Portal", "href": "patient.html"},
            {"label": "Doctor Portal", "href": "doctor.html"},
        ],
    }


def evaluate_triage(payload: dict[str, Any], patient: dict[str, Any] | None = None) -> dict[str, Any]:
    """Evaluate structured symptom form data and log urgent/moderate cases to the doctor queue."""
    sym = str(payload.get("primary", "fever")).strip()
    dur = str(payload.get("duration", "today")).strip()
    sev = str(payload.get("severity", "mild")).strip()
    age = str(payload.get("ageGroup", "adult")).strip()
    notes = str(payload.get("notes", "")).strip()

    level = "Low / Self-Care"
    badge_cls = "badge low"
    priority = "low"
    priority_label = "Routine"
    advice = (
        "Monitor at home with rest and fluids. Book a routine consultation "
        "if symptoms do not improve within 48 hours."
    )

    if sym == "chest pain" or sev == "severe":
        level = "Emergency (108)" if sym == "chest pain" else "Urgent Review"
        badge_cls = "badge high"
        priority = "high"
        priority_label = "Urgent"
        advice = (
            "Red-flag symptom detected. Call 108 / 112 immediately or open Emergency SOS. Do not exert yourself or drive."
            if sym == "chest pain"
            else "Because severity is marked Severe, please arrange an urgent same-day medical evaluation or visit Urgent Care."
        )
    elif sev == "moderate" or dur in ("4 days", "1 week") or age != "adult":
        level = "Consult Doctor"
        badge_cls = "badge medium"
        priority = "medium"
        priority_label = "Moderate"
        advice = (
            "Recommended to schedule a physician consultation (video or in-clinic) today, "
            "especially considering duration or age group."
        )

    profile = f"Symptom: {sym}, Duration: {dur}, Severity: {sev}, Age group: {age}"
    if notes:
        profile += f", Notes: {notes}"

    summary = (
        f"Urgency Classification: {level}\n"
        f"Reported Profile: {profile}\n\n"
        f"Clinical Guidance:\n"
        f"• {advice}\n"
        f"• Keep track of temperature, hydration, and any new warning signs.\n"
        f"• If you develop breathing trouble, confusion, or severe pain, seek emergency care immediately."
    )

    queue_id = f"P-{int(time.time() * 100) % 100000}"
    display_name = (
        f"{patient['fullName']} ({patient['patientId']})"
        if patient
        else f"Self-Check ({age.title()})"
    )

    storage = get_storage()
    storage.upsert_triage_entry(
        {
            "id": queue_id,
            "name": display_name,
            "priority": priority,
            "priority_label": priority_label,
            "complaint": f"{sym.title()} · {dur} · {sev}" + (f" ({notes})" if notes else ""),
            "vitals": "Patient-reported intake · Pending clinic vitals",
            "triage_summary": advice,
            "status": "Waiting",
        }
    )
    if patient:
        rec_badge = "high" if priority == "high" else ("medium" if priority == "medium" else "low")
        storage.add_medical_record(
            {
                "id": f"rec-{int(time.time() * 1000)}",
                "patient_id": patient["patientId"],
                "title": f"AI Triage Check: {sym.title()} ({level})",
                "summary": f"{profile} · {advice}",
                "status_label": level,
                "badge_cls": rec_badge,
                "created_at": datetime.now().isoformat(timespec="seconds"),
            }
        )

    return {
        "level": level,
        "badgeClass": badge_cls,
        "promptText": profile,
        "summary": summary,
        "queueId": queue_id,
    }


def build_soap_note(patient_row: dict[str, Any], extra_exam: str) -> str:
    """Format a structured clinical SOAP note for a queued patient."""
    exam = extra_exam.strip() or "Pending focused physical examination."
    return (
        f"PATIENT: {patient_row['name']} ({patient_row['id']}) | PRIORITY: {patient_row['priority_label'].upper()}\n\n"
        f"S (Subjective):\n• Chief Complaint: {patient_row['complaint']}\n\n"
        f"O (Objective):\n• Vitals: {patient_row['vitals']}\n• Exam Notes: {exam}\n\n"
        f"A (Assessment):\n• Clinical Triage Impression: {patient_row['triage_summary']}\n\n"
        f"P (Plan):\n• Confirm differential with targeted diagnostics as indicated.\n"
        f"• Discuss red-flag return precautions and schedule follow-up."
    )


class MedoraHandler(SimpleHTTPRequestHandler):
    """HTTP handler serving static frontend assets and JSON API endpoints."""

    def __init__(self, *args: Any, **kwargs: Any) -> None:
        super().__init__(*args, directory=str(BASE_DIR), **kwargs)

    def end_headers(self) -> None:
        self.send_header("Cache-Control", "no-store")
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Headers", "Content-Type, Authorization, X-Doctor-Token, X-Patient-Token")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, PATCH, DELETE, OPTIONS")
        super().end_headers()

    def do_OPTIONS(self) -> None:
        self.send_response(HTTPStatus.NO_CONTENT)
        self.end_headers()

    def _send_json(self, status: int, data: Any) -> None:
        raw = json.dumps(data, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(raw)))
        self.end_headers()
        self.wfile.write(raw)

    def _read_json(self) -> dict[str, Any]:
        length = int(self.headers.get("Content-Length", "0") or "0")
        if length <= 0:
            return {}
        body = self.rfile.read(length)
        return json.loads(body.decode("utf-8"))

    def _get_header_token(self, custom_header: str) -> str:
        header_tok = self.headers.get(custom_header, "")
        if header_tok:
            return header_tok.strip()
        auth = self.headers.get("Authorization", "")
        if auth.lower().startswith("bearer "):
            return auth[7:].strip()
        return ""

    def _require_doctor(self) -> dict[str, str] | None:
        doctor = verify_doctor_token(self._get_header_token("X-Doctor-Token"))
        if not doctor:
            self._send_json(HTTPStatus.UNAUTHORIZED, {"error": "Doctor login required"})
            return None
        return doctor

    def _require_patient(self) -> dict[str, Any] | None:
        patient = verify_patient_token(self._get_header_token("X-Patient-Token"))
        if not patient:
            self._send_json(HTTPStatus.UNAUTHORIZED, {"error": "Patient login required"})
            return None
        return patient

    def do_GET(self) -> None:
        parsed = urlparse(self.path)
        path = parsed.path

        if path == "/api/health":
            self._send_json(
                HTTPStatus.OK,
                {"status": "ok", "service": "medora-ai-python", "db": get_storage().backend_name},
            )
            return

        if path == "/api/stats":
            self._send_json(HTTPStatus.OK, get_storage().get_system_stats())
            return

        if path == "/api/home-config":
            qs = parse_qs(parsed.query)
            lang = (qs.get("lang", ["en"])[0] or "en").lower()
            self._send_json(HTTPStatus.OK, HOME_I18N.get(lang, HOME_I18N["en"]))
            return

        if path == "/api/patient/session":
            patient = self._require_patient()
            if not patient:
                return
            self._send_json(HTTPStatus.OK, {"authenticated": True, "patient": patient})
            return

        if path == "/api/patient/records":
            patient = self._require_patient()
            if not patient:
                return
            self._send_json(HTTPStatus.OK, {"records": get_storage().get_patient_records(patient["patientId"])})
            return

        if path == "/api/appointments":
            patient = self._require_patient()
            if not patient:
                return
            self._send_json(HTTPStatus.OK, {"appointments": get_storage().get_appointments(patient["patientId"])})
            return

        if path == "/api/medications":
            patient = self._require_patient()
            if not patient:
                return
            self._send_json(HTTPStatus.OK, {"medications": get_storage().get_medications(patient["patientId"])})
            return

        if path == "/api/doctor/session":
            doctor = self._require_doctor()
            if not doctor:
                return
            self._send_json(HTTPStatus.OK, {"authenticated": True, "doctor": doctor})
            return

        if path == "/api/doctor/queue":
            if not self._require_doctor():
                return
            self._send_json(HTTPStatus.OK, {"patients": get_storage().get_triage_queue()})
            return

        if path == "/api/doctor/appointments":
            if not self._require_doctor():
                return
            self._send_json(HTTPStatus.OK, {"appointments": get_storage().get_all_appointments()})
            return

        if path == "/api/doctor/emergencies":
            if not self._require_doctor():
                return
            self._send_json(HTTPStatus.OK, {"emergencies": get_storage().get_emergency_logs()})
            return

        # Normalize root and case-insensitive patient.html path
        if path in ("/", ""):
            self.path = "/index.html"
        elif path.lower() == "/patient.html":
            self.path = "/patient.html"

        target_ext = Path(urlparse(self.path).path).suffix.lower()
        if target_ext not in ALLOWED_STATIC_EXTENSIONS:
            self.send_error(HTTPStatus.FORBIDDEN, "Access denied")
            return

        super().do_GET()

    def do_POST(self) -> None:
        path = urlparse(self.path).path
        try:
            payload = self._read_json()
        except json.JSONDecodeError:
            self._send_json(HTTPStatus.BAD_REQUEST, {"error": "Invalid JSON"})
            return

        if path == "/api/assistant/query":
            result = analyze_assistant_query(str(payload.get("query", "")), str(payload.get("lang", "en")))
            self._send_json(HTTPStatus.OK, result)
            return

        if path == "/api/emergency/sos":
            lat = payload.get("latitude")
            lng = payload.get("longitude")
            maps_url = str(payload.get("mapsUrl", "")).strip() or "https://www.google.com/maps/search/hospitals+near+me"
            sos_id = f"SOS-{int(time.time() * 100) % 100000}"
            now_iso = datetime.now().isoformat(timespec="seconds")
            get_storage().log_emergency_sos(sos_id, lat, lng, maps_url, now_iso)
            self._send_json(HTTPStatus.CREATED, {"sosId": sos_id, "mapsUrl": maps_url, "recordedAt": now_iso})
            return

        if path == "/api/patient/register":
            full_name = str(payload.get("fullName", "")).strip()
            email = str(payload.get("email", "")).strip().lower()
            phone = str(payload.get("phone", "")).strip()
            gender = str(payload.get("gender", "Prefer not to say")).strip() or "Prefer not to say"
            blood_group = str(payload.get("bloodGroup", "Unknown")).strip() or "Unknown"
            password = str(payload.get("password", "")).strip()
            try:
                age = int(payload.get("age")) if str(payload.get("age", "")).strip() else None
            except ValueError:
                self._send_json(HTTPStatus.BAD_REQUEST, {"error": "Age must be a valid number"})
                return

            if not full_name or not email or not phone or not password:
                self._send_json(HTTPStatus.BAD_REQUEST, {"error": "Full name, email, phone, and password are required"})
                return
            if "@" not in email or "." not in email:
                self._send_json(HTTPStatus.BAD_REQUEST, {"error": "Please enter a valid email address"})
                return
            if len(password) < 6:
                self._send_json(HTTPStatus.BAD_REQUEST, {"error": "Password must be at least 6 characters"})
                return

            reg = get_storage().register_patient(full_name, email, phone, age, gender, blood_group, password)
            if not reg:
                self._send_json(HTTPStatus.CONFLICT, {"error": "An account with this email already exists. Please sign in."})
                return
            token, patient_data = reg
            self._send_json(HTTPStatus.CREATED, {"token": token, "patient": patient_data})
            return

        if path == "/api/patient/login":
            identifier = str(payload.get("identifier", "")).strip()
            password = str(payload.get("password", "")).strip()
            if not identifier or not password:
                self._send_json(HTTPStatus.BAD_REQUEST, {"error": "Email/Patient ID and password are required"})
                return

            auth = get_storage().login_patient(identifier, password)
            if not auth:
                self._send_json(HTTPStatus.UNAUTHORIZED, {"error": "Invalid Email/Patient ID or password"})
                return
            token, patient_data = auth
            self._send_json(HTTPStatus.OK, {"token": token, "patient": patient_data})
            return

        if path == "/api/patient/logout":
            token = self._get_header_token("X-Patient-Token")
            get_storage().logout_patient(token)
            self._send_json(HTTPStatus.OK, {"loggedOut": True})
            return

        if path == "/api/triage":
            patient = self._require_patient()
            if not patient:
                return
            self._send_json(HTTPStatus.OK, evaluate_triage(payload, patient=patient))
            return

        if path == "/api/doctor/login":
            login_id = str(payload.get("loginId", "")).strip().upper()
            passcode = str(payload.get("passcode", "")).strip()
            if not login_id or not passcode:
                self._send_json(HTTPStatus.BAD_REQUEST, {"error": "Doctor Login ID and passcode are required"})
                return

            auth = get_storage().login_doctor(login_id, passcode)
            if not auth:
                self._send_json(HTTPStatus.UNAUTHORIZED, {"error": "Invalid Doctor Login ID or passcode"})
                return
            token, doctor_data = auth
            self._send_json(HTTPStatus.OK, {"token": token, "doctor": doctor_data})
            return

        if path == "/api/doctor/logout":
            token = self._get_header_token("X-Doctor-Token")
            get_storage().logout_doctor(token)
            self._send_json(HTTPStatus.OK, {"loggedOut": True})
            return

        if path == "/api/appointments":
            patient = self._require_patient()
            if not patient:
                return
            appt_id = f"a{int(time.time() * 1000)}"
            doctor = str(payload.get("doctor", "")).strip()
            mode = str(payload.get("mode", "")).strip()
            date = str(payload.get("date", "")).strip()
            slot = str(payload.get("time", "")).strip()
            reason = str(payload.get("reason", "")).strip()
            if not (doctor and mode and date and slot and reason):
                self._send_json(HTTPStatus.BAD_REQUEST, {"error": "Missing appointment fields"})
                return
            get_storage().create_appointment(
                {
                    "id": appt_id,
                    "patient_id": patient["patientId"],
                    "doctor": doctor,
                    "mode": mode,
                    "date": date,
                    "time": slot,
                    "reason": reason,
                    "created_at": datetime.now().isoformat(timespec="seconds"),
                }
            )
            self._send_json(HTTPStatus.CREATED, {"id": appt_id})
            return

        if path == "/api/medications":
            patient = self._require_patient()
            if not patient:
                return
            med_id = f"m{int(time.time() * 1000)}"
            name = str(payload.get("name", "")).strip()
            med_time = str(payload.get("time", "")).strip()
            if not (name and med_time):
                self._send_json(HTTPStatus.BAD_REQUEST, {"error": "Missing medication fields"})
                return
            get_storage().create_medication(
                {"id": med_id, "patient_id": patient["patientId"], "name": name, "time": med_time}
            )
            self._send_json(HTTPStatus.CREATED, {"id": med_id})
            return

        if path == "/api/doctor/soap":
            if not self._require_doctor():
                return
            pid = str(payload.get("patientId", "")).strip()
            extra = str(payload.get("findings", "")).strip()
            row = get_storage().get_triage_patient(pid)
            if not row:
                self._send_json(HTTPStatus.NOT_FOUND, {"error": "Patient not found"})
                return
            soap = build_soap_note(row, extra)
            get_storage().save_triage_soap(pid, extra, soap)
            self._send_json(HTTPStatus.OK, {"soap": soap, "saved": True})
            return

        self._send_json(HTTPStatus.NOT_FOUND, {"error": "Endpoint not found"})

    def do_PATCH(self) -> None:
        path = urlparse(self.path).path

        if path.startswith("/api/medications/"):
            patient = self._require_patient()
            if not patient:
                return
            med_id = path.rsplit("/", 1)[-1]
            next_taken = get_storage().toggle_medication(med_id, patient["patientId"])
            if next_taken is None:
                self._send_json(HTTPStatus.NOT_FOUND, {"error": "Medication not found"})
                return
            self._send_json(HTTPStatus.OK, {"id": med_id, "taken": next_taken})
            return

        if path.startswith("/api/doctor/queue/"):
            if not self._require_doctor():
                return
            pid = path.rsplit("/", 1)[-1]
            if not get_storage().complete_triage_patient(pid):
                self._send_json(HTTPStatus.NOT_FOUND, {"error": "Patient not found"})
                return
            self._send_json(HTTPStatus.OK, {"id": pid, "status": "Completed"})
            return

        if path.startswith("/api/doctor/appointments/"):
            if not self._require_doctor():
                return
            appt_id = path.rsplit("/", 1)[-1]
            try:
                payload = self._read_json()
            except json.JSONDecodeError:
                payload = {}
            next_status = str(payload.get("status", "Confirmed")).strip()
            if next_status not in ("Scheduled", "Confirmed", "Completed"):
                self._send_json(HTTPStatus.BAD_REQUEST, {"error": "Invalid status"})
                return
            if not get_storage().update_appointment_status(appt_id, next_status):
                self._send_json(HTTPStatus.NOT_FOUND, {"error": "Appointment not found"})
                return
            self._send_json(HTTPStatus.OK, {"id": appt_id, "status": next_status})
            return

        self._send_json(HTTPStatus.NOT_FOUND, {"error": "Endpoint not found"})

    def do_DELETE(self) -> None:
        path = urlparse(self.path).path
        if path.startswith("/api/appointments/"):
            patient = self._require_patient()
            if not patient:
                return
            appt_id = path.rsplit("/", 1)[-1]
            get_storage().delete_appointment(appt_id, patient["patientId"])
            self._send_json(HTTPStatus.OK, {"deleted": appt_id})
            return

        if path.startswith("/api/medications/"):
            patient = self._require_patient()
            if not patient:
                return
            med_id = path.rsplit("/", 1)[-1]
            if not get_storage().delete_medication(med_id, patient["patientId"]):
                self._send_json(HTTPStatus.NOT_FOUND, {"error": "Medication not found"})
                return
            self._send_json(HTTPStatus.OK, {"deleted": med_id})
            return

        self._send_json(HTTPStatus.NOT_FOUND, {"error": "Endpoint not found"})


def run_server(host: str = "127.0.0.1", port: int | None = None) -> None:
    """Initialize configured storage (Supabase or SQLite) and launch the MEDORA AI web server."""
    init_db()
    listen_port = port or int(os.environ.get("PYTHON_PORT", "8000"))
    server = ThreadingHTTPServer((host, listen_port), MedoraHandler)
    print(f"MEDORA AI server running at http://{host}:{listen_port} (db: {get_storage().backend_name})")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nShutting down MEDORA AI server.")
        server.server_close()


if __name__ == "__main__":
    run_server()

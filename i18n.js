/* ===== MEDORA Site-Wide Multilingual Translator (English, தமிழ், हिन्दी) ===== */
(function (global) {
  "use strict";

  const LANG_KEY = "medoraLang";

  const TA = {
    // Shared Navigation & Brand
    "AI Healthcare Assistant": "AI மருத்துவ உதவியாளர்",
    "Clinical Voice & Google Assistant": "மருத்துவ குரல் & Google Assistant",
    "Clinic Administration": "மருத்துவமனை நிர்வாகம்",
    "Home": "முகப்பு",
    "Patient Portal": "நோயாளி பகுதி",
    "Doctor Portal": "மருத்துவர் பகுதி",
    "Admin": "நிர்வாகம்",
    "Emergency": "அவசரம்",
    "EMERGENCY": "அவசரம்",
    "EMERGENCY 108": "அவசரம் 108",
    "CALL 108": "108 அழைக்கவும்",
    "Sign Out": "வெளியேறு",
    "Ask Google Assistant": "Google Assistant கேளுங்கள்",
    "Open Google Assistant": "Google Assistant திற",

    // Home Page
    "Select Your Language": "உங்கள் மொழியைத் தேர்ந்தெடுக்கவும்",
    "Are you a Patient or Doctor?": "நீங்கள் நோயாளியா அல்லது மருத்துவரா?",
    "PATIENT": "PATIENT · நோயாளி",
    "DOCTOR": "DOCTOR · மருத்துவர்",
    "Voice Guide": "குரல் வழிகாட்டி",
    "Speak": "பேசுங்கள்",
    "Ask": "கேள்",
    "🚨 Chest Pain SOS": "🚨 நெஞ்சு வலி SOS",
    "🏥 Nearby Hospitals": "🏥 அருகிலுள்ள மருத்துவமனைகள்",
    "🧑‍⚕️ Patient Portal": "🧑‍⚕️ நோயாளி பகுதி",
    "🏥 Nearby Hospitals (GPS)": "🏥 அருகிலுள்ள மருத்துவமனைகள் (GPS)",
    "Open in Google Maps": "Google Maps-இல் திற",
    "Directions": "வழிகாட்டுதல்",
    "Patients": "நோயாளிகள்",
    "Waiting Triage": "காத்திருக்கும் வரிசை",
    "Appointments": "முன்பதிவுகள்",
    "Doctors Ready": "தயாராக உள்ள மருத்துவர்கள்",
    "SQLite Live": "SQLite இணைப்பில் உள்ளது",

    // Patient Auth & Dashboard
    "Patient Access": "நோயாளி அணுகல்",
    "Patient Sign In & Registration": "நோயாளி உள்நுழைவு & பதிவு",
    "Sign in with your Patient ID / Email or register a new patient account to manage symptoms, appointments, and records.": "உங்கள் Patient ID / மின்னஞ்சல் மூலம் உள்நுழையவும் அல்லது புதிய நோயாளி கணக்கை உருவாக்கவும்.",
    "Patient Login": "நோயாளி உள்நுழைவு",
    "New Registration": "புதிய பதிவு",
    "Email or Patient ID": "மின்னஞ்சல் அல்லது Patient ID",
    "Password": "கடவுச்சொல்",
    "Sign In to Patient Portal": "நோயாளி பகுதியில் உள்நுழைக",
    "Use Demo Patient (PT-1001)": "Demo நோயாளி (PT-1001)",
    "Demo Patient Account:": "மாதிரி நோயாளி கணக்கு:",
    "Full Name": "முழு பெயர்",
    "Email Address": "மின்னஞ்சல் முகவரி",
    "Phone Number": "தொலைபேசி எண்",
    "Age": "வயது",
    "Gender": "பாலினம்",
    "Blood Group": "இரத்த வகை",
    "Create Password (min 6 chars)": "கடவுச்சொல் (குறைந்தது 6 எழுத்துகள்)",
    "Register & Open Portal": "பதிவு செய்து திறக்கவும்",
    "Patient Signed In": "நோயாளி உள்நுழைந்துள்ளார்",
    "Patient Care Portal": "நோயாளி பராமரிப்புப் பகுதி",
    "Symptom triage, Google Assistant voice help, appointment booking, medical records, and medication tracking.": "அறிகுறி பரிசோதனை, Google Assistant குரல் உதவி, மருத்துவர் முன்பதிவு, மருத்துவ ஆவணங்கள் மற்றும் மருந்து நினைவூட்டல்.",
    "Upcoming Visits": "வரவிருக்கும் சந்திப்புகள்",
    "Confirmed bookings": "உறுதி செய்யப்பட்டவை",
    "Active Medications": "தற்போதைய மருந்துகள்",
    "0 taken today": "இன்று 0 எடுக்கப்பட்டது",
    "Medical Records": "மருத்துவ ஆவணங்கள்",
    "Labs & prescriptions": "ஆய்வகம் & மருந்துச்சீட்டுகள்",
    "Google Assistant": "Google Assistant",
    "24/7 Ready": "24/7 தயார்",
    "Symptom Checker": "அறிகுறி பரிசோதனை",
    "Book Appointment": "நேரம் முன்பதிவு",
    "Medicine Reminders": "மருந்து நினைவூட்டல்",
    "Structured Symptom Check": "அறிகுறி பரிசோதனைப் படிவம்",
    "Instant Triage": "உடனடி வகைப்பாடு",
    "Primary Symptom": "முதன்மை அறிகுறி",
    "Duration": "கால அளவு",
    "Severity": "தீவிரம்",
    "Age Group": "வயது பிரிவு",
    "Pre-existing Condition": "ஏற்கனவே உள்ள நோய்",
    "Symptom Message / Additional Details": "அறிகுறி விவரம் / கூடுதல் தகவல்",
    "Run Triage Assessment": "பரிசோதனை நடத்து",
    "Assessment Output": "பரிசோதனை முடிவு",
    "Ready": "தயார்",
    "Read Result Aloud": "முடிவை வாசிக்கவும்",
    "Book Doctor Visit": "மருத்துவரை முன்பதிவு செய்க",
    "Book a Doctor Consultation": "மருத்துவர் ஆலோசனை முன்பதிவு",
    "Filter by Specialization": "சிறப்புப் பிரிவு வடிகட்டி",
    "All Specializations": "அனைத்து பிரிவுகளும்",
    "Select Doctor": "மருத்துவரைத் தேர்ந்தெடுக்கவும்",
    "Appointment Date": "முன்பதிவு தேதி",
    "Available Future Slots": "காலியான நேரங்கள்",
    "Use Suggested Slot": "பரிந்துரைத்த நேரத்தைத் தேர்ந்தெடு",
    "Reason / Chief Complaint": "காரணம் / முக்கிய பிரச்சனை",
    "Confirm Booking": "முன்பதிவை உறுதிப்படுத்து",
    "Your Scheduled Visits": "உங்கள் முன்பதிவுகள்",
    "Recent Medical Records & Lab Reports": "சமீபத்திய மருத்துவ ஆவணங்கள் & ஆய்வக அறிக்கைகள்",
    "Verified Summary": "சரிபார்க்கப்பட்ட சுருக்கம்",
    "Daily Medication Schedule": "தினசரி மருந்து அட்டவணை",
    "Add Medicine Reminder": "மருந்து நினைவூட்டல் சேர்",
    "Medicine & Dosage": "மருந்து & அளவு",
    "Schedule / Timing": "நேரம் / அட்டவணை",
    "Add Reminder": "நினைவூட்டல் சேர்",
    "Reschedule": "நேரம் மாற்று",
    "Cancel": "ரத்து செய்",

    // Doctor Portal
    "Clinician Verification": "மருத்துவர் சரிபார்ப்பு",
    "Doctor Portal Sign In": "மருத்துவர் உள்நுழைவு",
    "Enter your Doctor Email / Login ID and password to manage your availability and appointments.": "உங்கள் கிடைக்கும் நேரம் மற்றும் முன்பதிவுகளை நிர்வகிக்க உள்நுழையவும்.",
    "Doctor Email or Login ID": "மருத்துவர் மின்னஞ்சல் அல்லது Login ID",
    "Sign In to Doctor Portal": "மருத்துவர் பகுதியில் உள்நுழைக",
    "Use Demo ID (DR-101)": "Demo ID (DR-101)",
    "Signed In": "உள்நுழைந்துள்ளார்",
    "Clinician Triage & Google Assistant": "மருத்துவர் பணிப்பகுதி & Google Assistant",
    "Prioritized patient queue, vitals alerts, SOAP documentation, and Google Assistant voice support.": "நோயாளி முன்னுரிமைப் பட்டியல், உயிர் அளவுகள் மற்றும் SOAP குறிப்பு உருவாக்கி.",
    "Consults Completed": "முடிந்த ஆலோசனைகள்",
    "SOAP Drafts": "SOAP குறிப்புகள்",
    "On-Call Status": "பணி நிலை",
    "Active Shift": "பணியில் உள்ளார்",
    "Live Patient Triage Queue": "நோயாளி வரிசை",
    "All": "அனைத்தும்",
    "Urgent": "அவசரம்",
    "Moderate": "மிதமானது",
    "Routine": "சாதாரணம்",
    "↻ Refresh": "↻ புதுப்பி",
    "Clinical Scribe & SOAP Note": "மருத்துவ SOAP குறிப்பு",
    "Select Patient": "நோயாளியைத் தேர்ந்தெடு",
    "Clinician Exam / Additional Observations": "மருத்துவர் பரிசோதனை குறிப்புகள்",
    "Generate SOAP Note": "SOAP குறிப்பு உருவாக்கு",
    "Mark Consult Complete": "ஆலோசனை முடிந்தது",
    "Copy SOAP Note": "SOAP குறிப்பை நகலெடு",
    "My Appointments": "என் முன்பதிவுகள்",
    "Available Days & Time Slots": "கிடைக்கும் நாட்கள் & நேரங்கள்",
    "Available Days": "கிடைக்கும் நாட்கள்",
    "Save Availability": "நேரத்தை சேமி",
    "Accept": "ஏற்றுக்கொள்",
    "Complete": "முடிந்தது",
    "Reject": "நிராகரி",

    // Admin Portal
    "Admin Access": "நிர்வாக அணுகல்",
    "Admin Portal Sign In": "நிர்வாக உள்நுழைவு",
    "Sign in to manage doctors, view all patients, and monitor daily appointment counts.": "மருத்துவர்களை நிர்வகிக்கவும், நோயாளிகள் மற்றும் முன்பதிவுகளைப் பார்க்கவும் உள்நுழையவும்.",
    "Admin Email or ID": "நிர்வாக மின்னஞ்சல் அல்லது ID",
    "Sign In to Admin": "நிர்வாக பகுதியில் உள்நுழைக",
    "Use Demo Admin (ADM-01)": "Demo நிர்வாகி (ADM-01)",
    "Clinic Admin Dashboard": "மருத்துவமனை நிர்வாக முகப்பு",
    "Manage doctors, inspect all patient registrations, and monitor total & daily appointments.": "மருத்துவர்களை நிர்வகிக்கவும், நோயாளிகள் மற்றும் தினசரி முன்பதிவுகளை கண்காணிக்கவும்.",
    "Total Appointments": "மொத்த முன்பதிவுகள்",
    "Today's Appointments": "இன்றைய முன்பதிவுகள்",
    "Registered Patients": "பதிவு செய்த நோயாளிகள்",
    "Active Doctors": "செயலில் உள்ள மருத்துவர்கள்",
    "Add / Edit Doctor": "மருத்துவரை சேர் / திருத்து",
    "Doctor Name": "மருத்துவர் பெயர்",
    "Email": "மின்னஞ்சல்",
    "Specialization": "சிறப்புப் பிரிவு",
    "Save Doctor": "மருத்துவரை சேமி",
    "Doctors Directory": "மருத்துவர்கள் பட்டியல்",
    "All Appointments": "அனைத்து முன்பதிவுகள்",
    "All Patients": "அனைத்து நோயாளிகள்",
    "Edit": "திருத்து",
    "Remove": "நீக்கு",

    // Emergency Portal
    "Emergency Rapid Response": "அவசர மருத்துவ உதவி",
    "Stay calm. If someone's life is in danger, call 108 or 112 immediately before anything else.": "அமைதியாக இருங்கள். உயிருக்கு ஆபத்து என்றால் உடனே 108 அல்லது 112-ஐ அழைக்கவும்.",
    "Ambulance (24/7 Free)": "ஆம்புலன்ஸ் (24/7 இலவசம்)",
    "National Emergency": "தேசிய அவசர எண்",
    "🚨 Emergency Priority Appointment": "🚨 அவசர முன்னுரிமை முன்பதிவு",
    "Priority #0 · Skips Regular Queue": "முன்னுரிமை #0 · சாதாரண வரிசையை விட முதன்மை",
    "Related Specialist Needed": "தேவையான சிறப்பு மருத்துவர்",
    "Emergency Symptom / Condition": "அவசர அறிகுறி / நிலை",
    "Book Priority Emergency Appointment Now": "அவசர முன்னுரிமை முன்பதிவு செய்",
    "Location & Nearest Hospitals": "இருப்பிடம் & அருகிலுள்ள மருத்துவமனைகள்",
    "Share My GPS Location": "என் GPS இருப்பிடத்தைப் பகிர்",
    "Find Nearest Hospitals": "அருகிலுள்ள மருத்துவமனைகளைக் கண்டறி",
    "Voice-Guided First Aid Protocols": "குரல் வழி முதலுதவி முறைகள்",
    "Emergency Helpline Directory": "முக்கிய அவசர உதவி எண்கள்",
    "Chest Pain / Suspected Heart Attack": "நெஞ்சு வலி / மாரடைப்பு அறிகுறி",
    "Heavy Bleeding": "அதிக இரத்தப்போக்கு",
    "Burns": "தீக்காயங்கள்",
    "Choking (Conscious Adult)": "மூச்சுத்திணறல் (விழிப்புடன் உள்ளவர்)",
    "Stroke Signs (F.A.S.T.)": "பக்கவாத அறிகுறிகள் (F.A.S.T.)"
  };

  const HI = {
    // Shared Navigation & Brand
    "AI Healthcare Assistant": "AI स्वास्थ्य सहायक",
    "Clinical Voice & Google Assistant": "क्लिनिकल वॉइस व Google Assistant",
    "Clinic Administration": "क्लिनिक प्रशासन",
    "Home": "होम",
    "Patient Portal": "मरीज़ पोर्टल",
    "Doctor Portal": "डॉक्टर पोर्टल",
    "Admin": "एडमिन",
    "Emergency": "आपातकाल",
    "EMERGENCY": "आपातकाल",
    "EMERGENCY 108": "आपातकाल 108",
    "CALL 108": "108 पर कॉल करें",
    "Sign Out": "साइन आउट",
    "Ask Google Assistant": "Google Assistant से पूछें",
    "Open Google Assistant": "Google Assistant खोलें",

    // Home Page
    "Select Your Language": "अपनी भाषा चुनें",
    "Are you a Patient or Doctor?": "क्या आप मरीज़ हैं या डॉक्टर?",
    "PATIENT": "PATIENT · मरीज़",
    "DOCTOR": "DOCTOR · डॉक्टर",
    "Voice Guide": "वॉइस गाइड",
    "Speak": "बोलें",
    "Ask": "पूछें",
    "🚨 Chest Pain SOS": "🚨 सीने में दर्द SOS",
    "🏥 Nearby Hospitals": "🏥 नजदीकी अस्पताल",
    "🧑‍⚕️ Patient Portal": "🧑‍⚕️ मरीज़ पोर्टल",
    "🏥 Nearby Hospitals (GPS)": "🏥 नजदीकी अस्पताल (GPS)",
    "Open in Google Maps": "Google Maps में खोलें",
    "Directions": "दिशा-निर्देश",
    "Patients": "मरीज़",
    "Waiting Triage": "प्रतीक्षा कतार",
    "Appointments": "अपॉइंटमेंट",
    "Doctors Ready": "उपलब्ध डॉक्टर",
    "SQLite Live": "SQLite लाइव",

    // Patient Auth & Dashboard
    "Patient Access": "मरीज़ प्रवेश",
    "Patient Sign In & Registration": "मरीज़ साइन इन और पंजीकरण",
    "Sign in with your Patient ID / Email or register a new patient account to manage symptoms, appointments, and records.": "अपनी Patient ID / ईमेल से साइन इन करें या नया मरीज़ खाता पंजीकृत करें।",
    "Patient Login": "मरीज़ लॉगिन",
    "New Registration": "नया पंजीकरण",
    "Email or Patient ID": "ईमेल या Patient ID",
    "Password": "पासवर्ड",
    "Sign In to Patient Portal": "मरीज़ पोर्टल में साइन इन करें",
    "Use Demo Patient (PT-1001)": "डेमो मरीज़ (PT-1001)",
    "Demo Patient Account:": "डेमो मरीज़ खाता:",
    "Full Name": "पूरा नाम",
    "Email Address": "ईमेल पता",
    "Phone Number": "फ़ोन नंबर",
    "Age": "उम्र",
    "Gender": "लिंग",
    "Blood Group": "ब्लड ग्रुप",
    "Create Password (min 6 chars)": "पासवर्ड बनाएं (न्यूनतम 6 अक्षर)",
    "Register & Open Portal": "पंजीकरण करें और पोर्टल खोलें",
    "Patient Signed In": "मरीज़ साइन इन",
    "Patient Care Portal": "मरीज़ देखभाल पोर्टल",
    "Symptom triage, Google Assistant voice help, appointment booking, medical records, and medication tracking.": "लक्षण जांच, Google Assistant वॉइस मदद, डॉक्टर अपॉइंटमेंट, मेडिकल रिकॉर्ड और दवा रिमाइंडर।",
    "Upcoming Visits": "आगामी विज़िट",
    "Confirmed bookings": "कन्फ़र्म बुकिंग",
    "Active Medications": "सक्रिय दवाइयाँ",
    "0 taken today": "आज 0 ली गईं",
    "Medical Records": "मेडिकल रिकॉर्ड",
    "Labs & prescriptions": "लैब व प्रिस्क्रिप्शन",
    "Google Assistant": "Google Assistant",
    "24/7 Ready": "24/7 तैयार",
    "Symptom Checker": "लक्षण जांच",
    "Book Appointment": "अपॉइंटमेंट बुक करें",
    "Medicine Reminders": "दवा रिमाइंडर",
    "Structured Symptom Check": "लक्षण जांच फॉर्म",
    "Instant Triage": "तत्काल ट्रायज",
    "Primary Symptom": "मुख्य लक्षण",
    "Duration": "अवधि",
    "Severity": "गंभीरता",
    "Age Group": "आयु वर्ग",
    "Pre-existing Condition": "पूर्व-मौजूदा बीमारी",
    "Symptom Message / Additional Details": "लक्षण विवरण / अतिरिक्त जानकारी",
    "Run Triage Assessment": "ट्रायज जांच चलाएं",
    "Assessment Output": "जांच परिणाम",
    "Ready": "तैयार",
    "Read Result Aloud": "परिणाम सुनें",
    "Book Doctor Visit": "डॉक्टर विज़िट बुक करें",
    "Book a Doctor Consultation": "डॉक्टर परामर्श बुक करें",
    "Filter by Specialization": "विशेषज्ञता से फ़िल्टर करें",
    "All Specializations": "सभी विशेषज्ञताएँ",
    "Select Doctor": "डॉक्टर चुनें",
    "Appointment Date": "अपॉइंटमेंट तिथि",
    "Available Future Slots": "उपलब्ध समय स्लॉट",
    "Use Suggested Slot": "सुझाया गया स्लॉट चुनें",
    "Reason / Chief Complaint": "कारण / मुख्य समस्या",
    "Confirm Booking": "बुकिंग कन्फ़र्म करें",
    "Your Scheduled Visits": "आपकी निर्धारित विज़िट",
    "Recent Medical Records & Lab Reports": "हाल के मेडिकल रिकॉर्ड व लैब रिपोर्ट",
    "Verified Summary": "सत्यापित सारांश",
    "Daily Medication Schedule": "दैनिक दवा समय-सारणी",
    "Add Medicine Reminder": "दवा रिमाइंडर जोड़ें",
    "Medicine & Dosage": "दवा व खुराक",
    "Schedule / Timing": "समय / शेड्यूल",
    "Add Reminder": "रिमाइंडर जोड़ें",
    "Reschedule": "समय बदलें",
    "Cancel": "रद्द करें",

    // Doctor Portal
    "Clinician Verification": "डॉक्टर सत्यापन",
    "Doctor Portal Sign In": "डॉक्टर पोर्टल साइन इन",
    "Enter your Doctor Email / Login ID and password to manage your availability and appointments.": "अपनी उपलब्धता और अपॉइंटमेंट प्रबंधित करने के लिए साइन इन करें।",
    "Doctor Email or Login ID": "डॉक्टर ईमेल या Login ID",
    "Sign In to Doctor Portal": "डॉक्टर पोर्टल में प्रवेश करें",
    "Use Demo ID (DR-101)": "डेमो ID (DR-101)",
    "Signed In": "साइन इन",
    "Clinician Triage & Google Assistant": "डॉक्टर ट्रायज व Google Assistant",
    "Prioritized patient queue, vitals alerts, SOAP documentation, and Google Assistant voice support.": "प्राथमिकता के अनुसार मरीज़ कतार, वाइटल्स अलर्ट और SOAP नोट जनरेटर।",
    "Consults Completed": "पूर्ण परामर्श",
    "SOAP Drafts": "SOAP ड्राफ्ट",
    "On-Call Status": "ड्यूटी स्थिति",
    "Active Shift": "सक्रिय शिफ्ट",
    "Live Patient Triage Queue": "लाइव मरीज़ कतार",
    "All": "सभी",
    "Urgent": "तत्काल",
    "Moderate": "मध्यम",
    "Routine": "सामान्य",
    "↻ Refresh": "↻ रीफ्रेश",
    "Clinical Scribe & SOAP Note": "क्लिनिकल SOAP नोट",
    "Select Patient": "मरीज़ चुनें",
    "Clinician Exam / Additional Observations": "डॉक्टर जांच / अतिरिक्त अवलोकन",
    "Generate SOAP Note": "SOAP नोट बनाएं",
    "Mark Consult Complete": "परामर्श पूर्ण चिह्नित करें",
    "Copy SOAP Note": "SOAP नोट कॉपी करें",
    "My Appointments": "मेरे अपॉइंटमेंट",
    "Available Days & Time Slots": "उपलब्ध दिन व समय स्लॉट",
    "Available Days": "उपलब्ध दिन",
    "Save Availability": "उपलब्धता सहेजें",
    "Accept": "स्वीकार करें",
    "Complete": "पूर्ण",
    "Reject": "अस्वीकार करें",

    // Admin Portal
    "Admin Access": "एडमिन प्रवेश",
    "Admin Portal Sign In": "एडमिन पोर्टल साइन इन",
    "Sign in to manage doctors, view all patients, and monitor daily appointment counts.": "डॉक्टरों को प्रबंधित करने, सभी मरीज़ों और दैनिक अपॉइंटमेंट देखने के लिए साइन इन करें।",
    "Admin Email or ID": "एडमिन ईमेल या ID",
    "Sign In to Admin": "एडमिन पोर्टल में साइन इन करें",
    "Use Demo Admin (ADM-01)": "डेमो एडमिन (ADM-01)",
    "Clinic Admin Dashboard": "क्लिनिक एडमिन डैशबोर्ड",
    "Manage doctors, inspect all patient registrations, and monitor total & daily appointments.": "डॉक्टर प्रबंधित करें, मरीज़ पंजीकरण और कुल व दैनिक अपॉइंटमेंट देखें।",
    "Total Appointments": "कुल अपॉइंटमेंट",
    "Today's Appointments": "आज के अपॉइंटमेंट",
    "Registered Patients": "पंजीकृत मरीज़",
    "Active Doctors": "सक्रिय डॉक्टर",
    "Add / Edit Doctor": "डॉक्टर जोड़ें / संपादित करें",
    "Doctor Name": "डॉक्टर का नाम",
    "Email": "ईमेल",
    "Specialization": "विशेषज्ञता",
    "Save Doctor": "डॉक्टर सहेजें",
    "Doctors Directory": "डॉक्टर निर्देशिका",
    "All Appointments": "सभी अपॉइंटमेंट",
    "All Patients": "सभी मरीज़",
    "Edit": "संपादित करें",
    "Remove": "हटाएं",

    // Emergency Portal
    "Emergency Rapid Response": "आपातकालीन त्वरित सहायता",
    "Stay calm. If someone's life is in danger, call 108 or 112 immediately before anything else.": "शांत रहें। यदि किसी की जान खतरे में है, तो तुरंत 108 या 112 पर कॉल करें।",
    "Ambulance (24/7 Free)": "एम्बुलेंस (24/7 निःशुल्क)",
    "National Emergency": "राष्ट्रीय आपातकाल",
    "🚨 Emergency Priority Appointment": "🚨 आपातकालीन प्राथमिकता अपॉइंटमेंट",
    "Priority #0 · Skips Regular Queue": "प्राथमिकता #0 · सामान्य कतार से पहले",
    "Related Specialist Needed": "संबंधित विशेषज्ञ",
    "Emergency Symptom / Condition": "आपातकालीन लक्षण / स्थिति",
    "Book Priority Emergency Appointment Now": "अभी आपातकालीन अपॉइंटमेंट बुक करें",
    "Location & Nearest Hospitals": "लोकेशन व नजदीकी अस्पताल",
    "Share My GPS Location": "मेरी GPS लोकेशन शेयर करें",
    "Find Nearest Hospitals": "नजदीकी अस्पताल खोजें",
    "Voice-Guided First Aid Protocols": "वॉइस-गाइडेड प्राथमिक उपचार",
    "Emergency Helpline Directory": "आपातकालीन हेल्पलाइन नंबर",
    "Chest Pain / Suspected Heart Attack": "सीने में दर्द / संभावित हार्ट अटैक",
    "Heavy Bleeding": "अत्यधिक रक्तस्राव",
    "Burns": "जलना",
    "Choking (Conscious Adult)": "गला घुटना (सचेत वयस्क)",
    "Stroke Signs (F.A.S.T.)": "स्ट्रोक के लक्षण (F.A.S.T.)"
  };

  const DICT = { ta: TA, hi: HI };

  function getLang() {
    try {
      const saved = localStorage.getItem(LANG_KEY);
      return saved === "ta" || saved === "hi" ? saved : "en";
    } catch (_e) {
      return "en";
    }
  }

  function saveLang(lang) {
    try {
      localStorage.setItem(LANG_KEY, lang);
    } catch (_e) {}
  }

  function translateText(enText, lang) {
    if (lang === "en" || !DICT[lang]) return enText;
    return DICT[lang][enText] || enText;
  }

  function applyPage(code) {
    const lang = code === "ta" || code === "hi" ? code : "en";
    saveLang(lang);
    document.documentElement.lang = lang;

    // Sync language buttons across header/home
    document.querySelectorAll(".lang, .lang-pill").forEach((btn) => {
      if (btn.dataset.lang) btn.classList.toggle("active", btn.dataset.lang === lang);
    });

    // Walk text nodes in body (preserving original English on parent element via dataset or WeakMap)
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const nodes = [];
    let n;
    while ((n = walker.nextNode())) {
      const parent = n.parentElement;
      if (!parent) continue;
      const tag = parent.tagName;
      if (tag === "SCRIPT" || tag === "STYLE" || tag === "CODE" || tag === "TEXTAREA") continue;
      if (!n.nodeValue || !n.nodeValue.trim()) continue;
      nodes.push(n);
    }

    nodes.forEach((node) => {
      if (!node._medoraEn) {
        node._medoraEn = node.nodeValue.trim();
      }
      const en = node._medoraEn;
      const translated = translateText(en, lang);
      if (translated !== en || lang === "en") {
        const leading = node.nodeValue.match(/^\s*/)[0];
        const trailing = node.nodeValue.match(/\s*$/)[0];
        node.nodeValue = `${leading}${translated}${trailing}`;
      }
    });

    // Translate placeholders on inputs/textareas
    document.querySelectorAll("input[placeholder], textarea[placeholder]").forEach((el) => {
      if (!el.dataset.medoraEnPlaceholder) {
        el.dataset.medoraEnPlaceholder = el.getAttribute("placeholder") || "";
      }
      const enPh = el.dataset.medoraEnPlaceholder;
      el.setAttribute("placeholder", translateText(enPh, lang));
    });

    if (global.MEDORA_GA && typeof global.MEDORA_GA.applySharedHeader === "function") {
      global.MEDORA_GA.applySharedHeader(lang);
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    const initial = getLang();
    applyPage(initial);

    document.querySelectorAll(".lang, .lang-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (btn.dataset.lang) applyPage(btn.dataset.lang);
      });
    });

    // Re-apply translations when dynamic lists (appointments, records, doctors) update
    let debounceTimer = null;
    const obs = new MutationObserver(() => {
      if (getLang() === "en") return;
      if (debounceTimer) clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => applyPage(getLang()), 60);
    });
    obs.observe(document.body, { childList: true, subtree: true });
  });

  global.MEDORA_I18N = { getLang, saveLang, applyPage };
})(window);

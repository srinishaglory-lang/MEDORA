# MEDORA Secure Patient Portal (React + Express + SQLite)

## Folder Structure
```text
patient-portal/
├── package.json
├── server.js            # Express API, bcrypt auth, 5-attempt lockout, HTTPS headers
├── db.js                # SQLite schema, parameterized helpers, PT-1002 & PT-1003 seed
├── middleware/
│   └── auth.js          # 15-minute inactivity sliding session middleware
├── public/
│   ├── index.html       # React 18 entry page
│   ├── app.js           # Mobile-friendly React UI (Login, BMI, SVG Chart, Medicine Log)
│   └── styles.css       # Responsive mobile-first styles
└── README.md
```

## Steps to Run
1. `cd patient-portal`
2. `npm install`
3. `npm start`
4. Open `http://127.0.0.1:4000`

## Demo Credentials
- **Patient**: `PT-1002` / Password: `Portal@1002`
- **Isolation Check**: `PT-1003` / Password: `Portal@1003`

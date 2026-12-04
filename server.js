require('dotenv').config();

const crypto = require('crypto');
const path = require('path');
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcrypt');

const { initDb, dbGet, dbAll, dbRun } = require('./db');
const { requireAuth, requireRole } = require('./middleware/auth');

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const SESSION_TTL_MS = 24 * 60 * 60 * 1000;
const SALT_ROUNDS = 10;

app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'no-referrer');
  next();
});
app.use(cors());
app.use(express.json({ limit: '100kb' }));
app.use(express.static(__dirname));

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim());
}

function isValidDateStr(d) {
  return /^\d{4}-\d{2}-\d{2}$/.test(String(d || '').trim());
}

function getWeekdayShort(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][dt.getDay()];
}

function parseSlotDateTime(dateStr, slotLabel) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const match = String(slotLabel || '').trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!match) return null;
  let hh = Number(match[1]);
  const mm = Number(match[2]);
  const mer = match[3].toUpperCase();
  if (mer === 'PM' && hh !== 12) hh += 12;
  if (mer === 'AM' && hh === 12) hh = 0;
  return new Date(y, m - 1, d, hh, mm, 0, 0);
}

async function computeAvailableSlotsForDate(doctor, dateStr) {
  if (!isValidDateStr(dateStr)) return { available: [], reason: 'Invalid date format (YYYY-MM-DD).' };

  const todayStr = new Date().toISOString().slice(0, 10);
  if (dateStr < todayStr) return { available: [], reason: 'Cannot book slots in the past.' };

  const days = JSON.parse(doctor.available_days || '[]');
  const slots = JSON.parse(doctor.available_slots || '[]');
  const weekday = getWeekdayShort(dateStr);

  if (!days.includes(weekday)) {
    return { available: [], reason: `${doctor.name} is not available on ${weekday}.` };
  }

  const bookedRows = await dbAll(
    `SELECT time_slot FROM appointments
     WHERE doctor_id = ? AND date = ? AND status IN ('pending', 'confirmed')`,
    [doctor.id, dateStr]
  );
  const bookedSet = new Set(bookedRows.map((r) => r.time_slot));

  const now = new Date();
  const available = slots.filter((slot) => {
    if (bookedSet.has(slot)) return false;
    const slotDt = parseSlotDateTime(dateStr, slot);
    if (!slotDt) return false;
    return slotDt.getTime() > now.getTime();
  });

  return { available, reason: available.length ? '' : 'All slots on this date are booked or passed.' };
}

async function findNextAvailableSlot(doctor, startDateStr) {
  const base = isValidDateStr(startDateStr) ? new Date(`${startDateStr}T00:00:00`) : new Date();
  for (let offset = 0; offset < 14; offset += 1) {
    const dt = new Date(base.getTime() + offset * 24 * 60 * 60 * 1000);
    const dStr = dt.toISOString().slice(0, 10);
    const { available } = await computeAvailableSlotsForDate(doctor, dStr);
    if (available.length > 0) {
      return { date: dStr, timeSlot: available[0] };
    }
  }
  return null;
}

async function createSession(user) {
  const token = crypto.randomBytes(32).toString('hex');
  const now = Date.now();
  await dbRun(
    'INSERT INTO sessions (token, user_id, role, created_at, expires_at) VALUES (?, ?, ?, ?, ?)',
    [token, user.id, user.role, now, now + SESSION_TTL_MS]
  );
  return token;
}

app.get('/', (_req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'medora-smart-appointments', db: 'sqlite3' });
});

/* ===== AUTHENTICATION (Patient, Doctor, Admin) ===== */

// Public registration creates PATIENT accounts only
app.post('/api/auth/register', async (req, res) => {
  try {
    const name = String(req.body?.name || req.body?.fullName || '').trim();
    const email = String(req.body?.email || '').trim().toLowerCase();
    const phone = String(req.body?.phone || '').trim();
    const age = req.body?.age ? Number(req.body.age) : null;
    const gender = String(req.body?.gender || 'Prefer not to say').trim();
    const bloodGroup = String(req.body?.bloodGroup || 'Unknown').trim();
    const password = String(req.body?.password || '');

    if (!name || name.length < 2) return res.status(400).json({ error: 'Full name is required (min 2 chars).' });
    if (!isValidEmail(email)) return res.status(400).json({ error: 'Valid email address is required.' });
    if (!phone) return res.status(400).json({ error: 'Phone number is required.' });
    if (!password || password.length < 6) return res.status(400).json({ error: 'Password must be at least 6 characters.' });

    const exists = await dbGet('SELECT id FROM users WHERE email = ?', [email]);
    if (exists) return res.status(409).json({ error: 'An account with this email already exists.' });

    const lastPat = await dbGet("SELECT code FROM users WHERE role = 'patient' ORDER BY id DESC LIMIT 1");
    let nextNum = 1001;
    if (lastPat && /^PT-(\d+)$/.test(lastPat.code)) {
      nextNum = Number(lastPat.code.split('-')[1]) + 1;
    }
    const code = `PT-${nextNum}`;
    const hash = await bcrypt.hash(password, SALT_ROUNDS);
    const nowIso = new Date().toISOString();

    const result = await dbRun(
      `INSERT INTO users (role, code, name, email, phone, age, gender, blood_group, password_hash, created_at)
       VALUES ('patient', ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [code, name, email, phone, Number.isFinite(age) ? age : null, gender, bloodGroup, hash, nowIso]
    );

    const user = { id: result.lastID, role: 'patient', code, name, email, phone, age, gender, bloodGroup };
    const token = await createSession(user);
    return res.status(201).json({ token, user });
  } catch (err) {
    return res.status(500).json({ error: 'Registration failed.' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const identifier = String(req.body?.identifier || req.body?.email || '').trim();
    const password = String(req.body?.password || '');
    const expectedRole = req.body?.role ? String(req.body.role).trim().toLowerCase() : null;

    if (!identifier || !password) {
      return res.status(400).json({ error: 'Email/ID and password are required.' });
    }

    const user = await dbGet(
      'SELECT * FROM users WHERE LOWER(email) = LOWER(?) OR UPPER(code) = UPPER(?)',
      [identifier, identifier]
    );
    if (!user) return res.status(401).json({ error: 'Invalid credentials.' });
    if (expectedRole && user.role !== expectedRole) {
      return res.status(403).json({ error: `This account is registered as ${user.role}, not ${expectedRole}.` });
    }

    const ok = await bcrypt.compare(password, user.password_hash);
    if (!ok) return res.status(401).json({ error: 'Invalid credentials.' });

    const token = await createSession(user);
    let doctorProfile = null;
    if (user.role === 'doctor') {
      doctorProfile = await dbGet('SELECT * FROM doctors WHERE user_id = ?', [user.id]);
      if (!doctorProfile || !doctorProfile.active) {
        return res.status(403).json({ error: 'Doctor profile is inactive.' });
      }
    }

    return res.json({
      token,
      user: {
        id: user.id,
        role: user.role,
        code: user.code,
        name: user.name,
        email: user.email,
        phone: user.phone,
        age: user.age,
        gender: user.gender,
        bloodGroup: user.blood_group,
      },
      doctor: doctorProfile
        ? {
            id: doctorProfile.id,
            doctorCode: doctorProfile.doctor_code,
            name: doctorProfile.name,
            specialty: doctorProfile.specialty,
            availableDays: JSON.parse(doctorProfile.available_days),
            availableSlots: JSON.parse(doctorProfile.available_slots),
          }
        : null,
    });
  } catch (err) {
    return res.status(500).json({ error: 'Login failed.' });
  }
});

app.post('/api/auth/logout', requireAuth, async (req, res) => {
  await dbRun('DELETE FROM sessions WHERE token = ?', [req.user.token]);
  return res.json({ loggedOut: true });
});

app.get('/api/auth/me', requireAuth, async (req, res) => {
  const user = await dbGet(
    'SELECT id, role, code, name, email, phone, age, gender, blood_group FROM users WHERE id = ?',
    [req.user.id]
  );
  let doctor = null;
  if (user && user.role === 'doctor') {
    const doc = await dbGet('SELECT * FROM doctors WHERE user_id = ?', [user.id]);
    if (doc) {
      doctor = {
        id: doc.id,
        doctorCode: doc.doctor_code,
        name: doc.name,
        specialty: doc.specialty,
        availableDays: JSON.parse(doc.available_days),
        availableSlots: JSON.parse(doc.available_slots),
      };
    }
  }
  return res.json({ user, doctor });
});

/* ===== PUBLIC DOCTORS & SMART SLOTS ===== */

app.get('/api/doctors', async (req, res) => {
  const specialty = String(req.query?.specialty || '').trim();
  const rows = specialty && specialty.toLowerCase() !== 'all'
    ? await dbAll('SELECT * FROM doctors WHERE active = 1 AND LOWER(specialty) = LOWER(?) ORDER BY name ASC', [specialty])
    : await dbAll('SELECT * FROM doctors WHERE active = 1 ORDER BY name ASC');

  return res.json({
    doctors: rows.map((d) => ({
      id: d.id,
      doctorCode: d.doctor_code,
      name: d.name,
      email: d.email,
      specialty: d.specialty,
      availableDays: JSON.parse(d.available_days),
      availableSlots: JSON.parse(d.available_slots),
    })),
  });
});

app.get('/api/doctors/:id/slots', async (req, res) => {
  const doctorId = Number(req.params.id);
  const dateStr = String(req.query?.date || new Date().toISOString().slice(0, 10)).trim();
  const doctor = await dbGet('SELECT * FROM doctors WHERE id = ? AND active = 1', [doctorId]);
  if (!doctor) return res.status(404).json({ error: 'Doctor not found.' });

  const { available, reason } = await computeAvailableSlotsForDate(doctor, dateStr);
  const nextAvailable = available.length ? { date: dateStr, timeSlot: available[0] } : await findNextAvailableSlot(doctor, dateStr);
  return res.json({ date: dateStr, availableSlots: available, reason, nextAvailable });
});

/* ===== PATIENT APPOINTMENTS ===== */

app.get('/api/appointments', requireAuth, requireRole('patient'), async (req, res) => {
  const rows = await dbAll(
    `SELECT a.*, d.name AS doctor_name, d.specialty, d.doctor_code
     FROM appointments a
     JOIN doctors d ON d.id = a.doctor_id
     WHERE a.patient_id = ?
     ORDER BY a.date DESC, a.token_number ASC`,
    [req.user.id]
  );
  return res.json({ appointments: rows });
});

app.post('/api/appointments', requireAuth, requireRole('patient'), async (req, res) => {
  try {
    const doctorId = Number(req.body?.doctorId);
    const dateStr = String(req.body?.date || '').trim();
    const timeSlot = String(req.body?.timeSlot || '').trim();
    const reason = String(req.body?.reason || '').trim();

    if (!doctorId || !isValidDateStr(dateStr) || !timeSlot || !reason) {
      return res.status(400).json({ error: 'Doctor, valid date, time slot, and reason are required.' });
    }

    const doctor = await dbGet('SELECT * FROM doctors WHERE id = ? AND active = 1', [doctorId]);
    if (!doctor) return res.status(404).json({ error: 'Selected doctor not found.' });

    const { available, reason: slotErr } = await computeAvailableSlotsForDate(doctor, dateStr);
    if (!available.includes(timeSlot)) {
      const nextAvailable = await findNextAvailableSlot(doctor, dateStr);
      return res.status(409).json({
        error: slotErr || 'Selected time slot is no longer available.',
        nextAvailable,
      });
    }

    const maxTok = await dbGet(
      'SELECT COALESCE(MAX(token_number), 0) AS max_tok FROM appointments WHERE doctor_id = ? AND date = ?',
      [doctorId, dateStr]
    );
    const tokenNumber = (maxTok?.max_tok || 0) + 1;
    const nowIso = new Date().toISOString();

    const result = await dbRun(
      `INSERT INTO appointments (patient_id, doctor_id, date, time_slot, reason, status, token_number, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, 'pending', ?, ?, ?)`,
      [req.user.id, doctorId, dateStr, timeSlot, reason, tokenNumber, nowIso, nowIso]
    );

    const created = await dbGet(
      `SELECT a.*, d.name AS doctor_name, d.specialty
       FROM appointments a JOIN doctors d ON d.id = a.doctor_id WHERE a.id = ?`,
      [result.lastID]
    );
    return res.status(201).json({ appointment: created });
  } catch (err) {
    if (err && err.code === 'SQLITE_CONSTRAINT') {
      return res.status(409).json({ error: 'Double booking prevented: that slot was just taken.' });
    }
    return res.status(500).json({ error: 'Failed to book appointment.' });
  }
});

// Emergency Priority Appointment (prioritized BEFORE all regular bookings for the related available doctor)
app.post('/api/emergency/appointment', async (req, res) => {
  try {
    const patientName = String(req.body?.patientName || '').trim();
    const phone = String(req.body?.phone || '').trim();
    const specialty = String(req.body?.specialty || 'Emergency Medicine').trim();
    const symptom = String(req.body?.symptom || '').trim();

    if (!patientName || !phone || !symptom) {
      return res.status(400).json({ error: 'Patient name, phone number, and emergency symptom are required.' });
    }

    const todayStr = new Date().toISOString().slice(0, 10);
    const weekday = getWeekdayShort(todayStr);

    // Find an active doctor matching requested specialty (preferring one available today), or Emergency/General Medicine fallback
    const candidates = await dbAll('SELECT * FROM doctors WHERE active = 1 ORDER BY id ASC');
    const bySpec = candidates.filter((d) => d.specialty.toLowerCase() === specialty.toLowerCase());
    let chosenDoctor =
      bySpec.find((d) => JSON.parse(d.available_days || '[]').includes(weekday)) ||
      bySpec[0] ||
      candidates.find((d) => d.specialty.toLowerCase() === 'emergency medicine') ||
      candidates.find((d) => d.specialty.toLowerCase() === 'general medicine') ||
      candidates[0];

    if (!chosenDoctor) {
      return res.status(404).json({ error: 'No active doctors available right now. Please call 108 immediately.' });
    }

    // Resolve patient_id (logged-in patient if Bearer token present, else shared walk-in emergency patient record)
    let patientId = null;
    const authHeader = req.headers.authorization || '';
    const tok = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    if (tok) {
      const sess = await dbGet('SELECT user_id FROM sessions WHERE token = ? AND expires_at > ?', [tok, Date.now()]);
      if (sess) patientId = sess.user_id;
    }
    if (!patientId) {
      let emgUser = await dbGet("SELECT id FROM users WHERE code = 'PT-EMG'");
      if (!emgUser) {
        const hash = await bcrypt.hash(crypto.randomBytes(16).toString('hex'), SALT_ROUNDS);
        const ins = await dbRun(
          `INSERT INTO users (role, code, name, email, phone, password_hash, created_at)
           VALUES ('patient', 'PT-EMG', 'Emergency Walk-In', 'emergency-walkin@medora.ai', '', ?, ?)`,
          [hash, new Date().toISOString()]
        );
        patientId = ins.lastID;
      } else {
        patientId = emgUser.id;
      }
    }

    const emgCountRow = await dbGet(
      'SELECT COUNT(*) AS cnt FROM appointments WHERE doctor_id = ? AND date = ? AND is_emergency = 1',
      [chosenDoctor.id, todayStr]
    );
    const emgSeq = (emgCountRow?.cnt || 0) + 1;
    const timeSlot = `EMERGENCY #${emgSeq} (PRIORITY)`;
    const nowIso = new Date().toISOString();

    const result = await dbRun(
      `INSERT INTO appointments
       (patient_id, guest_name, guest_phone, doctor_id, date, time_slot, reason, status, is_emergency, token_number, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'confirmed', 1, 0, ?, ?)`,
      [patientId, patientName, phone, chosenDoctor.id, todayStr, timeSlot, `[EMERGENCY] ${symptom}`, nowIso, nowIso]
    );

    return res.status(201).json({
      appointment: {
        id: result.lastID,
        priorityToken: `EMG-${emgSeq}`,
        doctorName: chosenDoctor.name,
        doctorCode: chosenDoctor.doctor_code,
        specialty: chosenDoctor.specialty,
        date: todayStr,
        timeSlot,
        status: 'confirmed',
        isEmergency: true,
      },
    });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to create emergency priority appointment.' });
  }
});

app.patch('/api/appointments/:id/reschedule', requireAuth, requireRole('patient'), async (req, res) => {
  try {
    const apptId = Number(req.params.id);
    const dateStr = String(req.body?.date || '').trim();
    const timeSlot = String(req.body?.timeSlot || '').trim();
    if (!isValidDateStr(dateStr) || !timeSlot) {
      return res.status(400).json({ error: 'Valid new date and time slot are required.' });
    }

    const existing = await dbGet(
      'SELECT * FROM appointments WHERE id = ? AND patient_id = ?',
      [apptId, req.user.id]
    );
    if (!existing) return res.status(404).json({ error: 'Appointment not found.' });
    if (['completed', 'cancelled'].includes(existing.status)) {
      return res.status(400).json({ error: `Cannot reschedule a ${existing.status} appointment.` });
    }

    const doctor = await dbGet('SELECT * FROM doctors WHERE id = ? AND active = 1', [existing.doctor_id]);
    const { available, reason: slotErr } = await computeAvailableSlotsForDate(doctor, dateStr);
    if (!available.includes(timeSlot)) {
      return res.status(409).json({ error: slotErr || 'Selected slot is unavailable.' });
    }

    let tokenNumber = existing.token_number;
    if (dateStr !== existing.date) {
      const maxTok = await dbGet(
        'SELECT COALESCE(MAX(token_number), 0) AS max_tok FROM appointments WHERE doctor_id = ? AND date = ?',
        [existing.doctor_id, dateStr]
      );
      tokenNumber = (maxTok?.max_tok || 0) + 1;
    }

    await dbRun(
      `UPDATE appointments
       SET date = ?, time_slot = ?, status = 'pending', token_number = ?, updated_at = ?
       WHERE id = ? AND patient_id = ?`,
      [dateStr, timeSlot, tokenNumber, new Date().toISOString(), apptId, req.user.id]
    );

    const updated = await dbGet('SELECT * FROM appointments WHERE id = ?', [apptId]);
    return res.json({ appointment: updated });
  } catch (err) {
    if (err && err.code === 'SQLITE_CONSTRAINT') {
      return res.status(409).json({ error: 'Double booking prevented: that slot is already taken.' });
    }
    return res.status(500).json({ error: 'Failed to reschedule appointment.' });
  }
});

app.patch('/api/appointments/:id/cancel', requireAuth, requireRole('patient'), async (req, res) => {
  const apptId = Number(req.params.id);
  const existing = await dbGet('SELECT * FROM appointments WHERE id = ? AND patient_id = ?', [apptId, req.user.id]);
  if (!existing) return res.status(404).json({ error: 'Appointment not found.' });
  if (existing.status === 'completed') {
    return res.status(400).json({ error: 'Completed appointments cannot be cancelled.' });
  }
  await dbRun(
    "UPDATE appointments SET status = 'cancelled', updated_at = ? WHERE id = ? AND patient_id = ?",
    [new Date().toISOString(), apptId, req.user.id]
  );
  return res.json({ id: apptId, status: 'cancelled' });
});

/* ===== DOCTOR ENDPOINTS ===== */

app.get('/api/doctor/appointments', requireAuth, requireRole('doctor'), async (req, res) => {
  const doctor = await dbGet('SELECT id FROM doctors WHERE user_id = ?', [req.user.id]);
  if (!doctor) return res.status(404).json({ error: 'Doctor profile not found.' });

  const rows = await dbAll(
    `SELECT a.*,
            COALESCE(NULLIF(a.guest_name, ''), u.name) AS patient_name,
            u.code AS patient_code,
            COALESCE(NULLIF(a.guest_phone, ''), u.phone) AS patient_phone
     FROM appointments a
     JOIN users u ON u.id = a.patient_id
     WHERE a.doctor_id = ?
     ORDER BY a.is_emergency DESC, a.date ASC, a.token_number ASC, a.id ASC`,
    [doctor.id]
  );
  return res.json({ appointments: rows });
});

app.put('/api/doctor/availability', requireAuth, requireRole('doctor'), async (req, res) => {
  const days = Array.isArray(req.body?.availableDays) ? req.body.availableDays : [];
  const slots = Array.isArray(req.body?.availableSlots) ? req.body.availableSlots : [];
  if (!days.length || !slots.length) {
    return res.status(400).json({ error: 'At least one available day and one time slot are required.' });
  }
  await dbRun(
    'UPDATE doctors SET available_days = ?, available_slots = ? WHERE user_id = ?',
    [JSON.stringify(days), JSON.stringify(slots), req.user.id]
  );
  return res.json({ availableDays: days, availableSlots: slots });
});

app.patch('/api/doctor/appointments/:id/status', requireAuth, requireRole('doctor'), async (req, res) => {
  const apptId = Number(req.params.id);
  const nextStatus = String(req.body?.status || '').trim().toLowerCase();
  if (!['confirmed', 'completed', 'cancelled'].includes(nextStatus)) {
    return res.status(400).json({ error: 'Invalid status. Use confirmed, completed, or cancelled.' });
  }

  const doctor = await dbGet('SELECT id FROM doctors WHERE user_id = ?', [req.user.id]);
  if (!doctor) return res.status(404).json({ error: 'Doctor profile not found.' });

  const existing = await dbGet('SELECT * FROM appointments WHERE id = ? AND doctor_id = ?', [apptId, doctor.id]);
  if (!existing) return res.status(404).json({ error: 'Appointment not found for this doctor.' });

  await dbRun(
    'UPDATE appointments SET status = ?, updated_at = ? WHERE id = ? AND doctor_id = ?',
    [nextStatus, new Date().toISOString(), apptId, doctor.id]
  );
  return res.json({ id: apptId, status: nextStatus });
});

/* ===== ADMIN ENDPOINTS ===== */

app.get('/api/admin/overview', requireAuth, requireRole('admin'), async (_req, res) => {
  const todayStr = new Date().toISOString().slice(0, 10);
  const totalAppts = await dbGet('SELECT COUNT(*) AS cnt FROM appointments');
  const todayAppts = await dbGet('SELECT COUNT(*) AS cnt FROM appointments WHERE date = ?', [todayStr]);
  const patients = await dbAll(
    "SELECT id, code, name, email, phone, age, gender, blood_group, created_at FROM users WHERE role = 'patient' ORDER BY id DESC"
  );
  const doctors = await dbAll('SELECT * FROM doctors ORDER BY id ASC');
  const appointments = await dbAll(
    `SELECT a.*,
            COALESCE(NULLIF(a.guest_name, ''), u.name) AS patient_name,
            u.code AS patient_code,
            d.name AS doctor_name,
            d.specialty
     FROM appointments a
     JOIN users u ON u.id = a.patient_id
     JOIN doctors d ON d.id = a.doctor_id
     ORDER BY a.is_emergency DESC, a.date DESC, a.token_number ASC`
  );

  return res.json({
    stats: {
      totalAppointments: totalAppts?.cnt || 0,
      todayAppointments: todayAppts?.cnt || 0,
      totalPatients: patients.length,
      totalDoctors: doctors.filter((d) => d.active).length,
    },
    patients,
    doctors: doctors.map((d) => ({
      id: d.id,
      doctorCode: d.doctor_code,
      name: d.name,
      email: d.email,
      specialty: d.specialty,
      availableDays: JSON.parse(d.available_days),
      availableSlots: JSON.parse(d.available_slots),
      active: Boolean(d.active),
    })),
    appointments,
  });
});

app.post('/api/admin/doctors', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    const name = String(req.body?.name || '').trim();
    const email = String(req.body?.email || '').trim().toLowerCase();
    const specialty = String(req.body?.specialty || '').trim();
    const password = String(req.body?.password || 'doctor123');
    if (!name || !isValidEmail(email) || !specialty || password.length < 6) {
      return res.status(400).json({ error: 'Name, valid email, specialty, and password (min 6 chars) are required.' });
    }

    const exists = await dbGet('SELECT id FROM users WHERE email = ?', [email]);
    if (exists) return res.status(409).json({ error: 'Email already in use.' });

    const lastDoc = await dbGet('SELECT doctor_code FROM doctors ORDER BY id DESC LIMIT 1');
    let nextNum = 101;
    if (lastDoc && /^DR-(\d+)$/.test(lastDoc.doctor_code)) {
      nextNum = Number(lastDoc.doctor_code.split('-')[1]) + 1;
    }
    const doctorCode = `DR-${nextNum}`;
    const hash = await bcrypt.hash(password, SALT_ROUNDS);
    const nowIso = new Date().toISOString();

    const u = await dbRun(
      `INSERT INTO users (role, code, name, email, phone, password_hash, created_at)
       VALUES ('doctor', ?, ?, ?, '', ?, ?)`,
      [doctorCode, name, email, hash, nowIso]
    );
    const d = await dbRun(
      `INSERT INTO doctors (user_id, doctor_code, name, email, specialty, active, created_at)
       VALUES (?, ?, ?, ?, ?, 1, ?)`,
      [u.lastID, doctorCode, name, email, specialty, nowIso]
    );

    return res.status(201).json({ id: d.lastID, doctorCode, name, email, specialty });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to add doctor.' });
  }
});

app.put('/api/admin/doctors/:id', requireAuth, requireRole('admin'), async (req, res) => {
  const docId = Number(req.params.id);
  const existing = await dbGet('SELECT * FROM doctors WHERE id = ?', [docId]);
  if (!existing) return res.status(404).json({ error: 'Doctor not found.' });

  const name = String(req.body?.name || existing.name).trim();
  const specialty = String(req.body?.specialty || existing.specialty).trim();
  const active = req.body?.active !== undefined ? (req.body.active ? 1 : 0) : existing.active;

  await dbRun('UPDATE doctors SET name = ?, specialty = ?, active = ? WHERE id = ?', [name, specialty, active, docId]);
  await dbRun('UPDATE users SET name = ? WHERE id = ?', [name, existing.user_id]);
  return res.json({ id: docId, name, specialty, active: Boolean(active) });
});

app.delete('/api/admin/doctors/:id', requireAuth, requireRole('admin'), async (req, res) => {
  const docId = Number(req.params.id);
  const existing = await dbGet('SELECT * FROM doctors WHERE id = ?', [docId]);
  if (!existing) return res.status(404).json({ error: 'Doctor not found.' });

  await dbRun('DELETE FROM doctors WHERE id = ?', [docId]);
  await dbRun('DELETE FROM users WHERE id = ?', [existing.user_id]);
  return res.json({ deleted: docId });
});

// Clean JSON 404 for unknown /api/* routes and global error handler
app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'API endpoint not found.' });
});

app.use((err, _req, res, _next) => {
  if (err && err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Invalid JSON request body.' });
  }
  console.error('Server error:', err);
  return res.status(500).json({ error: 'Internal server error.' });
});

if (require.main === module) {
  initDb()
    .then(() => {
      app.listen(PORT, '127.0.0.1', () => {
        console.log(`MEDORA Smart Appointment System running at http://127.0.0.1:${PORT}`);
      });
    })
    .catch((err) => {
      console.error('Database initialization failed:', err);
      process.exit(1);
    });
}

module.exports = { app, initDb };

const { dbGet, dbRun } = require("../db");

const INACTIVITY_LIMIT_MS = 15 * 60 * 1000; // 15 minutes

async function requireAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization || "";
    const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
    if (!token) {
      return res.status(401).json({ error: "Authentication required. Please log in." });
    }

    const session = await dbGet(
      "SELECT token, patient_id, last_activity FROM sessions WHERE token = ?",
      [token]
    );
    if (!session) {
      return res.status(401).json({ error: "Invalid or logged-out session. Please log in again." });
    }

    const now = Date.now();
    if (now - session.last_activity > INACTIVITY_LIMIT_MS) {
      await dbRun("DELETE FROM sessions WHERE token = ?", [token]);
      return res.status(401).json({
        error: "Session expired after 15 minutes of inactivity. Please log in again.",
        code: "SESSION_EXPIRED",
      });
    }

    await dbRun("UPDATE sessions SET last_activity = ? WHERE token = ?", [now, token]);
    req.auth = { token, patientId: session.patient_id, lastActivity: now };
    return next();
  } catch (err) {
    return res.status(500).json({ error: "Authentication verification failed." });
  }
}

module.exports = { requireAuth, INACTIVITY_LIMIT_MS };

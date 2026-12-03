/* ===== MEDORA Supabase Client & Auth/Database Service ===== */
(function (global) {
  "use strict";

  // Configure your Supabase Project URL and Publishable (Anon) Key below.
  // NEVER put a secret or service_role key in frontend code.
  const SUPABASE_URL = "https://dwvyybocsdvrnyszcxgq.supabase.co"
  const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_Rb9uzekg46qC7kJ-gYcoeQ_u0iU4-12";

  function isConfigured() {
    return (
      Boolean(global.supabase && typeof global.supabase.createClient === "function") &&
      SUPABASE_URL.startsWith("https://") &&
      !SUPABASE_URL.includes("YOUR-PROJECT") &&
      SUPABASE_PUBLISHABLE_KEY.length > 20 &&
      !SUPABASE_PUBLISHABLE_KEY.includes("YOUR-")
    );
  }

  const client =
    global.supabase && typeof global.supabase.createClient === "function"
      ? global.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY)
      : null;

  function assertReady() {
    if (!client) {
      throw new Error("Supabase SDK failed to load. Check your internet connection or script tag.");
    }
    if (!isConfigured()) {
      throw new Error(
        "Supabase is not configured yet. Please set SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY in supabase.js."
      );
    }
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || "").trim());
  }

  function generateCode(prefix) {
    const rand = Math.floor(1000 + Math.random() * 9000);
    const tail = String(Date.now()).slice(-2);
    return `${prefix}-${rand}${tail}`;
  }

  function mapPatientRow(row) {
    return {
      id: row.id,
      patientId: row.patient_id,
      fullName: row.full_name,
      email: row.email,
      phone: row.phone || "",
      age: row.age,
      gender: row.gender || "Prefer not to say",
      bloodGroup: row.blood_group || "Unknown"
    };
  }

  function mapDoctorRow(row) {
    return {
      id: row.id,
      loginId: row.login_id,
      name: row.name,
      email: row.email,
      phone: row.phone || "",
      specialty: row.specialty || "General Medicine",
      verified: Boolean(row.verified)
    };
  }

  /* ---------- Patient Auth ---------- */
  async function registerPatient({ fullName, email, phone, age, gender, bloodGroup, password }) {
    assertReady();
    const cleanEmail = String(email || "").trim().toLowerCase();
    const cleanName = String(fullName || "").trim();
    const cleanPhone = String(phone || "").trim();

    if (!cleanName || cleanName.length < 2) {
      throw new Error("Please enter your full name (at least 2 characters).");
    }
    if (!isValidEmail(cleanEmail)) {
      throw new Error("Please enter a valid email address.");
    }
    if (!cleanPhone) {
      throw new Error("Please enter your phone number.");
    }
    if (!password || password.length < 6) {
      throw new Error("Password must be at least 6 characters.");
    }

    const patientId = generateCode("PT");
    const parsedAge = age ? Number(age) : null;

    const { data, error } = await client.auth.signUp({
      email: cleanEmail,
      password,
      options: {
        data: {
          role: "patient",
          full_name: cleanName,
          phone: cleanPhone,
          patient_id: patientId
        }
      }
    });
    if (error) throw error;
    if (!data.user) {
      throw new Error("Registration failed. Please try again.");
    }
    if (!data.session) {
      return {
        needsEmailConfirmation: true,
        patientId,
        message: `Account created (${patientId}). Please check ${cleanEmail} to confirm your email, then sign in.`
      };
    }

    const userId = data.user.id;
    const { error: profErr } = await client.from("profiles").upsert({
      id: userId,
      role: "patient",
      full_name: cleanName,
      email: cleanEmail,
      phone: cleanPhone
    });
    if (profErr) throw profErr;

    const { data: patRow, error: patErr } = await client
      .from("patients")
      .upsert({
        id: userId,
        patient_id: patientId,
        full_name: cleanName,
        email: cleanEmail,
        phone: cleanPhone,
        age: Number.isFinite(parsedAge) ? parsedAge : null,
        gender: gender || "Prefer not to say",
        blood_group: bloodGroup || "Unknown"
      })
      .select()
      .single();
    if (patErr) throw patErr;

    await client.from("medical_records").insert({
      id: `rec-welcome-${Date.now()}`,
      patient_id: userId,
      title: "Patient Registration & Baseline Profile",
      summary: `Registered ${cleanName} (${patientId}) · Blood Group: ${bloodGroup || "Unknown"} · Phone: ${cleanPhone}`,
      status_label: "Verified",
      badge_cls: "info"
    });

    return {
      needsEmailConfirmation: false,
      session: data.session,
      patient: mapPatientRow(patRow)
    };
  }

  async function loginPatient(identifier, password) {
    assertReady();
    const rawId = String(identifier || "").trim();
    if (!rawId || !password) {
      throw new Error("Email / Patient ID and password are required.");
    }

    let emailToUse = rawId.toLowerCase();
    if (!isValidEmail(rawId)) {
      const { data: lookedUpEmail, error: rpcErr } = await client.rpc(
        "lookup_patient_email_by_id",
        { p_patient_id: rawId.toUpperCase() }
      );
      if (rpcErr) throw rpcErr;
      if (!lookedUpEmail) {
        throw new Error("No patient account found for that Patient ID.");
      }
      emailToUse = lookedUpEmail;
    }

    const { data, error } = await client.auth.signInWithPassword({
      email: emailToUse,
      password
    });
    if (error) throw error;

    let { data: patRow, error: patErr } = await client
      .from("patients")
      .select("*")
      .eq("id", data.user.id)
      .maybeSingle();
    if (patErr) throw patErr;

    // If email confirmation delayed profile creation during signUp, hydrate from user_metadata on first login
    if (!patRow && data.user.user_metadata?.role === "patient") {
      const meta = data.user.user_metadata;
      const pid = meta.patient_id || generateCode("PT");
      const fullName = meta.full_name || data.user.email;
      const phone = meta.phone || "";
      await client.from("profiles").upsert({
        id: data.user.id,
        role: "patient",
        full_name: fullName,
        email: data.user.email,
        phone
      });
      const { data: createdPat, error: createErr } = await client
        .from("patients")
        .upsert({
          id: data.user.id,
          patient_id: pid,
          full_name: fullName,
          email: data.user.email,
          phone
        })
        .select()
        .single();
      if (createErr) throw createErr;
      patRow = createdPat;
    }

    if (!patRow) {
      await client.auth.signOut();
      throw new Error("This account is not registered as a Patient.");
    }

    return { session: data.session, patient: mapPatientRow(patRow) };
  }

  async function getCurrentPatientSession() {
    if (!isConfigured()) return null;
    const { data } = await client.auth.getSession();
    if (!data?.session?.user) return null;
    const { data: patRow } = await client
      .from("patients")
      .select("*")
      .eq("id", data.session.user.id)
      .maybeSingle();
    return patRow ? mapPatientRow(patRow) : null;
  }

  /* ---------- Doctor Auth ---------- */
  async function registerDoctor({ name, email, phone, specialty, password }) {
    assertReady();
    const cleanName = String(name || "").trim();
    const cleanEmail = String(email || "").trim().toLowerCase();
    const cleanPhone = String(phone || "").trim();
    const cleanSpec = String(specialty || "General Medicine").trim() || "General Medicine";

    if (!cleanName || cleanName.length < 2) {
      throw new Error("Please enter your full name.");
    }
    if (!isValidEmail(cleanEmail)) {
      throw new Error("Please enter a valid email address.");
    }
    if (!cleanPhone) {
      throw new Error("Please enter your phone number.");
    }
    if (!password || password.length < 6) {
      throw new Error("Password must be at least 6 characters.");
    }

    const loginId = generateCode("DR");
    const { data, error } = await client.auth.signUp({
      email: cleanEmail,
      password,
      options: {
        data: {
          role: "doctor",
          full_name: cleanName,
          phone: cleanPhone,
          login_id: loginId
        }
      }
    });
    if (error) throw error;
    if (!data.user) {
      throw new Error("Doctor registration failed.");
    }
    if (!data.session) {
      return {
        needsEmailConfirmation: true,
        loginId,
        message: `Doctor account created (${loginId}). Please confirm ${cleanEmail} via email, then sign in.`
      };
    }

    const userId = data.user.id;
    const { error: profErr } = await client.from("profiles").upsert({
      id: userId,
      role: "doctor",
      full_name: cleanName,
      email: cleanEmail,
      phone: cleanPhone
    });
    if (profErr) throw profErr;

    const { data: docRow, error: docErr } = await client
      .from("doctors")
      .upsert({
        id: userId,
        login_id: loginId,
        name: cleanName,
        email: cleanEmail,
        phone: cleanPhone,
        specialty: cleanSpec,
        verified: true
      })
      .select()
      .single();
    if (docErr) throw docErr;

    return {
      needsEmailConfirmation: false,
      session: data.session,
      doctor: mapDoctorRow(docRow)
    };
  }

  async function loginDoctor(identifier, password) {
    assertReady();
    const rawId = String(identifier || "").trim();
    if (!rawId || !password) {
      throw new Error("Doctor Email / Login ID and password are required.");
    }

    let emailToUse = rawId.toLowerCase();
    if (!isValidEmail(rawId)) {
      const { data: lookedUpEmail, error: rpcErr } = await client.rpc(
        "lookup_doctor_email_by_id",
        { p_login_id: rawId.toUpperCase() }
      );
      if (rpcErr) throw rpcErr;
      if (!lookedUpEmail) {
        throw new Error("No doctor account found for that Doctor ID.");
      }
      emailToUse = lookedUpEmail;
    }

    const { data, error } = await client.auth.signInWithPassword({
      email: emailToUse,
      password
    });
    if (error) throw error;

    let { data: docRow, error: docErr } = await client
      .from("doctors")
      .select("*")
      .eq("id", data.user.id)
      .maybeSingle();
    if (docErr) throw docErr;

    if (!docRow && data.user.user_metadata?.role === "doctor") {
      const meta = data.user.user_metadata;
      const lid = meta.login_id || generateCode("DR");
      const docName = meta.full_name || data.user.email;
      const phone = meta.phone || "";
      await client.from("profiles").upsert({
        id: data.user.id,
        role: "doctor",
        full_name: docName,
        email: data.user.email,
        phone
      });
      const { data: createdDoc, error: createErr } = await client
        .from("doctors")
        .upsert({
          id: data.user.id,
          login_id: lid,
          name: docName,
          email: data.user.email,
          phone,
          specialty: "General Medicine",
          verified: true
        })
        .select()
        .single();
      if (createErr) throw createErr;
      docRow = createdDoc;
    }

    if (!docRow) {
      await client.auth.signOut();
      throw new Error("This account is not registered as a Doctor.");
    }
    if (!docRow.verified) {
      await client.auth.signOut();
      throw new Error("Your doctor account is pending clinic verification.");
    }

    return { session: data.session, doctor: mapDoctorRow(docRow) };
  }

  async function getCurrentDoctorSession() {
    if (!isConfigured()) return null;
    const { data } = await client.auth.getSession();
    if (!data?.session?.user) return null;
    const { data: docRow } = await client
      .from("doctors")
      .select("*")
      .eq("id", data.session.user.id)
      .maybeSingle();
    if (!docRow || !docRow.verified) return null;
    return mapDoctorRow(docRow);
  }

  async function logout() {
    if (!client) return;
    await client.auth.signOut();
  }

  global.MEDORA_SB = {
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY,
    client,
    isConfigured,
    isValidEmail,
    registerPatient,
    loginPatient,
    getCurrentPatientSession,
    registerDoctor,
    loginDoctor,
    getCurrentDoctorSession,
    logout
  };
})(window);

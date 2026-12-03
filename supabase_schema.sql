-- MEDORA AI - Supabase PostgreSQL Schema, Auth Triggers & Row-Level Security (RLS)
-- Run this entire script in your Supabase Dashboard -> SQL Editor.

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Profiles (linked 1:1 to auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    role TEXT NOT NULL CHECK (role IN ('patient', 'doctor')),
    full_name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    phone TEXT NOT NULL DEFAULT '',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. Patients
CREATE TABLE IF NOT EXISTS public.patients (
    id UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
    patient_id TEXT UNIQUE NOT NULL,
    full_name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    phone TEXT NOT NULL DEFAULT '',
    age INTEGER,
    gender TEXT NOT NULL DEFAULT 'Prefer not to say',
    blood_group TEXT NOT NULL DEFAULT 'Unknown',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. Doctors
CREATE TABLE IF NOT EXISTS public.doctors (
    id UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
    login_id TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    phone TEXT NOT NULL DEFAULT '',
    specialty TEXT NOT NULL DEFAULT 'General Medicine',
    verified BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 4. Appointments
CREATE TABLE IF NOT EXISTS public.appointments (
    id TEXT PRIMARY KEY,
    patient_id UUID NOT NULL REFERENCES public.patients(id) ON DELETE CASCADE,
    doctor_id UUID REFERENCES public.doctors(id) ON DELETE SET NULL,
    doctor TEXT NOT NULL,
    mode TEXT NOT NULL,
    date TEXT NOT NULL,
    time TEXT NOT NULL,
    reason TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'Scheduled',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 5. Medications
CREATE TABLE IF NOT EXISTS public.medications (
    id TEXT PRIMARY KEY,
    patient_id UUID NOT NULL REFERENCES public.patients(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    time TEXT NOT NULL,
    taken BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 6. Medical Records
CREATE TABLE IF NOT EXISTS public.medical_records (
    id TEXT PRIMARY KEY,
    patient_id UUID NOT NULL REFERENCES public.patients(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    summary TEXT NOT NULL,
    status_label TEXT NOT NULL,
    badge_cls TEXT NOT NULL DEFAULT 'low',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 7. Triage Queue
CREATE TABLE IF NOT EXISTS public.triage_queue (
    id TEXT PRIMARY KEY,
    patient_id UUID REFERENCES public.patients(id) ON DELETE SET NULL,
    name TEXT NOT NULL,
    priority TEXT NOT NULL,
    priority_label TEXT NOT NULL,
    complaint TEXT NOT NULL,
    vitals TEXT NOT NULL,
    triage_summary TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'Waiting',
    exam_findings TEXT NOT NULL DEFAULT '',
    soap_note TEXT NOT NULL DEFAULT '',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 8. Emergency SOS Logs
CREATE TABLE IF NOT EXISTS public.emergency_logs (
    id TEXT PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    latitude DOUBLE PRECISION,
    longitude DOUBLE PRECISION,
    maps_url TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Helper function: check if current user is a verified doctor
CREATE OR REPLACE FUNCTION public.is_verified_doctor()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.doctors
    WHERE id = auth.uid() AND verified = true
  );
$$;

-- Secure lookup for Patient ID login (returns only email for matching PT-XXXX)
CREATE OR REPLACE FUNCTION public.lookup_patient_email_by_id(p_patient_id TEXT)
RETURNS TEXT
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT email
  FROM public.patients
  WHERE UPPER(patient_id) = UPPER(TRIM(p_patient_id))
  LIMIT 1;
$$;

-- Secure lookup for Doctor Login ID (returns only email for matching DR-XXXX)
CREATE OR REPLACE FUNCTION public.lookup_doctor_email_by_id(p_login_id TEXT)
RETURNS TEXT
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT email
  FROM public.doctors
  WHERE UPPER(login_id) = UPPER(TRIM(p_login_id))
  LIMIT 1;
$$;

REVOKE ALL ON FUNCTION public.lookup_patient_email_by_id(TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.lookup_patient_email_by_id(TEXT) TO anon, authenticated;

REVOKE ALL ON FUNCTION public.lookup_doctor_email_by_id(TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.lookup_doctor_email_by_id(TEXT) TO anon, authenticated;

-- Enable Row-Level Security (RLS) on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.patients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.doctors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.medications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.medical_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.triage_queue ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.emergency_logs ENABLE ROW LEVEL SECURITY;

-- Profiles RLS
DROP POLICY IF EXISTS "profiles_select_own" ON public.profiles;
CREATE POLICY "profiles_select_own" ON public.profiles
  FOR SELECT USING (auth.uid() = id OR public.is_verified_doctor());

DROP POLICY IF EXISTS "profiles_insert_own" ON public.profiles;
CREATE POLICY "profiles_insert_own" ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "profiles_update_own" ON public.profiles;
CREATE POLICY "profiles_update_own" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

-- Patients RLS (patients can only read/write their own record; verified doctors can view)
DROP POLICY IF EXISTS "patients_select_own_or_doctor" ON public.patients;
CREATE POLICY "patients_select_own_or_doctor" ON public.patients
  FOR SELECT USING (auth.uid() = id OR public.is_verified_doctor());

DROP POLICY IF EXISTS "patients_insert_own" ON public.patients;
CREATE POLICY "patients_insert_own" ON public.patients
  FOR INSERT WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "patients_update_own" ON public.patients;
CREATE POLICY "patients_update_own" ON public.patients
  FOR UPDATE USING (auth.uid() = id);

-- Doctors RLS
DROP POLICY IF EXISTS "doctors_select_own_or_verified" ON public.doctors;
CREATE POLICY "doctors_select_own_or_verified" ON public.doctors
  FOR SELECT USING (auth.uid() = id OR verified = true);

DROP POLICY IF EXISTS "doctors_insert_own" ON public.doctors;
CREATE POLICY "doctors_insert_own" ON public.doctors
  FOR INSERT WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "doctors_update_own" ON public.doctors;
CREATE POLICY "doctors_update_own" ON public.doctors
  FOR UPDATE USING (auth.uid() = id);

-- Appointments RLS
DROP POLICY IF EXISTS "appointments_select_own_or_doctor" ON public.appointments;
CREATE POLICY "appointments_select_own_or_doctor" ON public.appointments
  FOR SELECT USING (auth.uid() = patient_id OR public.is_verified_doctor());

DROP POLICY IF EXISTS "appointments_insert_own" ON public.appointments;
CREATE POLICY "appointments_insert_own" ON public.appointments
  FOR INSERT WITH CHECK (auth.uid() = patient_id);

DROP POLICY IF EXISTS "appointments_update_doctor_or_own" ON public.appointments;
CREATE POLICY "appointments_update_doctor_or_own" ON public.appointments
  FOR UPDATE USING (auth.uid() = patient_id OR public.is_verified_doctor());

DROP POLICY IF EXISTS "appointments_delete_own" ON public.appointments;
CREATE POLICY "appointments_delete_own" ON public.appointments
  FOR DELETE USING (auth.uid() = patient_id);

-- Medications RLS
DROP POLICY IF EXISTS "medications_own_all" ON public.medications;
CREATE POLICY "medications_own_all" ON public.medications
  FOR ALL USING (auth.uid() = patient_id)
  WITH CHECK (auth.uid() = patient_id);

-- Medical Records RLS
DROP POLICY IF EXISTS "medical_records_select_own_or_doctor" ON public.medical_records;
CREATE POLICY "medical_records_select_own_or_doctor" ON public.medical_records
  FOR SELECT USING (auth.uid() = patient_id OR public.is_verified_doctor());

DROP POLICY IF EXISTS "medical_records_insert_own_or_doctor" ON public.medical_records;
CREATE POLICY "medical_records_insert_own_or_doctor" ON public.medical_records
  FOR INSERT WITH CHECK (auth.uid() = patient_id OR public.is_verified_doctor());

-- Triage Queue RLS
DROP POLICY IF EXISTS "triage_insert_patient" ON public.triage_queue;
CREATE POLICY "triage_insert_patient" ON public.triage_queue
  FOR INSERT WITH CHECK (auth.uid() = patient_id OR public.is_verified_doctor());

DROP POLICY IF EXISTS "triage_select_own_or_doctor" ON public.triage_queue;
CREATE POLICY "triage_select_own_or_doctor" ON public.triage_queue
  FOR SELECT USING (auth.uid() = patient_id OR public.is_verified_doctor());

DROP POLICY IF EXISTS "triage_update_doctor" ON public.triage_queue;
CREATE POLICY "triage_update_doctor" ON public.triage_queue
  FOR UPDATE USING (public.is_verified_doctor());

-- Emergency Logs RLS
DROP POLICY IF EXISTS "emergency_insert_any" ON public.emergency_logs;
CREATE POLICY "emergency_insert_any" ON public.emergency_logs
  FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "emergency_select_doctor" ON public.emergency_logs;
CREATE POLICY "emergency_select_doctor" ON public.emergency_logs
  FOR SELECT USING (public.is_verified_doctor());

-- Indexes
CREATE INDEX IF NOT EXISTS idx_patients_patient_id ON public.patients(patient_id);
CREATE INDEX IF NOT EXISTS idx_doctors_login_id ON public.doctors(login_id);
CREATE INDEX IF NOT EXISTS idx_appointments_patient_id ON public.appointments(patient_id);
CREATE INDEX IF NOT EXISTS idx_medications_patient_id ON public.medications(patient_id);
CREATE INDEX IF NOT EXISTS idx_medical_records_patient_id ON public.medical_records(patient_id);
CREATE INDEX IF NOT EXISTS idx_triage_queue_patient_id ON public.triage_queue(patient_id);

-- Force PostgREST to reload its schema cache immediately
NOTIFY pgrst, 'reload schema';

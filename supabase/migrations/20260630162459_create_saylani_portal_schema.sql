
/*
# Saylani Student Management Portal - Complete Schema

## Overview
This migration creates the full schema for the Saylani Student Management SaaS Portal.

## New Tables

### profiles
- Extended user profile for authenticated portal staff/admins
- Links to auth.users, stores name, role, avatar, campus details

### courses
- Course catalog with name, description, duration, category

### students
- Student records with personal info, enrollment status, course assignment

### trainers
- Trainer records with specialization, assigned courses

### attendance
- Per-student attendance records linked to course/trainer

### attendance_requests
- Student absence/late requests awaiting approval

### registrations
- New student registration submissions with status tracking

### notifications
- In-app notification feed for users

### activity_logs
- Activity feed for dashboard (recent actions across the system)

## Security
- RLS enabled on all tables
- Authenticated users can read/write their scoped data
- anon users get NO access (login required)
*/

-- PROFILES (extends auth.users)
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text,
  email text,
  role text DEFAULT 'staff',
  avatar_url text,
  cover_url text,
  country text DEFAULT 'Pakistan',
  city text,
  campus text,
  phone text,
  bio text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "profiles_select" ON profiles;
CREATE POLICY "profiles_select" ON profiles FOR SELECT TO authenticated USING (auth.uid() = id);

DROP POLICY IF EXISTS "profiles_insert" ON profiles;
CREATE POLICY "profiles_insert" ON profiles FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "profiles_update" ON profiles;
CREATE POLICY "profiles_update" ON profiles FOR UPDATE TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "profiles_delete" ON profiles;
CREATE POLICY "profiles_delete" ON profiles FOR DELETE TO authenticated USING (auth.uid() = id);

-- COURSES
CREATE TABLE IF NOT EXISTS courses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text,
  category text,
  duration_months integer DEFAULT 3,
  max_students integer DEFAULT 30,
  status text DEFAULT 'active',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE courses ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "courses_select" ON courses;
CREATE POLICY "courses_select" ON courses FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "courses_insert" ON courses;
CREATE POLICY "courses_insert" ON courses FOR INSERT TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "courses_update" ON courses;
CREATE POLICY "courses_update" ON courses FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "courses_delete" ON courses;
CREATE POLICY "courses_delete" ON courses FOR DELETE TO authenticated USING (true);

-- TRAINERS
CREATE TABLE IF NOT EXISTS trainers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text UNIQUE,
  phone text,
  cnic text,
  specialization text,
  city text,
  campus text,
  status text DEFAULT 'active',
  avatar_url text,
  joined_at date DEFAULT CURRENT_DATE,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE trainers ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "trainers_select" ON trainers;
CREATE POLICY "trainers_select" ON trainers FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "trainers_insert" ON trainers;
CREATE POLICY "trainers_insert" ON trainers FOR INSERT TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "trainers_update" ON trainers;
CREATE POLICY "trainers_update" ON trainers FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "trainers_delete" ON trainers;
CREATE POLICY "trainers_delete" ON trainers FOR DELETE TO authenticated USING (true);

-- STUDENTS
CREATE TABLE IF NOT EXISTS students (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  roll_number text UNIQUE NOT NULL,
  name text NOT NULL,
  father_name text,
  email text,
  phone text,
  cnic text,
  gender text,
  dob date,
  address text,
  city text,
  country text DEFAULT 'Pakistan',
  campus text,
  course_id uuid REFERENCES courses(id),
  trainer_id uuid REFERENCES trainers(id),
  batch text,
  status text DEFAULT 'enrolled',
  avatar_url text,
  enrollment_date date DEFAULT CURRENT_DATE,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS students_roll_number_idx ON students(roll_number);
CREATE INDEX IF NOT EXISTS students_course_id_idx ON students(course_id);
CREATE INDEX IF NOT EXISTS students_status_idx ON students(status);

ALTER TABLE students ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "students_select" ON students;
CREATE POLICY "students_select" ON students FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "students_insert" ON students;
CREATE POLICY "students_insert" ON students FOR INSERT TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "students_update" ON students;
CREATE POLICY "students_update" ON students FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "students_delete" ON students;
CREATE POLICY "students_delete" ON students FOR DELETE TO authenticated USING (true);

-- ATTENDANCE
CREATE TABLE IF NOT EXISTS attendance (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid REFERENCES students(id) ON DELETE CASCADE,
  roll_number text,
  course_id uuid REFERENCES courses(id),
  trainer_id uuid REFERENCES trainers(id),
  date date NOT NULL DEFAULT CURRENT_DATE,
  status text DEFAULT 'present',
  marked_by uuid REFERENCES auth.users(id),
  notes text,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS attendance_student_id_idx ON attendance(student_id);
CREATE INDEX IF NOT EXISTS attendance_date_idx ON attendance(date);
CREATE INDEX IF NOT EXISTS attendance_roll_number_idx ON attendance(roll_number);

ALTER TABLE attendance ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "attendance_select" ON attendance;
CREATE POLICY "attendance_select" ON attendance FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "attendance_insert" ON attendance;
CREATE POLICY "attendance_insert" ON attendance FOR INSERT TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "attendance_update" ON attendance;
CREATE POLICY "attendance_update" ON attendance FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "attendance_delete" ON attendance;
CREATE POLICY "attendance_delete" ON attendance FOR DELETE TO authenticated USING (true);

-- ATTENDANCE REQUESTS
CREATE TABLE IF NOT EXISTS attendance_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid REFERENCES students(id) ON DELETE CASCADE,
  roll_number text,
  student_name text,
  course_id uuid REFERENCES courses(id),
  date date NOT NULL,
  reason text,
  status text DEFAULT 'pending',
  reviewed_by uuid REFERENCES auth.users(id),
  reviewed_at timestamptz,
  notes text,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS attendance_requests_status_idx ON attendance_requests(status);

ALTER TABLE attendance_requests ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "attendance_requests_select" ON attendance_requests;
CREATE POLICY "attendance_requests_select" ON attendance_requests FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "attendance_requests_insert" ON attendance_requests;
CREATE POLICY "attendance_requests_insert" ON attendance_requests FOR INSERT TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "attendance_requests_update" ON attendance_requests;
CREATE POLICY "attendance_requests_update" ON attendance_requests FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "attendance_requests_delete" ON attendance_requests;
CREATE POLICY "attendance_requests_delete" ON attendance_requests FOR DELETE TO authenticated USING (true);

-- REGISTRATIONS
CREATE TABLE IF NOT EXISTS registrations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  applicant_name text NOT NULL,
  father_name text,
  email text,
  phone text NOT NULL,
  cnic text,
  gender text,
  dob date,
  address text,
  city text,
  country text DEFAULT 'Pakistan',
  campus text,
  course_id uuid REFERENCES courses(id),
  status text DEFAULT 'pending',
  payment_status text DEFAULT 'not_generated',
  notes text,
  submitted_at timestamptz DEFAULT now(),
  reviewed_by uuid REFERENCES auth.users(id),
  reviewed_at timestamptz,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS registrations_status_idx ON registrations(status);
CREATE INDEX IF NOT EXISTS registrations_phone_idx ON registrations(phone);

ALTER TABLE registrations ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "registrations_select" ON registrations;
CREATE POLICY "registrations_select" ON registrations FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "registrations_insert" ON registrations;
CREATE POLICY "registrations_insert" ON registrations FOR INSERT TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "registrations_update" ON registrations;
CREATE POLICY "registrations_update" ON registrations FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "registrations_delete" ON registrations;
CREATE POLICY "registrations_delete" ON registrations FOR DELETE TO authenticated USING (true);

-- NOTIFICATIONS
CREATE TABLE IF NOT EXISTS notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE DEFAULT auth.uid(),
  title text NOT NULL,
  message text,
  type text DEFAULT 'info',
  read boolean DEFAULT false,
  action_url text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "notifications_select" ON notifications;
CREATE POLICY "notifications_select" ON notifications FOR SELECT TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "notifications_insert" ON notifications;
CREATE POLICY "notifications_insert" ON notifications FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "notifications_update" ON notifications;
CREATE POLICY "notifications_update" ON notifications FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "notifications_delete" ON notifications;
CREATE POLICY "notifications_delete" ON notifications FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- ACTIVITY LOGS
CREATE TABLE IF NOT EXISTS activity_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id),
  action text NOT NULL,
  entity_type text,
  entity_id text,
  entity_name text,
  metadata jsonb,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS activity_logs_created_at_idx ON activity_logs(created_at DESC);

ALTER TABLE activity_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "activity_logs_select" ON activity_logs;
CREATE POLICY "activity_logs_select" ON activity_logs FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "activity_logs_insert" ON activity_logs;
CREATE POLICY "activity_logs_insert" ON activity_logs FOR INSERT TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "activity_logs_update" ON activity_logs;
CREATE POLICY "activity_logs_update" ON activity_logs FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "activity_logs_delete" ON activity_logs;
CREATE POLICY "activity_logs_delete" ON activity_logs FOR DELETE TO authenticated USING (true);

-- Seed some initial courses
INSERT INTO courses (name, description, category, duration_months, max_students, status) VALUES
  ('Web & Mobile App Development', 'Full-stack web and mobile development with React, Node.js', 'Technology', 6, 35, 'active'),
  ('Graphic Design', 'Professional graphic design with Adobe Suite', 'Design', 3, 25, 'active'),
  ('AutoCAD', 'Technical drawing and design with AutoCAD', 'Engineering', 3, 20, 'active'),
  ('Digital Marketing', 'SEO, social media, and digital advertising', 'Marketing', 3, 30, 'active'),
  ('Domestic Electrician', 'Practical electrical skills and safety', 'Technical', 3, 25, 'active'),
  ('AI & Machine Learning', 'Python-based AI/ML fundamentals and projects', 'Technology', 6, 20, 'active'),
  ('Cybersecurity', 'Network security and ethical hacking fundamentals', 'Technology', 4, 20, 'active'),
  ('Data Science', 'Data analysis, visualization, and statistics', 'Technology', 4, 25, 'active')
ON CONFLICT DO NOTHING;

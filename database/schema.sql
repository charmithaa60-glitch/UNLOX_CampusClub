-- CampusFlow Database Schema for Supabase

-- Profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL DEFAULT 'Student',
  department TEXT DEFAULT '',
  semester TEXT DEFAULT '',
  email TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Schedules table (weekly timetable)
CREATE TABLE IF NOT EXISTS schedules (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  subject TEXT NOT NULL,
  day TEXT NOT NULL CHECK (day IN ('Monday','Tuesday','Wednesday','Thursday','Friday')),
  time_start TEXT NOT NULL,
  time_end TEXT NOT NULL,
  location TEXT DEFAULT '',
  professor TEXT DEFAULT '',
  color TEXT DEFAULT '#6366F1',
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Assignments table
CREATE TABLE IF NOT EXISTS assignments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  course TEXT NOT NULL,
  title TEXT NOT NULL,
  due_date DATE NOT NULL,
  priority TEXT NOT NULL DEFAULT 'Medium' CHECK (priority IN ('Low','Medium','High')),
  status TEXT NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending','Completed')),
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Events table
CREATE TABLE IF NOT EXISTS events (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  date DATE NOT NULL,
  time TEXT DEFAULT '',
  location TEXT DEFAULT '',
  description TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Insert a default profile
INSERT INTO profiles (name, department, semester, email)
VALUES ('Student', 'Computer Science', '6th Semester', 'student@campus.edu');

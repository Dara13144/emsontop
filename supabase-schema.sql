-- EMS Interview System - Supabase Database Schema
-- Run this in Supabase Dashboard -> SQL Editor

-- 1. Applications Table
CREATE TABLE IF NOT EXISTS public.applications (
  id TEXT PRIMARY KEY,
  name_and_id TEXT NOT NULL,
  gender TEXT DEFAULT '',
  age TEXT DEFAULT '',
  throat_clarity TEXT DEFAULT '',
  other_char_name TEXT DEFAULT '',
  other_char_id TEXT DEFAULT '',
  other_char_gang TEXT DEFAULT '',
  other_char_position TEXT DEFAULT '',
  gang_info TEXT DEFAULT '',
  play_time TEXT DEFAULT '',
  work_shift TEXT DEFAULT '',
  work_schedule TEXT DEFAULT '',
  answers JSONB DEFAULT '{}'::jsonb,
  interview_score TEXT DEFAULT '0 / 10',
  cv_stars INTEGER DEFAULT 0,
  status TEXT DEFAULT 'PENDING',
  telegram_status TEXT DEFAULT 'pending',
  telegram_error TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Interview Questions Table
CREATE TABLE IF NOT EXISTS public.interview_questions (
  id TEXT PRIMARY KEY,
  question_number INTEGER NOT NULL,
  title_en TEXT NOT NULL,
  title_km TEXT DEFAULT '',
  options JSONB DEFAULT '[]'::jsonb,
  is_active BOOLEAN DEFAULT TRUE,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row Level Security (RLS)
ALTER TABLE public.applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.interview_questions ENABLE ROW LEVEL SECURITY;

-- Allow public/anon read & write for EMS web app
DROP POLICY IF EXISTS "Allow all on applications" ON public.applications;
CREATE POLICY "Allow all on applications"
  ON public.applications
  FOR ALL
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

DROP POLICY IF EXISTS "Allow all on interview_questions" ON public.interview_questions;
CREATE POLICY "Allow all on interview_questions"
  ON public.interview_questions
  FOR ALL
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

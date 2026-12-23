-- CrazyLearners schema for Neon Postgres.
--
-- Auth and user data live here (no Supabase). Passwords are scrypt hashes
-- (lib/auth-server.ts); sessions are opaque tokens stored hashed.
-- The app also creates these tables lazily on first use
-- (ensureAuthSchema in lib/auth-server.ts, ensureTable in the premium
-- waitlist route), so this file is the reference copy / manual setup.
-- Run in the Neon SQL editor if you prefer explicit setup.

-- Users (accounts + study profile)
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT,                       -- null for Google-only accounts
  google_sub TEXT UNIQUE,                   -- Google subject id, when linked
  auth_provider TEXT NOT NULL DEFAULT 'password',
  role TEXT NOT NULL DEFAULT 'student' CHECK (role IN ('student', 'parent', 'mentor', 'admin')),
  full_name TEXT,
  stream TEXT CHECK (stream IS NULL OR stream IN ('JEE', 'NEET', 'Both', 'Foundation')),
  class_grade INTEGER CHECK (class_grade IS NULL OR class_grade IN (9, 10, 11, 12)),
  target_year INTEGER,
  phone TEXT,
  avatar_url TEXT,
  streak_count INTEGER NOT NULL DEFAULT 0,
  xp_points INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Login sessions (opaque token, SHA-256 hashed at rest)
CREATE TABLE IF NOT EXISTS sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS sessions_token_idx ON sessions (token_hash);
CREATE INDEX IF NOT EXISTS sessions_user_idx ON sessions (user_id);

-- Flashcard SRS progress (cross-device sync, last-write-wins per card)
CREATE TABLE IF NOT EXISTS srs_progress (
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  card_key TEXT NOT NULL,
  box INTEGER NOT NULL CHECK (box BETWEEN 1 AND 5),
  due_on DATE NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL,          -- client clock, set on every mark()
  client_id TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, card_key)
);
CREATE INDEX IF NOT EXISTS srs_progress_user_due_idx ON srs_progress (user_id, due_on);
CREATE INDEX IF NOT EXISTS srs_progress_user_updated_idx ON srs_progress (user_id, updated_at);

-- Focus Room to-do tasks (Pomodoro planner, synced when signed in)
CREATE TABLE IF NOT EXISTS focus_tasks (
  id UUID PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  subject TEXT,
  est_pomodoros INTEGER NOT NULL DEFAULT 1 CHECK (est_pomodoros BETWEEN 1 AND 24),
  done_pomodoros INTEGER NOT NULL DEFAULT 0,
  is_done BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS focus_tasks_user_idx ON focus_tasks (user_id, created_at);

-- Premium founding-waitlist signups
CREATE TABLE IF NOT EXISTS premium_waitlist (
  id BIGSERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  exam TEXT NOT NULL DEFAULT 'JEE Main',
  source TEXT NOT NULL DEFAULT 'premium-page',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Questions (PYQs & practice) — optional; the app primarily serves the
-- static question banks in data/*.json (see scripts/export_pyqs.py).
CREATE TABLE IF NOT EXISTS questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  exam_type TEXT CHECK (exam_type IN ('JEE Main', 'JEE Advanced', 'NEET', 'Foundation')),
  exam_year INTEGER,
  subject TEXT CHECK (subject IN ('Physics', 'Chemistry', 'Maths', 'Biology')),
  chapter TEXT,
  topic TEXT,
  difficulty TEXT CHECK (difficulty IN ('Easy', 'Medium', 'Hard')),
  question_text TEXT NOT NULL,
  question_image_url TEXT,
  options JSONB,
  correct_answer TEXT NOT NULL,
  solution_text TEXT,
  solution_video_url TEXT,
  tags TEXT[],
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- User progress (per-question attempts)
CREATE TABLE IF NOT EXISTS progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  question_id UUID REFERENCES questions(id) ON DELETE CASCADE,
  is_correct BOOLEAN NOT NULL,
  time_taken_seconds INTEGER,
  flagged BOOLEAN DEFAULT FALSE,
  attempted_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Doubts
CREATE TABLE IF NOT EXISTS doubts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  question_text TEXT NOT NULL,
  question_image_url TEXT,
  voice_note_url TEXT,
  ai_draft_response TEXT,
  mentor_response TEXT,
  mentor_id UUID REFERENCES users(id),
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'ai_drafted', 'mentor_verified', 'solved')),
  tags TEXT[],
  related_resources JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- NOTE: there is no RLS on Neon. Authorization is enforced in the app
-- layer: API routes resolve the session user (lib/auth-server.ts) and
-- only ever query rows belonging to that user.

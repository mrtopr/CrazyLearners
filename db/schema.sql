-- Supabase Schema for Crazy Learners

-- Users Table (Extends Supabase Auth)
CREATE TABLE public.users (
  id UUID REFERENCES auth.users(id) PRIMARY KEY,
  role TEXT DEFAULT 'student' CHECK (role IN ('student', 'parent', 'mentor', 'admin')),
  stream TEXT CHECK (stream IN ('JEE', 'NEET', 'Both', 'Foundation')),
  class_grade INTEGER CHECK (class_grade IN (9, 10, 11, 12)),
  target_year INTEGER,
  full_name TEXT,
  phone TEXT,
  avatar_url TEXT,
  tags TEXT[], -- e.g., ['JEE', 'class-11', 'target-2026']
  streak_count INTEGER DEFAULT 0,
  xp_points INTEGER DEFAULT 0,
  last_active_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);


-- Questions Table (PYQs & Practice)
CREATE TABLE public.questions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  exam_type TEXT CHECK (exam_type IN ('JEE Main', 'JEE Advanced', 'NEET', 'Foundation')),
  exam_year INTEGER,
  subject TEXT CHECK (subject IN ('Physics', 'Chemistry', 'Maths', 'Biology')),
  chapter TEXT,
  topic TEXT,
  difficulty TEXT CHECK (difficulty IN ('Easy', 'Medium', 'Hard')),
  question_text TEXT NOT NULL,
  question_image_url TEXT,
  options JSONB, -- Array of strings for MCQs
  correct_answer TEXT NOT NULL,
  solution_text TEXT,
  solution_video_url TEXT,
  tags TEXT[], -- e.g., ['Free Body Diagram', 'Mechanics']
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- User Progress Table
CREATE TABLE public.progress (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  question_id UUID REFERENCES public.questions(id) ON DELETE CASCADE,
  is_correct BOOLEAN NOT NULL,
  time_taken_seconds INTEGER,
  flagged BOOLEAN DEFAULT FALSE,
  attempted_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Doubts Table
CREATE TABLE public.doubts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  question_text TEXT NOT NULL,
  question_image_url TEXT,
  voice_note_url TEXT,
  ai_draft_response TEXT,
  mentor_response TEXT,
  mentor_id UUID REFERENCES public.users(id),
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'ai_drafted', 'mentor_verified', 'solved')),
  tags TEXT[],
  related_resources JSONB, -- Links to questions/notes
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Row Level Security (RLS)
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.doubts ENABLE ROW LEVEL SECURITY;

-- Basic Policies
CREATE POLICY "Users can view their own profile" ON public.users FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update their own profile" ON public.users FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Questions are viewable by all authenticated users" ON public.questions FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Users can view their own progress" ON public.progress FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own progress" ON public.progress FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can view their own doubts" ON public.doubts FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own doubts" ON public.doubts FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Supabase Initial Database Schema for LifeOS
-- Enables UUID generation and sets up clean relational tables with RLS and Indexes.

-- Enable pgcrypto extension if not enabled
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

------------------------------------------------
-- 1. Profiles Table
------------------------------------------------
CREATE TABLE public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name TEXT,
    username TEXT UNIQUE,
    avatar_url TEXT,
    email TEXT,
    timezone TEXT,
    theme TEXT DEFAULT 'dark',
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS for Profiles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own profile" 
    ON public.profiles FOR SELECT 
    USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile" 
    ON public.profiles FOR UPDATE 
    USING (auth.uid() = id);

CREATE POLICY "Users can insert their own profile" 
    ON public.profiles FOR INSERT 
    WITH CHECK (auth.uid() = id);

------------------------------------------------
-- 2. Life Areas Table
------------------------------------------------
CREATE TABLE public.life_areas (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    color TEXT,
    icon TEXT,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    deleted_at TIMESTAMP WITH TIME ZONE
);

CREATE INDEX idx_life_areas_user ON public.life_areas(user_id);

ALTER TABLE public.life_areas ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their own life areas" 
    ON public.life_areas FOR ALL 
    USING (auth.uid() = user_id);

------------------------------------------------
-- 3. Goals Table
------------------------------------------------
CREATE TABLE public.goals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    life_area_id UUID REFERENCES public.life_areas(id) ON DELETE SET NULL,
    name TEXT NOT NULL,
    description TEXT,
    target_value NUMERIC NOT NULL,
    current_value NUMERIC DEFAULT 0 NOT NULL,
    unit TEXT,
    start_date DATE DEFAULT CURRENT_DATE,
    target_date DATE,
    status TEXT DEFAULT 'active' CHECK (status IN ('pending', 'active', 'completed', 'abandoned')),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    deleted_at TIMESTAMP WITH TIME ZONE
);

CREATE INDEX idx_goals_user ON public.goals(user_id);
CREATE INDEX idx_goals_life_area ON public.goals(life_area_id);

ALTER TABLE public.goals ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their own goals" 
    ON public.goals FOR ALL 
    USING (auth.uid() = user_id);

------------------------------------------------
-- 4. Projects Table
------------------------------------------------
CREATE TABLE public.projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    life_area_id UUID REFERENCES public.life_areas(id) ON DELETE SET NULL,
    goal_id UUID REFERENCES public.goals(id) ON DELETE SET NULL,
    name TEXT NOT NULL,
    description TEXT,
    status TEXT DEFAULT 'not_started' CHECK (status IN ('not_started', 'in_progress', 'completed', 'on_hold')),
    due_date DATE,
    icon TEXT,
    color TEXT,
    is_archived BOOLEAN DEFAULT false NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    deleted_at TIMESTAMP WITH TIME ZONE
);

CREATE INDEX idx_projects_user ON public.projects(user_id);
CREATE INDEX idx_projects_goal ON public.projects(goal_id);

ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their own projects" 
    ON public.projects FOR ALL 
    USING (auth.uid() = user_id);

------------------------------------------------
-- 4.5. Task Lookup Tables
------------------------------------------------
CREATE TABLE public.task_statuses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE, -- NULL means global system default
    name TEXT NOT NULL,
    is_default BOOLEAN DEFAULT false NOT NULL,
    color TEXT,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.task_statuses ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage their own statuses or read defaults" 
    ON public.task_statuses FOR ALL 
    USING (auth.uid() = user_id OR user_id IS NULL);

CREATE TABLE public.task_priorities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE, -- NULL means global system default
    name TEXT NOT NULL,
    is_default BOOLEAN DEFAULT false NOT NULL,
    color TEXT,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.task_priorities ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage their own priorities or read defaults" 
    ON public.task_priorities FOR ALL 
    USING (auth.uid() = user_id OR user_id IS NULL);

CREATE TABLE public.task_categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    color TEXT,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.task_categories ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage their own categories" 
    ON public.task_categories FOR ALL 
    USING (auth.uid() = user_id);

------------------------------------------------
-- 5. Tasks Table
------------------------------------------------
CREATE TABLE public.tasks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    project_id UUID REFERENCES public.projects(id) ON DELETE SET NULL,
    life_area_id UUID REFERENCES public.life_areas(id) ON DELETE SET NULL,
    status_id UUID REFERENCES public.task_statuses(id) ON DELETE SET NULL,
    priority_id UUID REFERENCES public.task_priorities(id) ON DELETE SET NULL,
    category_id UUID REFERENCES public.task_categories(id) ON DELETE SET NULL,
    parent_id UUID REFERENCES public.tasks(id) ON DELETE CASCADE,
    routine_id UUID REFERENCES public.routines(id) ON DELETE SET NULL,
    title TEXT NOT NULL,
    description TEXT,
    completed BOOLEAN DEFAULT false NOT NULL,
    due_date TIMESTAMP WITH TIME ZONE,
    completed_at TIMESTAMP WITH TIME ZONE,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    deleted_at TIMESTAMP WITH TIME ZONE
);

CREATE INDEX idx_tasks_user ON public.tasks(user_id);
CREATE INDEX idx_tasks_project ON public.tasks(project_id);
CREATE INDEX idx_tasks_due ON public.tasks(due_date);

ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their own tasks" 
    ON public.tasks FOR ALL 
    USING (auth.uid() = user_id);

------------------------------------------------
-- 6. Routines Table
------------------------------------------------
CREATE TABLE public.routines (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    description TEXT,
    frequency TEXT DEFAULT 'daily' CHECK (frequency IN ('daily', 'weekly')),
    days_of_week INT[] DEFAULT '{}', -- 0 = Sunday, 1 = Monday, etc.
    target_time TIME,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    deleted_at TIMESTAMP WITH TIME ZONE
);

CREATE INDEX idx_routines_user ON public.routines(user_id);

ALTER TABLE public.routines ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their own routines" 
    ON public.routines FOR ALL 
    USING (auth.uid() = user_id);

------------------------------------------------
-- 7. Routine Instances Table
------------------------------------------------
CREATE TABLE public.routine_instances (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    routine_id UUID NOT NULL REFERENCES public.routines(id) ON DELETE CASCADE,
    completed_date DATE NOT NULL,
    status TEXT DEFAULT 'completed' CHECK (status IN ('completed', 'skipped')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE INDEX idx_routine_instances_user ON public.routine_instances(user_id);
CREATE INDEX idx_routine_instances_lookup ON public.routine_instances(routine_id, completed_date);

ALTER TABLE public.routine_instances ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their own routine instances" 
    ON public.routine_instances FOR ALL 
    USING (auth.uid() = user_id);

------------------------------------------------
-- 8. Calendar Events Table
------------------------------------------------
CREATE TABLE public.calendar_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT,
    start_time TIMESTAMP WITH TIME ZONE NOT NULL,
    end_time TIMESTAMP WITH TIME ZONE NOT NULL,
    all_day BOOLEAN DEFAULT false NOT NULL,
    location TEXT,
    color TEXT,
    category TEXT DEFAULT 'Personal',
    priority TEXT DEFAULT 'Medium',
    life_area_id UUID REFERENCES public.life_areas(id) ON DELETE SET NULL,
    linked_task_id UUID REFERENCES public.tasks(id) ON DELETE SET NULL,
    linked_project_id UUID REFERENCES public.projects(id) ON DELETE SET NULL,
    linked_goal_id UUID REFERENCES public.goals(id) ON DELETE SET NULL,
    is_time_block BOOLEAN DEFAULT false NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    deleted_at TIMESTAMP WITH TIME ZONE
);

CREATE INDEX idx_calendar_events_user ON public.calendar_events(user_id);
CREATE INDEX idx_calendar_events_range ON public.calendar_events(start_time, end_time);

ALTER TABLE public.calendar_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their own calendar events" 
    ON public.calendar_events FOR ALL 
    USING (auth.uid() = user_id);

------------------------------------------------
-- 9. Notifications Table
------------------------------------------------
CREATE TABLE public.notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT,
    type TEXT DEFAULT 'info',
    read BOOLEAN DEFAULT false NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE INDEX idx_notifications_user_read ON public.notifications(user_id, read);

ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their own notifications" 
    ON public.notifications FOR ALL 
    USING (auth.uid() = user_id);

------------------------------------------------
-- 10. Settings Table
------------------------------------------------
CREATE TABLE public.settings (
    user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    theme TEXT DEFAULT 'system' CHECK (theme IN ('light', 'dark', 'system')),
    daily_brief_time TIME DEFAULT '06:00:00',
    fitness_goals JSONB DEFAULT '{}'::jsonb,
    finance_goals JSONB DEFAULT '{}'::jsonb,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their own settings" 
    ON public.settings FOR ALL 
    USING (auth.uid() = user_id);

------------------------------------------------
-- Triggers for Profile Creation on Sign Up
------------------------------------------------
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, avatar_url, email)
  VALUES (
    new.id, 
    new.raw_user_meta_data->>'full_name', 
    new.raw_user_meta_data->>'avatar_url',
    new.email
  );
  
  INSERT INTO public.settings (user_id)
  VALUES (new.id);
  
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

------------------------------------------------
-- 11. Habits & Habit Logs Tables
------------------------------------------------
CREATE TABLE public.habits (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    description TEXT,
    frequency TEXT DEFAULT 'daily',
    color TEXT,
    streak_current INT DEFAULT 0 NOT NULL,
    streak_longest INT DEFAULT 0 NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    deleted_at TIMESTAMP WITH TIME ZONE
);

CREATE INDEX idx_habits_user ON public.habits(user_id);

ALTER TABLE public.habits ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their own habits" 
    ON public.habits FOR ALL 
    USING (auth.uid() = user_id);

CREATE TABLE public.habit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    habit_id UUID NOT NULL REFERENCES public.habits(id) ON DELETE CASCADE,
    completed_date DATE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    CONSTRAINT habit_logs_unique UNIQUE (habit_id, completed_date)
);

CREATE INDEX idx_habit_logs_user ON public.habit_logs(user_id);
CREATE INDEX idx_habit_logs_lookup ON public.habit_logs(habit_id, completed_date);

ALTER TABLE public.habit_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their own habit logs" 
    ON public.habit_logs FOR ALL 
    USING (auth.uid() = user_id);


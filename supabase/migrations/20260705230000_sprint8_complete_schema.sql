-- ====================================================================
-- LifeOS Sprint 8 Complete Database Schema Migration
-- ====================================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Helper trigger function to update updated_at column automatically
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
   NEW.updated_at = NOW();
   RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 1. profiles Table
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name TEXT,
    email TEXT,
    avatar_url TEXT,
    timezone TEXT,
    theme TEXT DEFAULT 'dark',
    language TEXT DEFAULT 'en',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their own profiles" 
    ON public.profiles FOR ALL 
    USING (auth.uid() = id);

-- Attach updated_at trigger
DROP TRIGGER IF EXISTS tr_profiles_updated_at ON public.profiles;
CREATE TRIGGER tr_profiles_updated_at
    BEFORE UPDATE ON public.profiles
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- 2. tasks Table
CREATE TABLE IF NOT EXISTS public.tasks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT,
    priority TEXT DEFAULT 'medium',
    status TEXT DEFAULT 'todo',
    category TEXT,
    estimated_minutes INT DEFAULT 0,
    actual_minutes INT DEFAULT 0,
    due_date DATE,
    start_time TIME,
    end_time TIME,
    completed BOOLEAN DEFAULT false NOT NULL,
    completed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their own tasks" 
    ON public.tasks FOR ALL 
    USING (auth.uid() = user_id);

DROP TRIGGER IF EXISTS tr_tasks_updated_at ON public.tasks;
CREATE TRIGGER tr_tasks_updated_at
    BEFORE UPDATE ON public.tasks
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- 3. routines Table
CREATE TABLE IF NOT EXISTS public.routines (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT,
    days_of_week TEXT[] NOT NULL,
    start_time TIME,
    end_time TIME,
    category TEXT,
    enabled BOOLEAN DEFAULT true NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

ALTER TABLE public.routines ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their own routines" 
    ON public.routines FOR ALL 
    USING (auth.uid() = user_id);

DROP TRIGGER IF EXISTS tr_routines_updated_at ON public.routines;
CREATE TRIGGER tr_routines_updated_at
    BEFORE UPDATE ON public.routines
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- 4. goals Table
CREATE TABLE IF NOT EXISTS public.goals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT,
    target_value NUMERIC NOT NULL,
    current_value NUMERIC DEFAULT 0 NOT NULL,
    unit TEXT,
    deadline DATE,
    status TEXT DEFAULT 'active',
    color TEXT,
    icon TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

ALTER TABLE public.goals ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their own goals" 
    ON public.goals FOR ALL 
    USING (auth.uid() = user_id);

DROP TRIGGER IF EXISTS tr_goals_updated_at ON public.goals;
CREATE TRIGGER tr_goals_updated_at
    BEFORE UPDATE ON public.goals
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- 5. habits Table
CREATE TABLE IF NOT EXISTS public.habits (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT,
    frequency TEXT DEFAULT 'daily',
    target INT DEFAULT 1 NOT NULL,
    current_streak INT DEFAULT 0 NOT NULL,
    best_streak INT DEFAULT 0 NOT NULL,
    color TEXT,
    icon TEXT,
    enabled BOOLEAN DEFAULT true NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

ALTER TABLE public.habits ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their own habits" 
    ON public.habits FOR ALL 
    USING (auth.uid() = user_id);

DROP TRIGGER IF EXISTS tr_habits_updated_at ON public.habits;
CREATE TRIGGER tr_habits_updated_at
    BEFORE UPDATE ON public.habits
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- 6. habit_logs Table
CREATE TABLE IF NOT EXISTS public.habit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    habit_id UUID NOT NULL REFERENCES public.habits(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    completed BOOLEAN DEFAULT true NOT NULL,
    value NUMERIC DEFAULT 1,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    CONSTRAINT habit_logs_unique_date UNIQUE (habit_id, date)
);

ALTER TABLE public.habit_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their own habit logs" 
    ON public.habit_logs FOR ALL 
    USING (
        auth.uid() = (SELECT user_id FROM public.habits WHERE id = habit_id)
    );

-- 7. notes Table
CREATE TABLE IF NOT EXISTS public.notes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    content TEXT,
    tags TEXT[],
    favorite BOOLEAN DEFAULT false NOT NULL,
    archived BOOLEAN DEFAULT false NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

ALTER TABLE public.notes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their own notes" 
    ON public.notes FOR ALL 
    USING (auth.uid() = user_id);

DROP TRIGGER IF EXISTS tr_notes_updated_at ON public.notes;
CREATE TRIGGER tr_notes_updated_at
    BEFORE UPDATE ON public.notes
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- 8. journal_entries Table
CREATE TABLE IF NOT EXISTS public.journal_entries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    title TEXT,
    content TEXT,
    mood TEXT,
    energy INT,
    gratitude TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

ALTER TABLE public.journal_entries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their own journal entries" 
    ON public.journal_entries FOR ALL 
    USING (auth.uid() = user_id);

-- 9. calendar_events Table
CREATE TABLE IF NOT EXISTS public.calendar_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT,
    location TEXT,
    start_datetime TIMESTAMP WITH TIME ZONE NOT NULL,
    end_datetime TIMESTAMP WITH TIME ZONE NOT NULL,
    all_day BOOLEAN DEFAULT false NOT NULL,
    color TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

ALTER TABLE public.calendar_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their own calendar events" 
    ON public.calendar_events FOR ALL 
    USING (auth.uid() = user_id);

DROP TRIGGER IF EXISTS tr_calendar_events_updated_at ON public.calendar_events;
CREATE TRIGGER tr_calendar_events_updated_at
    BEFORE UPDATE ON public.calendar_events
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- 10. workouts Table
CREATE TABLE IF NOT EXISTS public.workouts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    exercise TEXT,
    sets INT DEFAULT 0,
    reps INT DEFAULT 0,
    weight NUMERIC DEFAULT 0,
    duration INT DEFAULT 0, -- minutes
    calories INT DEFAULT 0,
    date DATE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

ALTER TABLE public.workouts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their own workouts" 
    ON public.workouts FOR ALL 
    USING (auth.uid() = user_id);

-- 11. weight_logs Table
CREATE TABLE IF NOT EXISTS public.weight_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    weight NUMERIC NOT NULL,
    body_fat NUMERIC,
    muscle_mass NUMERIC,
    BMI NUMERIC,
    date DATE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

ALTER TABLE public.weight_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their own weight logs" 
    ON public.weight_logs FOR ALL 
    USING (auth.uid() = user_id);

-- 12. meals Table
CREATE TABLE IF NOT EXISTS public.meals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    meal_name TEXT NOT NULL,
    meal_type TEXT, -- breakfast, lunch, dinner, snack
    calories INT DEFAULT 0,
    protein NUMERIC DEFAULT 0,
    carbs NUMERIC DEFAULT 0,
    fat NUMERIC DEFAULT 0,
    date DATE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

ALTER TABLE public.meals ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their own meals" 
    ON public.meals FOR ALL 
    USING (auth.uid() = user_id);

-- 13. water_logs Table
CREATE TABLE IF NOT EXISTS public.water_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    amount_ml INT NOT NULL,
    time TIME NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

ALTER TABLE public.water_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their own water logs" 
    ON public.water_logs FOR ALL 
    USING (auth.uid() = user_id);

-- 14. expenses Table
CREATE TABLE IF NOT EXISTS public.expenses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    category TEXT NOT NULL,
    amount NUMERIC NOT NULL,
    payment_method TEXT,
    date DATE NOT NULL,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

ALTER TABLE public.expenses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their own expenses" 
    ON public.expenses FOR ALL 
    USING (auth.uid() = user_id);

-- 15. income Table
CREATE TABLE IF NOT EXISTS public.income (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    source TEXT NOT NULL,
    amount NUMERIC NOT NULL,
    date DATE NOT NULL,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

ALTER TABLE public.income ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their own income" 
    ON public.income FOR ALL 
    USING (auth.uid() = user_id);

-- 16. savings_goals Table
CREATE TABLE IF NOT EXISTS public.savings_goals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    target_amount NUMERIC NOT NULL,
    current_amount NUMERIC DEFAULT 0 NOT NULL,
    deadline DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

ALTER TABLE public.savings_goals ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their own savings goals" 
    ON public.savings_goals FOR ALL 
    USING (auth.uid() = user_id);

DROP TRIGGER IF EXISTS tr_savings_goals_updated_at ON public.savings_goals;
CREATE TRIGGER tr_savings_goals_updated_at
    BEFORE UPDATE ON public.savings_goals
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


-- ====================================================================
-- DATABASE FUNCTIONS
-- ====================================================================

-- 1. Calculate productivity score
CREATE OR REPLACE FUNCTION public.calculate_productivity_score(user_uuid UUID)
RETURNS NUMERIC AS $$
DECLARE
  total_items INT := 0;
  completed_items INT := 0;
  today_weekday TEXT;
  today_date DATE;
  habits_count INT := 0;
  habits_done INT := 0;
  routines_count INT := 0;
  routines_done INT := 0;
BEGIN
  today_date := CURRENT_DATE;
  today_weekday := to_char(today_date, 'Dy');

  -- Tasks due today
  SELECT COUNT(*), COUNT(CASE WHEN completed = true OR status = 'completed' THEN 1 END)
  INTO total_items, completed_items
  FROM public.tasks
  WHERE user_id = user_uuid AND due_date = today_date;

  -- Habits active today
  SELECT COUNT(*), COUNT(hl.id)
  INTO habits_count, habits_done
  FROM public.habits h
  LEFT JOIN public.habit_logs hl ON hl.habit_id = h.id AND hl.date = today_date
  WHERE h.user_id = user_uuid AND h.enabled = true;
  
  total_items := total_items + habits_count;
  completed_items := completed_items + habits_done;

  -- Routines scheduled today
  SELECT COUNT(*), COUNT(t.id)
  INTO routines_count, routines_done
  FROM public.routines r
  LEFT JOIN public.tasks t ON t.user_id = user_uuid AND t.due_date = today_date AND t.title = r.title AND t.completed = true
  WHERE r.user_id = user_uuid AND r.enabled = true AND today_weekday = ANY(r.days_of_week);

  total_items := total_items + routines_count;
  completed_items := completed_items + routines_done;

  IF total_items = 0 THEN
    RETURN 0;
  END IF;

  RETURN ROUND((completed_items::NUMERIC / total_items::NUMERIC) * 100, 2);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 2. Calculate active habit streak
CREATE OR REPLACE FUNCTION public.calculate_habit_streak(habit_uuid UUID)
RETURNS INT AS $$
DECLARE
  streak INT := 0;
  current_d DATE;
  log_exists INT;
BEGIN
  current_d := CURRENT_DATE;
  LOOP
    SELECT COUNT(*) INTO log_exists
    FROM public.habit_logs
    WHERE habit_id = habit_uuid AND date = current_d AND completed = true;

    IF log_exists > 0 THEN
      streak := streak + 1;
      current_d := current_d - 1;
    ELSE
      -- Check if we just missed today's check, check yesterday to continue streak
      IF current_d = CURRENT_DATE THEN
        current_d := current_d - 1;
        CONTINUE;
      ELSE
        EXIT;
      END IF;
    END IF;
  END LOOP;
  RETURN streak;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 3. Calculate goal completion %
CREATE OR REPLACE FUNCTION public.calculate_goal_completion(goal_uuid UUID)
RETURNS NUMERIC AS $$
DECLARE
  target NUMERIC;
  current NUMERIC;
BEGIN
  SELECT target_value, current_value INTO target, current
  FROM public.goals
  WHERE id = goal_uuid;

  IF target IS NULL OR target = 0 THEN
    RETURN 0;
  END IF;

  RETURN LEAST(100, ROUND((current / target) * 100, 2));
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 4. Generate today's recurring routine tasks
CREATE OR REPLACE FUNCTION public.generate_routine_tasks(user_uuid UUID)
RETURNS INT AS $$
DECLARE
  today_weekday TEXT;
  today_date DATE;
  routine_record RECORD;
  inserted_count INT := 0;
  task_exists INT;
BEGIN
  today_date := CURRENT_DATE;
  today_weekday := to_char(today_date, 'Dy');

  FOR routine_record IN 
    SELECT * FROM public.routines 
    WHERE user_id = user_uuid AND enabled = true AND today_weekday = ANY(days_of_week)
  LOOP
    SELECT COUNT(*) INTO task_exists
    FROM public.tasks
    WHERE user_id = user_uuid AND due_date = today_date AND title = routine_record.title;

    IF task_exists = 0 THEN
      INSERT INTO public.tasks (user_id, title, description, category, start_time, end_time, due_date, status)
      VALUES (user_uuid, routine_record.title, routine_record.description, routine_record.category, routine_record.start_time, routine_record.end_time, today_date, 'todo');
      inserted_count := inserted_count + 1;
    END IF;
  END LOOP;

  RETURN inserted_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 5. Return dashboard summary
CREATE OR REPLACE FUNCTION public.get_dashboard_summary(user_uuid UUID)
RETURNS JSON AS $$
DECLARE
  result JSON;
  tasks_total INT;
  tasks_done INT;
  habits_total INT;
  habits_done INT;
  prod_score NUMERIC;
BEGIN
  SELECT COUNT(*), COUNT(CASE WHEN status = 'completed' OR completed = true THEN 1 END)
  INTO tasks_total, tasks_done
  FROM public.tasks
  WHERE user_id = user_uuid AND due_date = CURRENT_DATE;

  SELECT COUNT(*), COUNT(hl.id)
  INTO habits_total, habits_done
  FROM public.habits h
  LEFT JOIN public.habit_logs hl ON hl.habit_id = h.id AND hl.date = CURRENT_DATE
  WHERE h.user_id = user_uuid AND h.enabled = true;

  prod_score := public.calculate_productivity_score(user_uuid);

  result := json_build_object(
    'tasks_total', tasks_total,
    'tasks_completed', tasks_done,
    'habits_total', habits_total,
    'habits_completed', habits_done,
    'productivity_score', prod_score
  );

  RETURN result;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;


-- ====================================================================
-- VIEWS
-- ====================================================================

-- 1. Today's Dashboard View
CREATE OR REPLACE VIEW public.view_todays_dashboard AS
SELECT 
  p.id AS user_id,
  p.full_name,
  p.avatar_url,
  public.calculate_productivity_score(p.id) AS productivity_score
FROM public.profiles p;

-- 2. Today's Tasks View
CREATE OR REPLACE VIEW public.view_todays_tasks AS
SELECT * FROM public.tasks
WHERE due_date = CURRENT_DATE;

-- 3. Upcoming Deadlines View
CREATE OR REPLACE VIEW public.view_upcoming_deadlines AS
SELECT id, user_id, title, deadline, status FROM public.goals
WHERE deadline >= CURRENT_DATE AND status = 'active'
ORDER BY deadline ASC;

-- 4. Weekly Progress View
CREATE OR REPLACE VIEW public.view_weekly_progress AS
SELECT 
  user_id,
  COUNT(*) AS total_tasks,
  COUNT(CASE WHEN status = 'completed' OR completed = true THEN 1 END) AS completed_tasks,
  date_trunc('week', due_date) AS week_start
FROM public.tasks
WHERE due_date IS NOT NULL
GROUP BY user_id, date_trunc('week', due_date);

-- 5. Monthly Finance Summary View
CREATE OR REPLACE VIEW public.view_monthly_finance_summary AS
SELECT
  COALESCE(e.user_id, i.user_id) AS user_id,
  date_trunc('month', COALESCE(e.date, i.date)) AS month,
  COALESCE(SUM(i.amount), 0) AS total_income,
  COALESCE(SUM(e.amount), 0) AS total_expense,
  COALESCE(SUM(i.amount), 0) - COALESCE(SUM(e.amount), 0) AS net_savings
FROM public.expenses e
FULL OUTER JOIN public.income i ON e.user_id = i.user_id AND date_trunc('month', e.date) = date_trunc('month', i.date)
GROUP BY COALESCE(e.user_id, i.user_id), date_trunc('month', COALESCE(e.date, i.date));

-- 6. Habit Statistics View
CREATE OR REPLACE VIEW public.view_habit_statistics AS
SELECT 
  h.id AS habit_id,
  h.user_id,
  h.title,
  h.current_streak,
  h.best_streak,
  COUNT(hl.id) AS total_completions
FROM public.habits h
LEFT JOIN public.habit_logs hl ON hl.habit_id = h.id
GROUP BY h.id, h.user_id, h.title, h.current_streak, h.best_streak;


-- ====================================================================
-- PERFORMANCE INDEXES
-- ====================================================================

CREATE INDEX IF NOT EXISTS idx_tasks_user ON public.tasks(user_id);
CREATE INDEX IF NOT EXISTS idx_tasks_due_date ON public.tasks(due_date);
CREATE INDEX IF NOT EXISTS idx_tasks_priority ON public.tasks(priority);
CREATE INDEX IF NOT EXISTS idx_tasks_status ON public.tasks(status);

CREATE INDEX IF NOT EXISTS idx_routines_user ON public.routines(user_id);

CREATE INDEX IF NOT EXISTS idx_goals_user ON public.goals(user_id);
CREATE INDEX IF NOT EXISTS idx_goals_deadline ON public.goals(deadline);
CREATE INDEX IF NOT EXISTS idx_goals_status ON public.goals(status);

CREATE INDEX IF NOT EXISTS idx_habits_user ON public.habits(user_id);

CREATE INDEX IF NOT EXISTS idx_habit_logs_habit_id ON public.habit_logs(habit_id);
CREATE INDEX IF NOT EXISTS idx_habit_logs_date ON public.habit_logs(date);

CREATE INDEX IF NOT EXISTS idx_notes_user ON public.notes(user_id);

CREATE INDEX IF NOT EXISTS idx_journal_user ON public.journal_entries(user_id);

CREATE INDEX IF NOT EXISTS idx_calendar_user ON public.calendar_events(user_id);
CREATE INDEX IF NOT EXISTS idx_calendar_start ON public.calendar_events(start_datetime);

CREATE INDEX IF NOT EXISTS idx_workouts_user ON public.workouts(user_id);
CREATE INDEX IF NOT EXISTS idx_workouts_date ON public.workouts(date);

CREATE INDEX IF NOT EXISTS idx_weight_user ON public.weight_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_weight_date ON public.weight_logs(date);

CREATE INDEX IF NOT EXISTS idx_meals_user ON public.meals(user_id);
CREATE INDEX IF NOT EXISTS idx_meals_date ON public.meals(date);

CREATE INDEX IF NOT EXISTS idx_water_user ON public.water_logs(user_id);

CREATE INDEX IF NOT EXISTS idx_expenses_user ON public.expenses(user_id);
CREATE INDEX IF NOT EXISTS idx_expenses_date ON public.expenses(date);

CREATE INDEX IF NOT EXISTS idx_income_user ON public.income(user_id);
CREATE INDEX IF NOT EXISTS idx_income_date ON public.income(date);

CREATE INDEX IF NOT EXISTS idx_savings_goals_user ON public.savings_goals(user_id);

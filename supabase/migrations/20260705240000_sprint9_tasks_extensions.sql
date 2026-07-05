-- Add advanced task fields to public.tasks to support the Smart Task Engine
ALTER TABLE public.tasks ADD COLUMN IF NOT EXISTS priority TEXT DEFAULT 'medium';
ALTER TABLE public.tasks ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'inbox';
ALTER TABLE public.tasks ADD COLUMN IF NOT EXISTS category TEXT;
ALTER TABLE public.tasks ADD COLUMN IF NOT EXISTS tags TEXT[];
ALTER TABLE public.tasks ADD COLUMN IF NOT EXISTS due_time TIME;
ALTER TABLE public.tasks ADD COLUMN IF NOT EXISTS start_date DATE;
ALTER TABLE public.tasks ADD COLUMN IF NOT EXISTS start_time TIME;
ALTER TABLE public.tasks ADD COLUMN IF NOT EXISTS estimated_minutes INT DEFAULT 0;
ALTER TABLE public.tasks ADD COLUMN IF NOT EXISTS actual_minutes INT DEFAULT 0;
ALTER TABLE public.tasks ADD COLUMN IF NOT EXISTS location TEXT;
ALTER TABLE public.tasks ADD COLUMN IF NOT EXISTS attachments TEXT[];
ALTER TABLE public.tasks ADD COLUMN IF NOT EXISTS notes TEXT;
ALTER TABLE public.tasks ADD COLUMN IF NOT EXISTS color TEXT;
ALTER TABLE public.tasks ADD COLUMN IF NOT EXISTS icon TEXT;
ALTER TABLE public.tasks ADD COLUMN IF NOT EXISTS checklist JSONB DEFAULT '[]'::jsonb;
ALTER TABLE public.tasks ADD COLUMN IF NOT EXISTS recurring_rule JSONB;
ALTER TABLE public.tasks ADD COLUMN IF NOT EXISTS dependencies UUID[] DEFAULT '{}'::uuid[];
ALTER TABLE public.tasks ADD COLUMN IF NOT EXISTS reminders JSONB DEFAULT '[]'::jsonb;

-- Create an index to look up dependencies efficiently
CREATE INDEX IF NOT EXISTS idx_tasks_dependencies ON public.tasks USING gin (dependencies);

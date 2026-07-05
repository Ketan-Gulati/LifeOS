import { createClient } from '@/lib/supabase-server'
import { taskSchema, type TaskInput } from '@/lib/validation'

export async function getTasks() {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('tasks')
    .select('*')
    .is('deleted_at', null)
    .order('created_at', { ascending: false })

  if (error) throw new Error(error.message)
  return data
}

export async function createTask(input: TaskInput) {
  const validated = taskSchema.parse(input)
  const supabase = await createClient()

  const { data: { user }, error: userError } = await supabase.auth.getUser()
  if (userError || !user) throw new Error('Unauthorized')

  const { data, error } = await supabase
    .from('tasks')
    .insert({
      user_id: user.id,
      title: validated.title,
      description: validated.description,
      project_id: validated.project_id,
      life_area_id: validated.life_area_id,
      status_id: validated.status_id,
      priority_id: validated.priority_id,
      category_id: validated.category_id,
      due_date: validated.due_date,
      completed: validated.completed,
    })
    .select()
    .single()

  if (error) throw new Error(error.message)
  return data
}

export async function updateTask(id: string, input: Partial<TaskInput>) {
  const supabase = await createClient()

  const partialSchema = taskSchema.partial()
  const validated = partialSchema.parse(input)

  const { data, error } = await supabase
    .from('tasks')
    .update({
      ...validated,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)
    .select()
    .single()

  if (error) throw new Error(error.message)
  return data
}

export async function softDeleteTask(id: string) {
  const supabase = await createClient()
  const { error } = await supabase
    .from('tasks')
    .update({
      deleted_at: new Date().toISOString(),
    })
    .eq('id', id)

  if (error) throw new Error(error.message)
  return true
}

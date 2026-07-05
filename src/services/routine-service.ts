import { createClient } from '@/lib/supabase-server'

export async function populateTodayRoutines() {
  const supabase = await createClient()

  const { data: { user }, error: userError } = await supabase.auth.getUser()
  if (userError || !user) throw new Error('Unauthorized')

  const today = new Date()
  const todayStr = today.toISOString().substring(0, 10)
  const currentDayOfWeek = today.getDay() // 0 = Sunday, 1 = Monday, etc.

  // 1. Check if we already populated routines for today
  const { data: instances, error: instanceError } = await supabase
    .from('routine_instances')
    .select('id')
    .eq('user_id', user.id)
    .eq('completed_date', todayStr)

  if (instanceError) throw new Error(instanceError.message)

  if (instances && instances.length > 0) {
    return { status: 'skipped', message: 'Routines already instantiated for today.' }
  }

  // 2. Query routines active on this day of week
  const { data: activeRoutines, error: routinesError } = await supabase
    .from('routines')
    .select('*')
    .eq('user_id', user.id)
    .is('deleted_at', null)

  if (routinesError) throw new Error(routinesError.message)

  const routinesToInstantiate = activeRoutines?.filter((r) => {
    return !r.days_of_week || r.days_of_week.length === 0 || r.days_of_week.includes(currentDayOfWeek)
  }) || []

  if (routinesToInstantiate.length === 0) {
    return { status: 'skipped', message: 'No routines scheduled for today.' }
  }

  // 3. Create tasks from each routine
  for (const routine of routinesToInstantiate) {
    await supabase.from('tasks').insert({
      user_id: user.id,
      title: routine.name,
      description: routine.description || `Instantiated from routine template.`,
      completed: false,
      routine_id: routine.id,
      due_date: new Date(`${todayStr}T${routine.target_time || '08:00:00'}`).toISOString(),
    })

    await supabase.from('routine_instances').insert({
      user_id: user.id,
      routine_id: routine.id,
      completed_date: todayStr,
      status: 'completed',
    })
  }

  return { status: 'success', instantiatedCount: routinesToInstantiate.length }
}

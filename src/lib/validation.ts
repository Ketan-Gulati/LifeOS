import { z } from 'zod'

export const loginSchema = z.object({
  email: z.string().email({ message: 'Invalid email address format' }),
  password: z.string().min(6, { message: 'Password must be at least 6 characters long' }),
})

export const signupSchema = z.object({
  fullName: z.string().min(2, { message: 'Name must be at least 2 characters' }),
  email: z.string().email({ message: 'Invalid email address format' }),
  password: z.string().min(8, { message: 'Password must be at least 8 characters long' }),
})

export const taskSchema = z.object({
  title: z.string().min(1, { message: 'Task title is required' }).max(120),
  description: z.string().optional(),
  project_id: z.string().uuid().nullable().optional(),
  life_area_id: z.string().uuid().nullable().optional(),
  status_id: z.string().uuid().nullable().optional(),
  priority_id: z.string().uuid().nullable().optional(),
  category_id: z.string().uuid().nullable().optional(),
  due_date: z.string().datetime().nullable().optional(),
  completed: z.boolean().default(false),
})

export type LoginInput = z.infer<typeof loginSchema>
export type SignupInput = z.infer<typeof signupSchema>
export type TaskInput = z.infer<typeof taskSchema>

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          full_name: string | null
          username: string | null
          avatar_url: string | null
          updated_at: string
          created_at: string
        }
        Insert: {
          id: string
          full_name?: string | null
          username?: string | null
          avatar_url?: string | null
          updated_at?: string
          created_at?: string
        }
        Update: {
          id?: string
          full_name?: string | null
          username?: string | null
          avatar_url?: string | null
          updated_at?: string
          created_at?: string
        }
      }
      projects: {
        Row: {
          id: string
          user_id: string
          life_area_id: string | null
          goal_id: string | null
          name: string
          description: string | null
          status: string
          due_date: string | null
          icon: string | null
          color: string | null
          is_archived: boolean
          updated_at: string
          created_at: string
          deleted_at: string | null
        }
        Insert: {
          id?: string
          user_id: string
          life_area_id?: string | null
          goal_id?: string | null
          name: string
          description?: string | null
          status?: string
          due_date?: string | null
          icon?: string | null
          color?: string | null
          is_archived?: boolean
          updated_at?: string
          created_at?: string
          deleted_at?: string | null
        }
        Update: {
          id?: string
          user_id?: string
          life_area_id?: string | null
          goal_id?: string | null
          name?: string
          description?: string | null
          status?: string
          due_date?: string | null
          icon?: string | null
          color?: string | null
          is_archived?: boolean
          updated_at?: string
          created_at?: string
          deleted_at?: string | null
        }
      }
      task_statuses: {
        Row: {
          id: string
          user_id: string | null
          name: string
          is_default: boolean
          color: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id?: string | null
          name: string
          is_default?: boolean
          color?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string | null
          name?: string
          is_default?: boolean
          color?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      task_priorities: {
        Row: {
          id: string
          user_id: string | null
          name: string
          is_default: boolean
          color: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id?: string | null
          name: string
          is_default?: boolean
          color?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string | null
          name?: string
          is_default?: boolean
          color?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      task_categories: {
        Row: {
          id: string
          user_id: string
          name: string
          color: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          name: string
          color?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          color?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      tasks: {
        Row: {
          id: string
          user_id: string
          project_id: string | null
          life_area_id: string | null
          status_id: string | null
          priority_id: string | null
          category_id: string | null
          parent_id: string | null
          routine_id: string | null
          title: string
          description: string | null
          completed: boolean
          due_date: string | null
          completed_at: string | null
          created_at: string
          updated_at: string
          deleted_at: string | null
        }
        Insert: {
          id?: string
          user_id: string
          project_id?: string | null
          life_area_id?: string | null
          status_id?: string | null
          priority_id?: string | null
          category_id?: string | null
          parent_id?: string | null
          routine_id?: string | null
          title: string
          description?: string | null
          completed?: boolean
          due_date?: string | null
          completed_at?: string | null
          created_at?: string
          updated_at?: string
          deleted_at?: string | null
        }
        Update: {
          id?: string
          user_id?: string
          project_id?: string | null
          life_area_id?: string | null
          status_id?: string | null
          priority_id?: string | null
          category_id?: string | null
          parent_id?: string | null
          routine_id?: string | null
          title?: string
          description?: string | null
          completed?: boolean
          due_date?: string | null
          completed_at?: string | null
          created_at?: string
          updated_at?: string
          deleted_at?: string | null
        }
      }
      calendar_events: {
        Row: {
          id: string
          user_id: string
          title: string
          description: string | null
          start_time: string
          end_time: string
          all_day: boolean
          location: string | null
          color: string | null
          category: string
          priority: string
          life_area_id: string | null
          linked_task_id: string | null
          linked_project_id: string | null
          linked_goal_id: string | null
          is_time_block: boolean
          updated_at: string
          created_at: string
          deleted_at: string | null
        }
        Insert: {
          id?: string
          user_id: string
          title: string
          description?: string | null
          start_time: string
          end_time: string
          all_day?: boolean
          location?: string | null
          color?: string | null
          category?: string
          priority?: string
          life_area_id?: string | null
          linked_task_id?: string | null
          linked_project_id?: string | null
          linked_goal_id?: string | null
          is_time_block?: boolean
          updated_at?: string
          created_at?: string
          deleted_at?: string | null
        }
        Update: {
          id?: string
          user_id?: string
          title?: string
          description?: string | null
          start_time?: string
          end_time?: string
          all_day?: boolean
          location?: string | null
          color?: string | null
          category?: string
          priority?: string
          life_area_id?: string | null
          linked_task_id?: string | null
          linked_project_id?: string | null
          linked_goal_id?: string | null
          is_time_block?: boolean
          updated_at?: string
          created_at?: string
          deleted_at?: string | null
        }
      }
    }
  }
}

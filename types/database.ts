export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

// Hand-typed while the schema is small. When more tables are wired in,
// regenerate with:
//   supabase gen types typescript --local > types/database.ts

type SchoolInsert = {
  id?: string
  name: string
  address?: string | null
  city?: string | null
  phone?: string | null
  email?: string | null
  created_at?: string
}

type ProfileInsert = {
  id: string
  phone?: string | null
  name?: string | null
  role: 'teacher' | 'parent' | 'admin'
  school_id?: string | null
  avatar_url?: string | null
  created_at?: string
}

type ChildInsert = {
  id?: string
  full_name: string
  date_of_birth?: string | null
  class?: 'Playgroup' | 'Nursery' | 'LKG' | 'UKG' | null
  section?: string | null
  school_id: string
  avatar_url?: string | null
  allergies?: string | null
  emergency_contact?: string | null
  created_at?: string
}

type GuardianInsert = {
  id?: string
  child_id: string
  user_id: string
  relationship?: string | null
  is_primary?: boolean
  pickup_authorized?: boolean
  notification_prefs?: Json
}

type AttendanceInsert = {
  id?: string
  child_id: string
  date: string
  status: 'present' | 'absent' | 'late'
  arrival_time?: string | null
  departure_time?: string | null
  created_by?: string | null
  created_at?: string
}

type MealInsert = {
  id?: string
  child_id: string
  meal_type: 'tiffin' | 'lunch'
  portion_eaten: 'all' | 'half' | 'few' | 'none'
  food_items?: string | null
  logged_by?: string | null
  created_at?: string
}

type NapInsert = {
  id?: string
  child_id: string
  duration_min?: number | null
  sleep_quality: 'deep' | 'light' | 'restless' | 'none'
  logged_by?: string | null
  created_at?: string
}

type MediaInsert = {
  id?: string
  child_id: string
  url: string
  thumbnail_url?: string | null
  caption?: string | null
  tag?: string | null
  file_size_kb?: number | null
  created_by?: string | null
  created_at?: string
}

type MessageInsert = {
  id?: string
  sender_id: string
  receiver_id: string
  child_id?: string | null
  content: string
  is_read?: boolean
  created_at?: string
}

type DailyReportInsert = {
  id?: string
  child_id: string
  date: string
  summary?: string | null
  attendance_status?: string | null
  meal_summary?: string | null
  nap_summary?: string | null
  photo_count?: number | null
  sent_at?: string | null
  created_by?: string | null
}

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: '12'
  }
  public: {
    Tables: {
      schools: {
        Row: {
          id: string
          name: string
          address: string | null
          city: string | null
          phone: string | null
          email: string | null
          created_at: string
        }
        Insert: SchoolInsert
        Update: Partial<SchoolInsert>
        Relationships: []
      }
      profiles: {
        Row: {
          id: string
          phone: string | null
          name: string | null
          role: 'teacher' | 'parent' | 'admin'
          school_id: string | null
          avatar_url: string | null
          created_at: string
        }
        Insert: ProfileInsert
        Update: Partial<ProfileInsert>
        Relationships: []
      }
      children: {
        Row: {
          id: string
          full_name: string
          date_of_birth: string | null
          class: 'Playgroup' | 'Nursery' | 'LKG' | 'UKG' | null
          section: string | null
          school_id: string
          avatar_url: string | null
          allergies: string | null
          emergency_contact: string | null
          created_at: string
        }
        Insert: ChildInsert
        Update: Partial<ChildInsert>
        Relationships: []
      }
      guardians: {
        Row: {
          id: string
          child_id: string
          user_id: string
          relationship: string | null
          is_primary: boolean
          pickup_authorized: boolean
          notification_prefs: Json
        }
        Insert: GuardianInsert
        Update: Partial<GuardianInsert>
        Relationships: []
      }
      attendance_logs: {
        Row: {
          id: string
          child_id: string
          date: string
          status: 'present' | 'absent' | 'late'
          arrival_time: string | null
          departure_time: string | null
          created_by: string | null
          created_at: string
        }
        Insert: AttendanceInsert
        Update: Partial<AttendanceInsert>
        Relationships: []
      }
      meal_logs: {
        Row: {
          id: string
          child_id: string
          meal_type: 'tiffin' | 'lunch'
          portion_eaten: 'all' | 'half' | 'few' | 'none'
          food_items: string | null
          logged_by: string | null
          created_at: string
        }
        Insert: MealInsert
        Update: Partial<MealInsert>
        Relationships: []
      }
      nap_logs: {
        Row: {
          id: string
          child_id: string
          duration_min: number | null
          sleep_quality: 'deep' | 'light' | 'restless' | 'none'
          logged_by: string | null
          created_at: string
        }
        Insert: NapInsert
        Update: Partial<NapInsert>
        Relationships: []
      }
      media: {
        Row: {
          id: string
          child_id: string
          url: string
          thumbnail_url: string | null
          caption: string | null
          tag: string | null
          file_size_kb: number | null
          created_by: string | null
          created_at: string
        }
        Insert: MediaInsert
        Update: Partial<MediaInsert>
        Relationships: []
      }
      messages: {
        Row: {
          id: string
          sender_id: string
          receiver_id: string
          child_id: string | null
          content: string
          is_read: boolean
          created_at: string
        }
        Insert: MessageInsert
        Update: Partial<MessageInsert>
        Relationships: []
      }
      daily_reports: {
        Row: {
          id: string
          child_id: string
          date: string
          summary: string | null
          attendance_status: string | null
          meal_summary: string | null
          nap_summary: string | null
          photo_count: number | null
          sent_at: string | null
          created_by: string | null
        }
        Insert: DailyReportInsert
        Update: Partial<DailyReportInsert>
        Relationships: []
      }
    }
    Views: { [_ in never]: never }
    Functions: { [_ in never]: never }
    Enums: { [_ in never]: never }
    CompositeTypes: { [_ in never]: never }
  }
}

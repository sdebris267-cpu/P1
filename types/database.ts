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
    }
    Views: { [_ in never]: never }
    Functions: { [_ in never]: never }
    Enums: { [_ in never]: never }
    CompositeTypes: { [_ in never]: never }
  }
}

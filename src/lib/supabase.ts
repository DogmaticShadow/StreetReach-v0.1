import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('Missing Supabase environment variables')
  console.log('SUPABASE_URL:', supabaseUrl ? 'Set' : 'Missing')
  console.log('SUPABASE_ANON_KEY:', supabaseAnonKey ? 'Set' : 'Missing')
}

export const supabase = createClient(supabaseUrl || '', supabaseAnonKey || '')

export type Database = {
  public: {
    Tables: {
      hotspots: {
        Row: {
          id: string
          user_id: string
          date_local: string
          center_lon: number
          center_lat: number
          radius_m: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          date_local: string
          center_lon: number
          center_lat: number
          radius_m: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          date_local?: string
          center_lon?: number
          center_lat?: number
          radius_m?: number
          created_at?: string
          updated_at?: string
        }
      }
    }
  }
}
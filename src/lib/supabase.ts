import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export type Project = {
  id: string
  token: string
  customer_name: string
  customer_email: string
  design1_name: string
  design1_image_urls: string[]   // array of image URLs
  design2_name: string
  design2_image_urls: string[]   // array of image URLs
  status: 'pending' | 'submitted'
  created_at: string
}

export type Submission = {
  id: string
  project_id: string
  approved_design: 1 | 2 | null
  feedback_design1: string
  feedback_design2: string
  frame_notes: FrameNote[]
  submitted_at: string
}

export type FrameNote = {
  design: 1 | 2
  frame: string
  note: string
}

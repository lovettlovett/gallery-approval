import { supabase } from '@/lib/supabase'
import { NextRequest, NextResponse } from 'next/server'

// GET — list all projects
export async function GET() {
  const { data, error } = await supabase
    .from('projects')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}

// POST — create a new project
export async function POST(req: NextRequest) {
  const body = await req.json()
  const {
    customer_name,
    customer_email,
    customer_note,
    design1_name,
    design1_image_urls,
    design2_name,
    design2_image_urls,
  } = body

  if (!customer_name || !customer_email || !design1_name || !design2_name) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
  }

  const { data, error } = await supabase
    .from('projects')
    .insert({
      customer_name,
      customer_email,
      customer_note: customer_note ?? '',
      design1_name,
      design1_image_urls: design1_image_urls ?? [],
      design2_name,
      design2_image_urls: design2_image_urls ?? [],
    })
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}

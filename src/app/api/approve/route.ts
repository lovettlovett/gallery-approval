import { supabase } from '@/lib/supabase'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(req: NextRequest) {
  const body = await req.json()
  const { project_id, approved_design, feedback_design1, feedback_design2, frame_notes } = body

  if (!project_id) {
    return NextResponse.json({ error: 'Missing project_id' }, { status: 400 })
  }

  // Insert the submission
  const { error: subError } = await supabase.from('submissions').insert({
    project_id,
    approved_design: approved_design ?? null,
    feedback_design1: feedback_design1 ?? '',
    feedback_design2: feedback_design2 ?? '',
    frame_notes: frame_notes ?? [],
  })

  if (subError) {
    console.error('Submission error:', subError)
    return NextResponse.json({ error: 'Failed to save submission' }, { status: 500 })
  }

  // Mark project as submitted
  await supabase
    .from('projects')
    .update({ status: 'submitted' })
    .eq('id', project_id)

  return NextResponse.json({ success: true })
}

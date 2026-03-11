import { supabase } from '@/lib/supabase'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params

  const { data: project, error: projectError } = await supabase
    .from('projects')
    .select('*')
    .eq('id', id)
    .single()

  if (projectError || !project) {
    return NextResponse.json({ error: 'Project not found', detail: projectError?.message }, { status: 404 })
  }

  const { data: submission } = await supabase
    .from('submissions')
    .select('*')
    .eq('project_id', id)
    .order('submitted_at', { ascending: false })
    .limit(1)
    .maybeSingle()

  return NextResponse.json({ project, submission: submission ?? null })
}

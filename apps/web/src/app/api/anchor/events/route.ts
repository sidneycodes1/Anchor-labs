import { NextRequest, NextResponse } from 'next/server'
import { supabaseService } from '@/lib/supabase'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const projectId = searchParams.get('projectId')
    const orgId = searchParams.get('orgId')

    if (!projectId && !orgId) {
      return NextResponse.json(
        { error: 'projectId or orgId required' },
        { status: 400 }
      )
    }

    let query = supabaseService
      .from('anchor_events')
      .select('*')
      .order('created_at', { ascending: false })

    if (projectId) {
      query = query.eq('project_id', projectId)
    } else if (orgId) {
      query = query.eq('org_id', orgId)
    }

    const { data, error } = await query

    if (error) {
      console.error('Error fetching anchor events:', error)
      return NextResponse.json(
        { error: 'Failed to fetch anchor events' },
        { status: 500 }
      )
    }

    return NextResponse.json({ events: data || [] })
  } catch (error) {
    console.error('Anchor events route error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

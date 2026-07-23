import { NextRequest, NextResponse } from 'next/server'
import { supabaseService } from '@/lib/supabase'
import { z } from 'zod'

const verifySchema = z.object({
  evidenceId: z.string().uuid(),
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { evidenceId } = verifySchema.parse(body)

    // Fetch the anchor event
    const { data: event, error } = await supabaseService
      .from('anchor_events')
      .select('*')
      .eq('id', evidenceId)
      .single()

    if (error || !event) {
      return NextResponse.json(
        { error: 'Evidence not found' },
        { status: 404 }
      )
    }

    // For now, we'll do a simple verification check
    // In production, this would use the Vera Anchor SDK to verify the cryptographic proof
    const isVerified = event.anchor_status === 'submitted' || event.anchor_status === 'local_only'

    // Create verification record
    const { data: verification, error: verifyError } = await supabaseService
      .from('verifications')
      .insert({
        anchor_event_id: evidenceId,
        result: isVerified ? 'match' : 'mismatch',
        verified_by_ip: request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || 'unknown'
      })
      .select()
      .single()

    if (verifyError) {
      console.error('Verification record error:', verifyError)
    }

    return NextResponse.json({
      result: isVerified ? 'match' : 'mismatch',
      event: {
        id: event.id,
        display_name: event.display_name,
        created_at: event.created_at,
        anchor_status: event.anchor_status,
        certificate_issued: event.certificate_issued
      },
      verification: verification || null
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid request data', details: error.errors },
        { status: 400 }
      )
    }
    console.error('Verification route error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

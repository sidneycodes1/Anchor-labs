import { NextRequest, NextResponse } from 'next/server'
import { supabaseService } from '@/lib/supabase'
import { z } from 'zod'

const createAnchorSchema = z.object({
  projectId: z.string().uuid(),
  orgId: z.string().uuid(),
  materialKind: z.enum(['file', 'text', 'json']),
  objectKey: z.string().optional(),
  displayName: z.string(),
  program: z.string().optional(),
  versionLabel: z.string().optional(),
  rawReceipt: z.any().optional(),
  rawBundle: z.any().optional(),
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validated = createAnchorSchema.parse(body)

    // Create anchor event record
    const { data, error } = await supabaseService
      .from('anchor_events')
      .insert({
        project_id: validated.projectId,
        org_id: validated.orgId,
        material_kind: validated.materialKind,
        object_key: validated.objectKey,
        display_name: validated.displayName,
        program: validated.program,
        version_label: validated.versionLabel,
        raw_receipt: validated.rawReceipt,
        raw_bundle: validated.rawBundle,
        anchor_status: 'local_only',
      })
      .select()
      .single()

    if (error) {
      console.error('Anchor creation error:', error)
      return NextResponse.json(
        { error: 'Failed to create anchor event' },
        { status: 500 }
      )
    }

    return NextResponse.json({ anchorEvent: data })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid request data', details: error.errors },
        { status: 400 }
      )
    }
    console.error('Anchor create route error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

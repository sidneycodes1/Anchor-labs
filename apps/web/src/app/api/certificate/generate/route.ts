import { NextRequest, NextResponse } from 'next/server'
import { PDFDocument, rgb, StandardFonts } from 'pdf-lib'
import { supabaseService } from '@/lib/supabase'
import { z } from 'zod'

const generateSchema = z.object({
  anchorEventId: z.string().uuid(),
  displayName: z.string(),
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { anchorEventId, displayName } = generateSchema.parse(body)

    // Fetch the anchor event
    const { data: event, error } = await supabaseService
      .from('anchor_events')
      .select('*')
      .eq('id', anchorEventId)
      .single()

    if (error || !event) {
      return NextResponse.json(
        { error: 'Evidence not found' },
        { status: 404 }
      )
    }

    // Generate PDF certificate
    const pdfDoc = await PDFDocument.create()
    const page = pdfDoc.addPage([600, 400])
    const font = await pdfDoc.embedFont(StandardFonts.Helvetica)
    const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold)

    // Background
    page.drawRectangle({
      x: 0,
      y: 0,
      width: 600,
      height: 400,
      color: rgb(0.97, 0.97, 0.97),
    })

    // Border
    page.drawRectangle({
      x: 20,
      y: 20,
      width: 560,
      height: 360,
      borderColor: rgb(0, 0.43, 0.47),
      borderWidth: 3,
    })

    // Title
    page.drawText('AnchorLab Certificate', {
      x: 300,
      y: 350,
      size: 24,
      font: boldFont,
      color: rgb(0.1, 0.17, 0.27),
      textAlign: 'center',
    })

    // Evidence Name
    page.drawText('Evidence:', {
      x: 50,
      y: 280,
      size: 14,
      font: boldFont,
      color: rgb(0.1, 0.17, 0.27),
    })
    page.drawText(displayName, {
      x: 50,
      y: 260,
      size: 12,
      font: font,
      color: rgb(0.3, 0.3, 0.3),
    })

    // Date
    page.drawText('Created:', {
      x: 50,
      y: 220,
      size: 14,
      font: boldFont,
      color: rgb(0.1, 0.17, 0.27),
    })
    page.drawText(new Date(event.created_at).toLocaleString(), {
      x: 50,
      y: 200,
      size: 12,
      font: font,
      color: rgb(0.3, 0.3, 0.3),
    })

    // Evidence ID
    page.drawText('Evidence ID:', {
      x: 50,
      y: 160,
      size: 14,
      font: boldFont,
      color: rgb(0.1, 0.17, 0.27),
    })
    page.drawText(anchorEventId, {
      x: 50,
      y: 140,
      size: 10,
      font: font,
      color: rgb(0.3, 0.3, 0.3),
    })

    // Status
    page.drawText('Status:', {
      x: 50,
      y: 100,
      size: 14,
      font: boldFont,
      color: rgb(0.1, 0.17, 0.27),
    })
    page.drawText(event.anchor_status.replace('_', ' ').toUpperCase(), {
      x: 50,
      y: 80,
      size: 12,
      font: boldFont,
      color: rgb(0, 0.43, 0.47),
    })

    // Footer
    page.drawText('Prove it happened. Prove it hasn\'t changed.', {
      x: 300,
      y: 40,
      size: 10,
      font: font,
      color: rgb(0.5, 0.5, 0.5),
      textAlign: 'center',
    })

    // Generate PDF bytes
    const pdfBytes = await pdfDoc.save()

    // Update anchor event to mark certificate as issued
    await supabaseService
      .from('anchor_events')
      .update({ certificate_issued: true })
      .eq('id', anchorEventId)

    // Return PDF
    return new NextResponse(pdfBytes, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="certificate-${displayName.replace(/\s+/g, '-')}.pdf"`,
      },
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid request data', details: error.errors },
        { status: 400 }
      )
    }
    console.error('Certificate generation error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

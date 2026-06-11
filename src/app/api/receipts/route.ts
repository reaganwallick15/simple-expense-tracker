import { NextRequest, NextResponse } from 'next/server'
import { uploadToDrive, appendToSheet, getSheetRows } from '@/lib/google'

export const dynamic = 'force-dynamic'

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()

    const customerName = formData.get('customerName') as string | null
    const vendor = formData.get('vendor') as string | null
    const date = formData.get('date') as string | null
    const cardType = formData.get('cardType') as string | null
    const file = formData.get('receipt') as File | null

    if (!customerName || !vendor || !date || !cardType || !file) {
      return NextResponse.json(
        { error: 'Missing required fields: customerName, vendor, date, cardType, receipt' },
        { status: 400 }
      )
    }

    const arrayBuffer = await file.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)
    const filename = `${Date.now()}-${file.name}`

    const { webViewLink, id: driveFileId } = await uploadToDrive(buffer, filename, file.type)

    const submittedAt = new Date().toISOString()
    await appendToSheet([submittedAt, date, customerName, vendor, cardType, webViewLink, driveFileId])

    return NextResponse.json({ success: true, driveUrl: webViewLink })
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    console.error('[POST /api/receipts]', message)
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

export async function GET() {
  try {
    const rows = await getSheetRows()

    // Skip header row if present (detect by checking first cell value)
    const dataRows = rows.length > 0 && rows[0][0]?.toLowerCase() === 'submitted at'
      ? rows.slice(1)
      : rows

    const receipts = dataRows.map((row) => ({
      submittedAt: row[0] ?? '',
      receiptDate: row[1] ?? '',
      customerName: row[2] ?? '',
      vendor: row[3] ?? '',
      cardType: row[4] ?? '',
      imageUrl: row[5] ?? '',
      driveFileId: row[6] ?? '',
    }))

    return NextResponse.json({ receipts })
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    console.error('[GET /api/receipts]', message)
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

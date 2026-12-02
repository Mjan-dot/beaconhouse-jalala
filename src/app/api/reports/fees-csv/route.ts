import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/auth'
import { queryAll } from '@/lib/db'

export async function GET(req: NextRequest) {
  const authResult = await requireAuth(['admin', 'finance'])
  if (authResult instanceof NextResponse) return authResult

  try {
    const rows = queryAll<{
      invoice_number: string
      student_code: string
      student_name: string
      month: string
      year: number
      total_amount: number
      due_date: string
      status: string
    }>(`
      SELECT fi.invoice_number,
             st.student_id as student_code,
             st.first_name || ' ' || st.last_name as student_name,
             fi.month,
             fi.year,
             fi.total_amount,
             fi.due_date,
             fi.status
      FROM fee_invoices fi
      JOIN students st ON st.id = fi.student_id
      ORDER BY fi.due_date DESC
    `)

    let csv = 'Invoice Number,Student ID,Student Name,Month,Year,Amount (PKR),Due Date,Status\n'
    for (const r of rows) {
      csv += `"${r.invoice_number}","${r.student_code}","${r.student_name}","${r.month || ''}","${r.year || ''}","${r.total_amount}","${r.due_date}","${r.status}"\n`
    }

    return new NextResponse(csv, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="fee-invoices-report-${new Date().toISOString().split('T')[0]}.csv"`,
      },
    })
  } catch (error) {
    console.error('Fees CSV error:', error)
    return NextResponse.json({ error: 'Failed to generate fees CSV' }, { status: 500 })
  }
}

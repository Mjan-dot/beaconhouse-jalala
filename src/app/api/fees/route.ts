import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/auth'
import { queryAll, queryOne, execute, generateId } from '@/lib/db'
import { auditLog } from '@/lib/audit'

export async function GET(req: NextRequest) {
  const authResult = await requireAuth()
  if (authResult instanceof NextResponse) return authResult
  const user = authResult

  try {
    if (user.role === 'admin' || user.role === 'finance') {
      const invoices = queryAll(`
        SELECT fi.*, st.student_id as student_code, st.first_name || ' ' || st.last_name as student_name,
               c.name as class_name, sec.name as section_name,
               (SELECT receipt_number FROM fee_payments fp WHERE fp.invoice_id = fi.id LIMIT 1) as receipt_number
        FROM fee_invoices fi
        JOIN students st ON st.id = fi.student_id
        LEFT JOIN sections sec ON sec.id = st.section_id
        LEFT JOIN classes c ON c.id = sec.class_id
        ORDER BY fi.due_date DESC
      `)

      return NextResponse.json({ success: true, data: invoices })
    }

    if (user.role === 'student') {
      const student = queryOne<{ id: string }>('SELECT id FROM students WHERE user_id = ?', [user.id])
      if (!student) return NextResponse.json({ success: true, data: [] })

      const invoices = queryAll(
        `SELECT fi.*,
                (SELECT receipt_number FROM fee_payments fp WHERE fp.invoice_id = fi.id LIMIT 1) as receipt_number
         FROM fee_invoices fi
         WHERE fi.student_id = ?
         ORDER BY fi.due_date DESC`,
        [student.id]
      )

      return NextResponse.json({ success: true, data: invoices })
    }

    if (user.role === 'parent') {
      const parent = queryOne<{ id: string }>('SELECT id FROM parents WHERE user_id = ?', [user.id])
      if (!parent) return NextResponse.json({ success: true, data: [] })

      const children = queryAll<{ student_id: string }>(
        'SELECT student_id FROM parent_students WHERE parent_id = ?',
        [parent.id]
      )
      const childIds = children.map((c) => c.student_id)
      if (childIds.length === 0) return NextResponse.json({ success: true, data: [] })

      const invoices = queryAll(
        `SELECT fi.*, st.first_name || ' ' || st.last_name as student_name,
                (SELECT receipt_number FROM fee_payments fp WHERE fp.invoice_id = fi.id LIMIT 1) as receipt_number
         FROM fee_invoices fi
         JOIN students st ON st.id = fi.student_id
         WHERE fi.student_id IN (${childIds.map(() => '?').join(',')})
         ORDER BY fi.due_date DESC`,
        childIds
      )

      return NextResponse.json({ success: true, data: invoices })
    }

    return NextResponse.json({ success: true, data: [] })
  } catch (error) {
    console.error('Fetch fees error:', error)
    return NextResponse.json({ error: 'Failed to retrieve fee records' }, { status: 500 })
  }
}

// Payment simulation in clearly labeled Sandbox Mode
export async function POST(req: NextRequest) {
  const authResult = await requireAuth()
  if (authResult instanceof NextResponse) return authResult
  const user = authResult

  try {
    const { invoiceId, paymentMethod = 'sandbox' } = await req.json()

    if (!invoiceId) {
      return NextResponse.json({ error: 'Invoice ID is required' }, { status: 400 })
    }

    const invoice = queryOne<{ id: string; total_amount: number; status: string }>(
      'SELECT id, total_amount, status FROM fee_invoices WHERE id = ?',
      [invoiceId]
    )

    if (!invoice) {
      return NextResponse.json({ error: 'Invoice not found' }, { status: 404 })
    }

    if (invoice.status === 'paid') {
      return NextResponse.json({ error: 'This invoice has already been cleared.' }, { status: 400 })
    }

    const now = new Date()
    const nowIso = now.toISOString()
    const nowDate = now.toISOString().split('T')[0]
    const receiptNum = `RCP-${now.getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`

    const paymentId = generateId()
    execute(
      `INSERT INTO fee_payments (
        id, invoice_id, amount_paid, payment_method, payment_date, receipt_number, transaction_ref, recorded_by, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, 'DEMO-SANDBOX-TXN', ?, ?)`,
      [paymentId, invoice.id, invoice.total_amount, paymentMethod, nowDate, receiptNum, user.id, nowIso]
    )

    execute(
      `UPDATE fee_invoices SET status = 'paid', updated_at = ? WHERE id = ?`,
      [nowIso, invoice.id]
    )

    await auditLog({
      userId: user.id,
      action: 'FEE_PAYMENT',
      entity: 'INVOICE',
      entityId: invoice.id,
      newValues: { receipt: receiptNum, amount: invoice.total_amount, method: paymentMethod },
    })

    return NextResponse.json({
      success: true,
      receiptNumber: receiptNum,
      message: 'Payment recorded and invoice marked as PAID [Sandbox Mode].',
    })
  } catch (error) {
    console.error('Record payment error:', error)
    return NextResponse.json({ error: 'Failed to process fee payment' }, { status: 500 })
  }
}

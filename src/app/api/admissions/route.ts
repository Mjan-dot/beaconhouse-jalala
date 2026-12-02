import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/auth'
import { queryAll, queryOne, execute } from '@/lib/db'
import { auditLog } from '@/lib/audit'

export async function GET(req: NextRequest) {
  const authResult = await requireAuth(['admin', 'admissions'])
  if (authResult instanceof NextResponse) return authResult
  const user = authResult

  try {
    const { searchParams } = new URL(req.url)
    const status = searchParams.get('status')

    let sql = `SELECT * FROM admission_applications`
    const params: any[] = []

    if (status && status !== 'all') {
      sql += ` WHERE status = ?`
      params.push(status)
    }

    sql += ` ORDER BY created_at DESC LIMIT 50`
    const applications = queryAll(sql, params)
    return NextResponse.json({ success: true, data: applications })
  } catch (error) {
    console.error('Fetch admissions error:', error)
    return NextResponse.json({ error: 'Failed to retrieve applications' }, { status: 500 })
  }
}

export async function PATCH(req: NextRequest) {
  const authResult = await requireAuth(['admin', 'admissions'])
  if (authResult instanceof NextResponse) return authResult
  const user = authResult

  try {
    const { id, status, notes } = await req.json()

    if (!id || !status) {
      return NextResponse.json({ error: 'Application ID and status are required' }, { status: 400 })
    }

    const now = new Date().toISOString()
    execute(
      `UPDATE admission_applications
       SET status = ?, notes = ?, reviewed_by = ?, reviewed_at = ?, updated_at = ?
       WHERE id = ?`,
      [status, notes || null, user.id, now, now, id]
    )

    await auditLog({
      userId: user.id,
      action: 'UPDATE_ADMISSION_STATUS',
      entity: 'ADMISSION',
      entityId: id,
      newValues: { status, notes },
    })

    return NextResponse.json({ success: true, message: 'Application status updated successfully' })
  } catch (error) {
    console.error('Update admission status error:', error)
    return NextResponse.json({ error: 'Failed to update application status' }, { status: 500 })
  }
}

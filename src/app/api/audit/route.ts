import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/auth'
import { queryAll } from '@/lib/db'

export async function GET(req: NextRequest) {
  const authResult = await requireAuth('admin')
  if (authResult instanceof NextResponse) return authResult

  try {
    const logs = queryAll(`
      SELECT al.*, u.email as user_email
      FROM audit_logs al
      LEFT JOIN users u ON u.id = al.user_id
      ORDER BY al.created_at DESC
      LIMIT 100
    `)

    return NextResponse.json({ success: true, data: logs })
  } catch (error) {
    console.error('Audit fetch error:', error)
    return NextResponse.json({ error: 'Failed to retrieve audit log' }, { status: 500 })
  }
}

import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/auth'
import { queryAll, queryOne, execute, generateId } from '@/lib/db'
import { auditLog } from '@/lib/audit'

export async function GET(req: NextRequest) {
  const authResult = await requireAuth()
  if (authResult instanceof NextResponse) return authResult
  const user = authResult

  try {
    let sql = `SELECT * FROM announcements`
    const params: any[] = []

    if (user.role === 'student') {
      sql += ` WHERE is_published = 1 AND target_role IN ('all', 'student')`
    } else if (user.role === 'parent') {
      sql += ` WHERE is_published = 1 AND target_role IN ('all', 'parent')`
    } else if (user.role === 'teacher') {
      sql += ` WHERE is_published = 1 AND target_role IN ('all', 'teacher')`
    }

    sql += ` ORDER BY created_at DESC`
    const data = queryAll(sql, params)
    return NextResponse.json({ success: true, data })
  } catch (error) {
    console.error('Fetch announcements error:', error)
    return NextResponse.json({ error: 'Failed to retrieve announcements' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  const authResult = await requireAuth(['admin', 'teacher'])
  if (authResult instanceof NextResponse) return authResult
  const user = authResult

  try {
    const { title, content, targetRole = 'all', priority = 'normal' } = await req.json()

    if (!title || !content) {
      return NextResponse.json({ error: 'Title and content are required' }, { status: 400 })
    }

    const id = generateId()
    const now = new Date().toISOString()

    execute(
      `INSERT INTO announcements (id, title, content, target_role, priority, is_published, publish_date, created_by, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, 1, ?, ?, ?, ?)`,
      [id, title.trim(), content.trim(), targetRole, priority, now, user.id, now, now]
    )

    await auditLog({
      userId: user.id,
      action: 'CREATE_ANNOUNCEMENT',
      entity: 'ANNOUNCEMENT',
      entityId: id,
    })

    return NextResponse.json({ success: true, id, message: 'Announcement published successfully' })
  } catch (error) {
    console.error('Create announcement error:', error)
    return NextResponse.json({ error: 'Failed to publish announcement' }, { status: 500 })
  }
}

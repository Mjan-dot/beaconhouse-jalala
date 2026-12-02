import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/auth'
import { queryAll, queryOne, execute, generateId } from '@/lib/db'

export async function GET(req: NextRequest) {
  const authResult = await requireAuth()
  if (authResult instanceof NextResponse) return authResult
  const user = authResult

  try {
    const messages = queryAll(
      `SELECT m.*, u.email as sender_email,
              COALESCE(t.first_name || ' ' || t.last_name, p.first_name || ' ' || p.last_name, 'Administration') as sender_name
       FROM messages m
       JOIN users u ON u.id = m.from_user
       LEFT JOIN teachers t ON t.user_id = u.id
       LEFT JOIN parents p ON p.user_id = u.id
       WHERE m.to_user = ? OR m.from_user = ?
       ORDER BY m.created_at DESC LIMIT 50`,
      [user.id, user.id]
    )

    return NextResponse.json({ success: true, data: messages })
  } catch (error) {
    console.error('Fetch messages error:', error)
    return NextResponse.json({ error: 'Failed to retrieve messages' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  const authResult = await requireAuth()
  if (authResult instanceof NextResponse) return authResult
  const user = authResult

  try {
    const { recipientEmail, subject, body } = await req.json()

    if (!subject || !body) {
      return NextResponse.json({ error: 'Subject and message body are required' }, { status: 400 })
    }

    let recipientId = ''
    if (recipientEmail) {
      const target = queryOne<{ id: string }>('SELECT id FROM users WHERE lower(email) = ?', [
        recipientEmail.trim().toLowerCase(),
      ])
      if (target) recipientId = target.id
    }

    if (!recipientId) {
      // Default to admin user
      const admin = queryOne<{ id: string }>("SELECT id FROM users WHERE role = 'admin' LIMIT 1")
      recipientId = admin ? admin.id : user.id
    }

    const id = generateId()
    const now = new Date().toISOString()

    execute(
      `INSERT INTO messages (id, from_user, to_user, subject, body, is_read, created_at)
       VALUES (?, ?, ?, ?, ?, 0, ?)`,
      [id, user.id, recipientId, subject.trim(), body.trim(), now]
    )

    return NextResponse.json({ success: true, message: 'Message sent successfully' })
  } catch (error) {
    console.error('Send message error:', error)
    return NextResponse.json({ error: 'Failed to send message' }, { status: 500 })
  }
}

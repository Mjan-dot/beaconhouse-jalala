import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/auth'
import { queryOne, execute, generateId } from '@/lib/db'
import { auditLog } from '@/lib/audit'

export async function POST(req: NextRequest) {
  const authResult = await requireAuth(['teacher', 'admin'])
  if (authResult instanceof NextResponse) return authResult
  const user = authResult

  try {
    const { sectionId, subjectId, durationMinutes = 10 } = await req.json()

    if (!sectionId) {
      return NextResponse.json({ error: 'Section ID is required' }, { status: 400 })
    }

    const today = new Date().toISOString().split('T')[0]
    let teacherId = ''

    if (user.role === 'teacher') {
      const teacher = queryOne<{ id: string }>('SELECT id FROM teachers WHERE user_id = ?', [user.id])
      if (!teacher) return NextResponse.json({ error: 'Teacher record not found' }, { status: 404 })
      teacherId = teacher.id
    } else {
      const teacher = queryOne<{ id: string }>('SELECT id FROM teachers LIMIT 1')
      teacherId = teacher ? teacher.id : ''
    }

    // Generate random 6-digit code
    const code = Math.floor(100000 + Math.random() * 900000).toString()
    const expiresAt = new Date(Date.now() + durationMinutes * 60 * 1000).toISOString()

    // Find or create session for today
    let session = queryOne<{ id: string }>(
      'SELECT id FROM attendance_sessions WHERE section_id = ? AND date = ?',
      [sectionId, today]
    )

    let sessionId = session ? session.id : generateId()

    if (session) {
      execute(
        `UPDATE attendance_sessions SET qr_code = ?, qr_expires_at = ?, status = 'open' WHERE id = ?`,
        [code, expiresAt, session.id]
      )
    } else {
      execute(
        `INSERT INTO attendance_sessions (id, section_id, subject_id, teacher_id, date, qr_code, qr_expires_at, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, 'open')`,
        [sessionId, sectionId, subjectId || null, teacherId, today, code, expiresAt]
      )
    }

    await auditLog({
      userId: user.id,
      action: 'GENERATE_ATTENDANCE_CODE',
      entity: 'ATTENDANCE_SESSION',
      entityId: sessionId,
      newValues: { code, expiresAt },
    })

    return NextResponse.json({
      success: true,
      code,
      expiresAt,
      sessionId,
      message: `Verification code generated successfully. Valid for ${durationMinutes} minutes.`,
    })
  } catch (error) {
    console.error('Session code error:', error)
    return NextResponse.json({ error: 'Failed to generate attendance verification code' }, { status: 500 })
  }
}

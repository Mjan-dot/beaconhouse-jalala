import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/auth'
import { queryOne, execute, generateId } from '@/lib/db'
import { auditLog } from '@/lib/audit'

export async function POST(req: NextRequest) {
  const authResult = await requireAuth('student')
  if (authResult instanceof NextResponse) return authResult
  const user = authResult

  try {
    const { code } = await req.json()

    if (!code || typeof code !== 'string') {
      return NextResponse.json({ error: 'Please enter the 6-digit attendance code displayed by your instructor.' }, { status: 400 })
    }

    const cleanCode = code.trim()
    const student = queryOne<{ id: string; section_id: string }>(
      'SELECT id, section_id FROM students WHERE user_id = ?',
      [user.id]
    )

    if (!student || !student.section_id) {
      return NextResponse.json({ error: 'Student profile or class section not assigned.' }, { status: 404 })
    }

    const today = new Date().toISOString().split('T')[0]

    // Verify session
    const session = queryOne<{ id: string; qr_code: string; qr_expires_at: string; status: string }>(
      `SELECT id, qr_code, qr_expires_at, status
       FROM attendance_sessions
       WHERE section_id = ? AND date = ? AND status = 'open'`,
      [student.section_id, today]
    )

    if (!session || !session.qr_code) {
      return NextResponse.json(
        { error: 'No active check-in session found for your class today. Please notify your teacher.' },
        { status: 404 }
      )
    }

    // Check expiration
    if (session.qr_expires_at) {
      const expiresAt = new Date(session.qr_expires_at)
      if (new Date() > expiresAt) {
        return NextResponse.json(
          { error: 'The attendance check-in code has expired. Please ask your instructor for an updated code.' },
          { status: 400 }
        )
      }
    }

    // Check code match
    if (session.qr_code !== cleanCode) {
      return NextResponse.json(
        { error: 'Invalid attendance verification code. Please check the code and try again.' },
        { status: 400 }
      )
    }

    // Check duplicate check-in (Replay prevention)
    const existing = queryOne<{ id: string; status: string }>(
      'SELECT id, status FROM attendance_records WHERE session_id = ? AND student_id = ?',
      [session.id, student.id]
    )

    const now = new Date()
    const checkInTime = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })

    if (existing) {
      if (existing.status === 'present') {
        return NextResponse.json({
          success: true,
          message: 'You have already checked in for today’s session.',
          alreadyCheckedIn: true,
        })
      }
      // Update from absent/late to present
      execute(
        `UPDATE attendance_records SET status = 'present', check_in_time = ? WHERE id = ?`,
        [checkInTime, existing.id]
      )
    } else {
      const recId = generateId()
      execute(
        `INSERT INTO attendance_records (id, session_id, student_id, status, check_in_time)
         VALUES (?, ?, ?, 'present', ?)`,
        [recId, session.id, student.id, checkInTime]
      )
    }

    await auditLog({
      userId: user.id,
      action: 'STUDENT_CHECK_IN',
      entity: 'ATTENDANCE_RECORD',
      entityId: session.id,
      newValues: { studentId: student.id, checkInTime },
    })

    return NextResponse.json({
      success: true,
      message: `Verified! Your attendance has been recorded at ${checkInTime}.`,
      checkInTime,
    })
  } catch (error) {
    console.error('Check-in error:', error)
    return NextResponse.json({ error: 'Failed to complete attendance check-in' }, { status: 500 })
  }
}

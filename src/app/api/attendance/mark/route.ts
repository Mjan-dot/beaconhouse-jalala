// src/app/api/attendance/mark/route.ts — Mark Attendance
import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/auth'
import { queryOne, queryAll, execute, transaction } from '@/lib/db'
import { auditLog } from '@/lib/audit'
import { generateId } from '@/lib/auth'

interface AttendanceRecord {
  studentId: string
  status: 'present' | 'absent' | 'late' | 'excused'
  notes?: string
}

interface MarkBody {
  sectionId: string
  date: string
  subjectId?: string
  records: AttendanceRecord[]
}

const EDIT_WINDOW_HOURS = 4 // teachers can amend within 4 hours

export async function POST(req: NextRequest) {
  const authResult = await requireAuth(['teacher', 'admin'])
  if (authResult instanceof NextResponse) return authResult
  const user = authResult

  let body: MarkBody
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  const { sectionId, date, subjectId, records } = body

  if (!sectionId || !date || !Array.isArray(records) || records.length === 0) {
    return NextResponse.json({ error: 'sectionId, date, and records are required' }, { status: 400 })
  }

  // Validate date format
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return NextResponse.json({ error: 'Date must be YYYY-MM-DD' }, { status: 400 })
  }

  // Don't allow future dates
  const today = new Date().toISOString().split('T')[0]
  if (date > today) {
    return NextResponse.json({ error: 'Cannot mark attendance for a future date' }, { status: 400 })
  }

  try {
    // ── Resolve teacher profile ────────────────────────────────────
    let teacherId: string
    if (user.role === 'teacher') {
      const teacher = queryOne<{ id: string }>(
        'SELECT id FROM teachers WHERE user_id = ?',
        [user.id]
      )
      if (!teacher) return NextResponse.json({ error: 'Teacher profile not found' }, { status: 404 })
      teacherId = teacher.id

      // Verify assignment
      if (subjectId) {
        const assigned = queryOne(
          `SELECT id FROM teaching_assignments
           WHERE teacher_id = ? AND section_id = ? AND subject_id = ?`,
          [teacherId, sectionId, subjectId]
        )
        if (!assigned) {
          return NextResponse.json({ error: 'Not assigned to this section/subject' }, { status: 403 })
        }
      } else {
        const assigned = queryOne(
          `SELECT id FROM teaching_assignments WHERE teacher_id = ? AND section_id = ?`,
          [teacherId, sectionId]
        )
        if (!assigned) {
          return NextResponse.json({ error: 'Not assigned to this section' }, { status: 403 })
        }
      }
    } else {
      // Admin can mark for any teacher; use a sentinel admin teacher id
      const teacher = queryOne<{ id: string }>(
        'SELECT id FROM teachers WHERE user_id = ?',
        [user.id]
      )
      teacherId = teacher?.id ?? user.id
    }

    // ── Verify all students belong to section ─────────────────────
    const sectionStudents = queryAll<{ id: string }>(
      `SELECT id FROM students WHERE section_id = ? AND enrollment_status = 'active'`,
      [sectionId]
    )
    const validStudentIds = new Set(sectionStudents.map((s) => s.id))

    for (const r of records) {
      if (!validStudentIds.has(r.studentId)) {
        return NextResponse.json(
          { error: `Student ${r.studentId} does not belong to section ${sectionId}` },
          { status: 400 }
        )
      }
    }

    // ── Upsert session + records in a transaction ─────────────────
    const result = transaction(() => {
      // Get or create session
      let session = queryOne<{ id: string; created_at: string; status: string }>(
        `SELECT id, created_at, status FROM attendance_sessions
         WHERE section_id = ? AND date = ? AND teacher_id = ?${subjectId ? ' AND subject_id = ?' : ''}`,
        subjectId ? [sectionId, date, teacherId, subjectId] : [sectionId, date, teacherId]
      )

      let sessionId: string
      if (!session) {
        sessionId = generateId()
        execute(
          `INSERT INTO attendance_sessions (id, section_id, subject_id, teacher_id, date, status, created_at)
           VALUES (?, ?, ?, ?, ?, 'open', ?)`,
          [sessionId, sectionId, subjectId ?? null, teacherId, date, new Date().toISOString()]
        )
      } else {
        sessionId = session.id
        // Check edit window
        if (session.status === 'closed') {
          const createdAt = new Date(session.created_at)
          const hoursElapsed = (Date.now() - createdAt.getTime()) / 3600000
          if (hoursElapsed > EDIT_WINDOW_HOURS) {
            throw new Error(`Session is closed and edit window (${EDIT_WINDOW_HOURS}h) has passed`)
          }
        }
      }

      let savedCount = 0
      const now = new Date().toISOString()
      const absentLateStudentIds: string[] = []

      for (const record of records) {
        const existing = queryOne<{ id: string }>(
          'SELECT id FROM attendance_records WHERE session_id = ? AND student_id = ?',
          [sessionId, record.studentId]
        )

        if (existing) {
          execute(
            `UPDATE attendance_records
             SET status = ?, notes = ?, corrected_by = ?, corrected_at = ?
             WHERE session_id = ? AND student_id = ?`,
            [
              record.status,
              record.notes ?? null,
              user.id,
              now,
              sessionId,
              record.studentId,
            ]
          )
        } else {
          execute(
            `INSERT INTO attendance_records (id, session_id, student_id, status, notes, check_in_time, created_at)
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [
              generateId(),
              sessionId,
              record.studentId,
              record.status,
              record.notes ?? null,
              record.status === 'present' ? now : null,
              now,
            ]
          )
        }
        savedCount++

        if (record.status === 'absent' || record.status === 'late') {
          absentLateStudentIds.push(record.studentId)
        }
      }

      return { sessionId, savedCount, absentLateStudentIds }
    })

    // ── Notify parents of absent/late students ────────────────────
    for (const studentId of result.absentLateStudentIds) {
      const parentLinks = queryAll<{ parent_user_id: string; parent_name: string; student_name: string }>(
        `SELECT
           u.id AS parent_user_id,
           p.first_name || ' ' || p.last_name AS parent_name,
           st.first_name || ' ' || st.last_name AS student_name
         FROM parent_students ps
         JOIN parents p ON p.id = ps.parent_id
         JOIN users u ON u.id = p.user_id
         JOIN students st ON st.id = ps.student_id
         WHERE ps.student_id = ?`,
        [studentId]
      )

      const statusRecord = records.find((r) => r.studentId === studentId)

      for (const link of parentLinks) {
        try {
          execute(
            `INSERT INTO notifications (id, user_id, title, message, type, created_at)
             VALUES (?, ?, ?, ?, 'attendance', ?)`,
            [
              generateId(),
              link.parent_user_id,
              `Attendance Alert — ${link.student_name}`,
              `${link.student_name} was marked as ${statusRecord?.status} on ${date}.`,
              new Date().toISOString(),
            ]
          )
        } catch {
          // Non-critical
        }
      }
    }

    // ── Audit log ─────────────────────────────────────────────────
    await auditLog({
      userId: user.id,
      action: 'MARK_ATTENDANCE',
      entity: 'attendance_sessions',
      entityId: result.sessionId,
      newValues: { sectionId, date, subjectId, recordCount: result.savedCount },
      ipAddress: req.headers.get('x-forwarded-for') ?? undefined,
      userAgent: req.headers.get('user-agent') ?? undefined,
    })

    return NextResponse.json({
      success: true,
      sessionId: result.sessionId,
      recordCount: result.savedCount,
    })
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Internal server error'
    console.error('[POST /api/attendance/mark]', err)
    if (msg.includes('edit window') || msg.includes('Session is closed')) {
      return NextResponse.json({ error: msg }, { status: 409 })
    }
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// src/app/api/attendance/route.ts — Attendance CRUD API
import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/auth'
import { queryAll, queryOne } from '@/lib/db'

export async function GET(req: NextRequest) {
  const authResult = await requireAuth()
  if (authResult instanceof NextResponse) return authResult
  const user = authResult

  const { searchParams } = new URL(req.url)
  const sectionId = searchParams.get('section_id')
  const date = searchParams.get('date')
  let studentId = searchParams.get('student_id')
  const summary = searchParams.get('summary')

  try {
    // ── If student or parent without explicit student_id, auto-resolve ──
    if (!studentId && user.role === 'student') {
      const self = queryOne<{ id: string }>('SELECT id FROM students WHERE user_id = ?', [user.id])
      if (self) studentId = self.id
    } else if (!studentId && user.role === 'parent') {
      const parent = queryOne<{ id: string }>('SELECT id FROM parents WHERE user_id = ?', [user.id])
      if (parent) {
        const link = queryOne<{ student_id: string }>(
          'SELECT student_id FROM parent_students WHERE parent_id = ? LIMIT 1',
          [parent.id]
        )
        if (link) studentId = link.student_id
      }
    }

    // ── Today's summary or section list (admin & teacher) ─────────────
    if (summary === 'true' || (!sectionId && !studentId && ['admin', 'teacher'].includes(user.role))) {
      const today = new Date().toISOString().split('T')[0]
      let rows: any[] = []

      if (user.role === 'admin') {
        rows = queryAll(
          `SELECT
             s.id AS section_id,
             s.name AS section_name,
             c.name AS class_name,
             COUNT(DISTINCT st.id) AS total,
             SUM(CASE WHEN ar.status = 'present'  THEN 1 ELSE 0 END) AS present,
             SUM(CASE WHEN ar.status = 'absent'   THEN 1 ELSE 0 END) AS absent,
             SUM(CASE WHEN ar.status = 'late'     THEN 1 ELSE 0 END) AS late,
             SUM(CASE WHEN ar.status = 'excused'  THEN 1 ELSE 0 END) AS excused
           FROM sections s
           JOIN classes c ON c.id = s.class_id
           LEFT JOIN students st ON st.section_id = s.id AND st.enrollment_status = 'active'
           LEFT JOIN attendance_sessions asn ON asn.section_id = s.id AND asn.date = ?
           LEFT JOIN attendance_records ar ON ar.session_id = asn.id AND ar.student_id = st.id
           GROUP BY s.id, s.name, c.name
           ORDER BY c.name, s.name`,
          [today]
        )
      } else {
        // Teacher assigned sections
        const teacher = queryOne<{ id: string }>('SELECT id FROM teachers WHERE user_id = ?', [user.id])
        if (teacher) {
          rows = queryAll(
            `SELECT DISTINCT
               s.id AS section_id,
               s.name AS section_name,
               c.name AS class_name,
               COUNT(DISTINCT st.id) AS total,
               SUM(CASE WHEN ar.status = 'present'  THEN 1 ELSE 0 END) AS present,
               SUM(CASE WHEN ar.status = 'absent'   THEN 1 ELSE 0 END) AS absent,
               SUM(CASE WHEN ar.status = 'late'     THEN 1 ELSE 0 END) AS late,
               SUM(CASE WHEN ar.status = 'excused'  THEN 1 ELSE 0 END) AS excused
             FROM teaching_assignments ta
             JOIN sections s ON s.id = ta.section_id
             JOIN classes c ON c.id = s.class_id
             LEFT JOIN students st ON st.section_id = s.id AND st.enrollment_status = 'active'
             LEFT JOIN attendance_sessions asn ON asn.section_id = s.id AND asn.date = ?
             LEFT JOIN attendance_records ar ON ar.session_id = asn.id AND ar.student_id = st.id
             WHERE ta.teacher_id = ?
             GROUP BY s.id, s.name, c.name
             ORDER BY c.name, s.name`,
            [today, teacher.id]
          )
        }
      }

      const totalStudents = rows.reduce((a, r) => a + (r.total || 0), 0)
      const totalPresent = rows.reduce((a, r) => a + (r.present || 0), 0)

      return NextResponse.json({
        success: true,
        data: {
          date: today,
          sections: rows,
          overall: {
            total: totalStudents,
            present: totalPresent,
            percentage: totalStudents > 0 ? Math.round((totalPresent / totalStudents) * 100) : 0,
          },
        },
      })
    }

    // ── Section attendance for a given date (teacher/admin) ───────
    if (sectionId && date) {
      if (!['admin', 'teacher'].includes(user.role)) {
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
      }

      // If teacher, verify assignment
      if (user.role === 'teacher') {
        const teacher = queryOne<{ id: string }>(
          'SELECT id FROM teachers WHERE user_id = ?',
          [user.id]
        )
        if (!teacher) return NextResponse.json({ error: 'Teacher profile not found' }, { status: 404 })

        const assigned = queryOne(
          `SELECT id FROM teaching_assignments
           WHERE teacher_id = ? AND section_id = ?`,
          [teacher.id, sectionId]
        )
        if (!assigned) return NextResponse.json({ error: 'Not assigned to this section' }, { status: 403 })
      }

      const session = queryOne<{
        id: string
        date: string
        status: string
        subject_id: string | null
      }>(
        'SELECT id, date, status, subject_id FROM attendance_sessions WHERE section_id = ? AND date = ?',
        [sectionId, date]
      )

      const records = session
        ? queryAll<{
            student_id: string
            student_name: string
            roll_no: string
            status: string
            notes: string | null
            check_in_time: string | null
          }>(
            `SELECT
               ar.student_id,
               st.first_name || ' ' || st.last_name AS student_name,
               st.student_id AS roll_no,
               ar.status,
               ar.notes,
               ar.check_in_time
             FROM attendance_records ar
             JOIN students st ON st.id = ar.student_id
             WHERE ar.session_id = ?
             ORDER BY st.first_name`,
            [session.id]
          )
        : []

      // Also load all students in section
      const students = queryAll<{
        id: string
        name: string
        roll_no: string
      }>(
        `SELECT
           s.id,
           s.first_name || ' ' || s.last_name AS name,
           s.student_id AS roll_no
         FROM students s
         WHERE s.section_id = ? AND s.enrollment_status = 'active'
         ORDER BY s.first_name`,
        [sectionId]
      )

      return NextResponse.json({
        success: true,
        data: { session, records, students },
      })
    }

    // ── Student attendance history ─────────────────────────────────
    if (studentId) {
      // Students can only see their own; parents see their children's; admin/teacher see all
      if (user.role === 'student') {
        const self = queryOne<{ id: string }>(
          'SELECT id FROM students WHERE user_id = ?',
          [user.id]
        )
        if (!self || self.id !== studentId) {
          return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
        }
      } else if (user.role === 'parent') {
        const parent = queryOne<{ id: string }>(
          'SELECT id FROM parents WHERE user_id = ?',
          [user.id]
        )
        if (!parent) return NextResponse.json({ error: 'Parent not found' }, { status: 404 })

        const link = queryOne(
          'SELECT id FROM parent_students WHERE parent_id = ? AND student_id = ?',
          [parent.id, studentId]
        )
        if (!link) return NextResponse.json({ error: 'Not your child' }, { status: 403 })
      } else if (!['admin', 'teacher'].includes(user.role)) {
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
      }

      const records = queryAll<{
        date: string
        subject_name: string | null
        section_name: string
        status: string
        notes: string | null
        check_in_time: string | null
      }>(
        `SELECT
           asn.date,
           sub.name AS subject_name,
           sec.name AS section_name,
           ar.status,
           ar.notes,
           ar.check_in_time
         FROM attendance_records ar
         JOIN attendance_sessions asn ON asn.id = ar.session_id
         LEFT JOIN subjects sub ON sub.id = asn.subject_id
         JOIN sections sec ON sec.id = asn.section_id
         WHERE ar.student_id = ?
         ORDER BY asn.date DESC`,
        [studentId]
      )

      // Monthly summary
      const monthly = queryAll<{ month: string; total: number; present: number }>(
        `SELECT
           strftime('%Y-%m', asn.date) AS month,
           COUNT(*) AS total,
           SUM(CASE WHEN ar.status IN ('present','late') THEN 1 ELSE 0 END) AS present
         FROM attendance_records ar
         JOIN attendance_sessions asn ON asn.id = ar.session_id
         WHERE ar.student_id = ?
         GROUP BY month
         ORDER BY month DESC`,
        [studentId]
      )

      const presentCount = records.filter((r) => r.status === 'present' || r.status === 'late').length
      const totalSessions = records.length
      const percentage = totalSessions > 0 ? Math.round((presentCount / totalSessions) * 100) : 100

      return NextResponse.json({
        success: true,
        data: {
          records,
          history: records,
          monthly,
          presentCount,
          totalSessions,
          percentage,
        },
      })
    }

    return NextResponse.json({ error: 'Missing required query parameters' }, { status: 400 })
  } catch (err) {
    console.error('[GET /api/attendance]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

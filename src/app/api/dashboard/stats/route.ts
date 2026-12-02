import { NextResponse } from 'next/server'
import { getSessionUser } from '@/lib/auth'
import { queryOne, queryAll } from '@/lib/db'

export async function GET() {
  try {
    const user = await getSessionUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Role-specific stats
    if (user.role === 'admin' || user.role === 'finance' || user.role === 'admissions') {
      const studentCount = queryOne<{ count: number }>(`SELECT COUNT(*) as count FROM students WHERE enrollment_status = 'active'`)
      const teacherCount = queryOne<{ count: number }>(`SELECT COUNT(*) as count FROM teachers WHERE status = 'active'`)
      const pendingApps = queryOne<{ count: number }>(`SELECT COUNT(*) as count FROM admission_applications WHERE status = 'received'`)
      
      const feeStats = queryOne<{ total: number; paid: number }>(`
        SELECT 
          SUM(total_amount) as total,
          SUM(CASE WHEN status = 'paid' THEN total_amount ELSE 0 END) as paid
        FROM fee_invoices
      `)

      const recentAudit = queryAll(`
        SELECT action, entity, created_at
        FROM audit_logs
        ORDER BY created_at DESC
        LIMIT 5
      `)

      const announcements = queryAll(`
        SELECT id, title, content, priority, created_at
        FROM announcements
        ORDER BY created_at DESC
        LIMIT 4
      `)

      return NextResponse.json({
        role: user.role,
        stats: {
          students: studentCount?.count || 0,
          teachers: teacherCount?.count || 0,
          pendingApplications: pendingApps?.count || 0,
          totalRevenue: feeStats?.total || 0,
          collectedRevenue: feeStats?.paid || 0,
        },
        recentAudit,
        announcements,
      })
    }

    if (user.role === 'teacher') {
      const teacher = queryOne<{ id: string }>('SELECT id FROM teachers WHERE user_id = ?', [user.id])
      const classCount = teacher
        ? queryOne<{ count: number }>(
            `SELECT COUNT(DISTINCT section_id) as count FROM teaching_assignments WHERE teacher_id = ?`,
            [teacher.id]
          )?.count || 0
        : 0

      const assignmentCount = teacher
        ? queryOne<{ count: number }>(
            `SELECT COUNT(*) as count FROM assignments WHERE teacher_id = ?`,
            [teacher.id]
          )?.count || 0
        : 0

      const announcements = queryAll(`
        SELECT id, title, content, priority, created_at
        FROM announcements
        WHERE target_role IN ('all', 'teacher')
        ORDER BY created_at DESC
        LIMIT 4
      `)

      return NextResponse.json({
        role: user.role,
        stats: {
          classes: classCount,
          assignments: assignmentCount,
        },
        announcements,
      })
    }

    if (user.role === 'student') {
      const student = queryOne<{ id: string; section_id: string }>(
        'SELECT id, section_id FROM students WHERE user_id = ?',
        [user.id]
      )

      let attendancePct = 0
      if (student) {
        const total = queryOne<{ count: number }>(
          `SELECT COUNT(*) as count FROM attendance_records WHERE student_id = ?`,
          [student.id]
        )?.count || 0
        const present = queryOne<{ count: number }>(
          `SELECT COUNT(*) as count FROM attendance_records WHERE student_id = ? AND status = 'present'`,
          [student.id]
        )?.count || 0
        attendancePct = total > 0 ? Math.round((present / total) * 100) : 100
      }

      const pendingAssignments = student
        ? queryOne<{ count: number }>(
            `SELECT COUNT(*) as count FROM assignments WHERE section_id = ? AND status = 'published'`,
            [student.section_id]
          )?.count || 0
        : 0

      const announcements = queryAll(`
        SELECT id, title, content, priority, created_at
        FROM announcements
        WHERE target_role IN ('all', 'student')
        ORDER BY created_at DESC
        LIMIT 4
      `)

      return NextResponse.json({
        role: user.role,
        stats: {
          attendancePercentage: attendancePct,
          pendingAssignments,
        },
        announcements,
      })
    }

    // Default for parent or others
    const announcements = queryAll(`
      SELECT id, title, content, priority, created_at
      FROM announcements
      WHERE target_role IN ('all', 'parent')
      ORDER BY created_at DESC
      LIMIT 4
    `)

    return NextResponse.json({
      role: user.role,
      stats: {},
      announcements,
    })
  } catch (error) {
    console.error('Dashboard stats API error:', error)
    return NextResponse.json({ error: 'Failed to retrieve stats' }, { status: 500 })
  }
}

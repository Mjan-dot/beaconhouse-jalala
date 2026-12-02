import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/auth'
import { queryAll, queryOne, execute, generateId } from '@/lib/db'
import { auditLog } from '@/lib/audit'

export async function GET(req: NextRequest) {
  const authResult = await requireAuth()
  if (authResult instanceof NextResponse) return authResult
  const user = authResult

  try {
    if (user.role === 'admin') {
      const assignments = queryAll(`
        SELECT a.*, s.name as subject_name, sec.name as section_name, c.name as class_name,
               t.first_name || ' ' || t.last_name as teacher_name,
               (SELECT COUNT(*) FROM submissions sub WHERE sub.assignment_id = a.id) as submission_count
        FROM assignments a
        JOIN subjects s ON s.id = a.subject_id
        JOIN sections sec ON sec.id = a.section_id
        JOIN classes c ON c.id = sec.class_id
        JOIN teachers t ON t.id = a.teacher_id
        ORDER BY a.created_at DESC
      `)
      return NextResponse.json({ success: true, data: assignments })
    }

    if (user.role === 'teacher') {
      const teacher = queryOne<{ id: string }>('SELECT id FROM teachers WHERE user_id = ?', [user.id])
      if (!teacher) return NextResponse.json({ success: true, data: [] })

      const assignments = queryAll(
        `SELECT a.*, s.name as subject_name, sec.name as section_name, c.name as class_name,
                (SELECT COUNT(*) FROM submissions sub WHERE sub.assignment_id = a.id) as submission_count
         FROM assignments a
         JOIN subjects s ON s.id = a.subject_id
         JOIN sections sec ON sec.id = a.section_id
         JOIN classes c ON c.id = sec.class_id
         WHERE a.teacher_id = ?
         ORDER BY a.created_at DESC`,
        [teacher.id]
      )
      return NextResponse.json({ success: true, data: assignments })
    }

    if (user.role === 'student') {
      const student = queryOne<{ id: string; section_id: string }>(
        'SELECT id, section_id FROM students WHERE user_id = ?',
        [user.id]
      )
      if (!student) return NextResponse.json({ success: true, data: [] })

      const assignments = queryAll(
        `SELECT a.*, s.name as subject_name, t.first_name || ' ' || t.last_name as teacher_name,
                sub.id as submission_id, sub.status as submission_status, sub.marks_obtained, sub.submitted_at
         FROM assignments a
         JOIN subjects s ON s.id = a.subject_id
         JOIN teachers t ON t.id = a.teacher_id
         LEFT JOIN submissions sub ON sub.assignment_id = a.id AND sub.student_id = ?
         WHERE a.section_id = ? AND a.status = 'published'
         ORDER BY a.due_date ASC`,
        [student.id, student.section_id]
      )
      return NextResponse.json({ success: true, data: assignments })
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

      const assignments = queryAll(
        `SELECT a.*, s.name as subject_name, st.first_name || ' ' || st.last_name as student_name,
                sub.status as submission_status, sub.marks_obtained
         FROM assignments a
         JOIN subjects s ON s.id = a.subject_id
         JOIN students st ON st.section_id = a.section_id
         LEFT JOIN submissions sub ON sub.assignment_id = a.id AND sub.student_id = st.id
         WHERE st.id IN (${childIds.map(() => '?').join(',')}) AND a.status = 'published'
         ORDER BY a.due_date ASC`,
        childIds
      )
      return NextResponse.json({ success: true, data: assignments })
    }

    return NextResponse.json({ success: true, data: [] })
  } catch (error) {
    console.error('Fetch assignments error:', error)
    return NextResponse.json({ error: 'Failed to fetch assignments' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  const authResult = await requireAuth(['teacher', 'admin'])
  if (authResult instanceof NextResponse) return authResult
  const user = authResult

  try {
    const { sectionId, subjectId, title, description, dueDate, maxMarks, allowLate } = await req.json()

    if (!sectionId || !subjectId || !title || !dueDate) {
      return NextResponse.json({ error: 'Section, subject, title, and due date are required' }, { status: 400 })
    }

    let teacherId = ''
    if (user.role === 'teacher') {
      const teacher = queryOne<{ id: string }>('SELECT id FROM teachers WHERE user_id = ?', [user.id])
      if (!teacher) return NextResponse.json({ error: 'Teacher record not found' }, { status: 404 })
      teacherId = teacher.id
    } else {
      // Admin: assign to first teacher or creator
      const teacher = queryOne<{ id: string }>('SELECT id FROM teachers LIMIT 1')
      teacherId = teacher ? teacher.id : ''
    }

    const id = generateId()
    const now = new Date().toISOString()

    execute(
      `INSERT INTO assignments (
        id, teacher_id, section_id, subject_id, title, description, due_date, max_marks, allow_late, status, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'published', ?, ?)`,
      [
        id,
        teacherId,
        sectionId,
        subjectId,
        title.trim(),
        description?.trim() || null,
        dueDate,
        maxMarks || 100,
        allowLate ? 1 : 0,
        now,
        now,
      ]
    )

    await auditLog({
      userId: user.id,
      action: 'CREATE_ASSIGNMENT',
      entity: 'ASSIGNMENT',
      entityId: id,
    })

    return NextResponse.json({ success: true, id })
  } catch (error) {
    console.error('Create assignment error:', error)
    return NextResponse.json({ error: 'Failed to create assignment' }, { status: 500 })
  }
}

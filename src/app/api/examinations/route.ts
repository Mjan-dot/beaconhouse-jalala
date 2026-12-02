import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/auth'
import { queryAll, queryOne } from '@/lib/db'

export async function GET(req: NextRequest) {
  const authResult = await requireAuth()
  if (authResult instanceof NextResponse) return authResult
  const user = authResult

  try {
    const { searchParams } = new URL(req.url)
    const examId = searchParams.get('exam_id')

    if (user.role === 'student') {
      const student = queryOne<{ id: string }>('SELECT id FROM students WHERE user_id = ?', [user.id])
      if (!student) return NextResponse.json({ success: true, data: [] })

      const marks = queryAll(
        `SELECT m.marks_obtained, m.grade, m.remarks, s.name as subject_name,
                es.max_marks, es.passing_marks, es.exam_date, e.name as exam_name
         FROM marks m
         JOIN exam_subjects es ON es.id = m.exam_subject_id
         JOIN examinations e ON e.id = es.exam_id
         JOIN subjects s ON s.id = es.subject_id
         WHERE m.student_id = ? AND m.is_published = 1
         ORDER BY es.exam_date DESC`,
        [student.id]
      )

      return NextResponse.json({ success: true, data: marks })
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

      const marks = queryAll(
        `SELECT m.marks_obtained, m.grade, m.remarks, s.name as subject_name,
                st.first_name || ' ' || st.last_name as student_name,
                es.max_marks, es.passing_marks, e.name as exam_name
         FROM marks m
         JOIN exam_subjects es ON es.id = m.exam_subject_id
         JOIN examinations e ON e.id = es.exam_id
         JOIN subjects s ON s.id = es.subject_id
         JOIN students st ON st.id = m.student_id
         WHERE m.student_id IN (${childIds.map(() => '?').join(',')}) AND m.is_published = 1`,
        childIds
      )

      return NextResponse.json({ success: true, data: marks })
    }

    // Admin & Teacher: return all exams and scheduled subjects
    const exams = queryAll(`
      SELECT e.*, t.name as term_name, ay.name as academic_year_name,
             (SELECT COUNT(*) FROM exam_subjects es WHERE es.exam_id = e.id) as subjects_count
      FROM examinations e
      JOIN terms t ON t.id = e.term_id
      JOIN academic_years ay ON ay.id = e.academic_year_id
      ORDER BY e.start_date DESC
    `)

    return NextResponse.json({ success: true, data: exams })
  } catch (error) {
    console.error('Fetch examinations error:', error)
    return NextResponse.json({ error: 'Failed to retrieve examinations' }, { status: 500 })
  }
}

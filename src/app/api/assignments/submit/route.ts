import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/auth'
import { queryOne, execute, generateId } from '@/lib/db'
import { auditLog } from '@/lib/audit'

export async function POST(req: NextRequest) {
  const authResult = await requireAuth('student')
  if (authResult instanceof NextResponse) return authResult
  const user = authResult

  try {
    const { assignmentId, content } = await req.json()

    if (!assignmentId || !content) {
      return NextResponse.json({ error: 'Assignment ID and content are required' }, { status: 400 })
    }

    const student = queryOne<{ id: string }>('SELECT id FROM students WHERE user_id = ?', [user.id])
    if (!student) return NextResponse.json({ error: 'Student record not found' }, { status: 404 })

    const assignment = queryOne<{ due_date: string; allow_late: number }>(
      'SELECT due_date, allow_late FROM assignments WHERE id = ?',
      [assignmentId]
    )
    if (!assignment) return NextResponse.json({ error: 'Assignment not found' }, { status: 404 })

    const now = new Date()
    const dueDate = new Date(assignment.due_date)
    const isLate = now > dueDate

    if (isLate && assignment.allow_late === 0) {
      return NextResponse.json({ error: 'The deadline for this assignment has passed and late submissions are not allowed.' }, { status: 400 })
    }

    // Check if duplicate submission
    const existing = queryOne<{ id: string }>('SELECT id FROM submissions WHERE assignment_id = ? AND student_id = ?', [
      assignmentId,
      student.id,
    ])

    const nowIso = now.toISOString()

    if (existing) {
      execute(
        `UPDATE submissions SET content = ?, submitted_at = ?, is_late = ?, status = 'submitted' WHERE id = ?`,
        [content.trim(), nowIso, isLate ? 1 : 0, existing.id]
      )
      return NextResponse.json({ success: true, message: 'Submission updated successfully' })
    } else {
      const subId = generateId()
      execute(
        `INSERT INTO submissions (id, assignment_id, student_id, submitted_at, is_late, content, status, created_at)
         VALUES (?, ?, ?, ?, ?, ?, 'submitted', ?)`,
        [subId, assignmentId, student.id, nowIso, isLate ? 1 : 0, content.trim(), nowIso]
      )

      await auditLog({
        userId: user.id,
        action: 'SUBMIT_ASSIGNMENT',
        entity: 'SUBMISSION',
        entityId: subId,
      })

      return NextResponse.json({ success: true, message: 'Assignment submitted successfully' })
    }
  } catch (error) {
    console.error('Submit assignment error:', error)
    return NextResponse.json({ error: 'Failed to record assignment submission' }, { status: 500 })
  }
}

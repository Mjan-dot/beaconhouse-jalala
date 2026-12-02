import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/auth'
import { queryAll, queryOne } from '@/lib/db'

export async function GET(req: NextRequest) {
  const authResult = await requireAuth()
  if (authResult instanceof NextResponse) return authResult
  const user = authResult

  try {
    const { searchParams } = new URL(req.url)
    const sectionId = searchParams.get('section_id')

    if (user.role === 'student') {
      const student = queryOne<{ section_id: string }>(
        'SELECT section_id FROM students WHERE user_id = ?',
        [user.id]
      )
      const sec = student ? student.section_id : sectionId

      const slots = queryAll(
        `SELECT ts.*, s.name as subject_name, s.code as subject_code,
                r.name as room_name, t.first_name || ' ' || t.last_name as teacher_name
         FROM timetable_slots ts
         JOIN subjects s ON s.id = ts.subject_id
         LEFT JOIN rooms r ON r.id = ts.room_id
         JOIN teachers t ON t.id = ts.teacher_id
         WHERE ts.section_id = ?
         ORDER BY ts.day_of_week ASC, ts.start_time ASC`,
        [sec]
      )
      return NextResponse.json({ success: true, data: slots })
    }

    if (user.role === 'teacher') {
      const teacher = queryOne<{ id: string }>('SELECT id FROM teachers WHERE user_id = ?', [user.id])
      if (!teacher) return NextResponse.json({ success: true, data: [] })

      const slots = queryAll(
        `SELECT ts.*, s.name as subject_name, s.code as subject_code,
                r.name as room_name, sec.name as section_name, c.name as class_name
         FROM timetable_slots ts
         JOIN subjects s ON s.id = ts.subject_id
         JOIN sections sec ON sec.id = ts.section_id
         JOIN classes c ON c.id = sec.class_id
         LEFT JOIN rooms r ON r.id = ts.room_id
         WHERE ts.teacher_id = ?
         ORDER BY ts.day_of_week ASC, ts.start_time ASC`,
        [teacher.id]
      )
      return NextResponse.json({ success: true, data: slots })
    }

    // Admin: return slots for the requested or first section
    const targetSection = sectionId || queryOne<{ id: string }>('SELECT id FROM sections LIMIT 1')?.id

    const slots = queryAll(
      `SELECT ts.*, s.name as subject_name, s.code as subject_code,
              r.name as room_name, t.first_name || ' ' || t.last_name as teacher_name
       FROM timetable_slots ts
       JOIN subjects s ON s.id = ts.subject_id
       LEFT JOIN rooms r ON r.id = ts.room_id
       JOIN teachers t ON t.id = ts.teacher_id
       WHERE ts.section_id = ?
       ORDER BY ts.day_of_week ASC, ts.start_time ASC`,
      [targetSection]
    )

    return NextResponse.json({ success: true, data: slots })
  } catch (error) {
    console.error('Timetable fetch error:', error)
    return NextResponse.json({ error: 'Failed to retrieve timetable' }, { status: 500 })
  }
}

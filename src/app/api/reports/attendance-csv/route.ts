import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/auth'
import { queryAll } from '@/lib/db'

export async function GET(req: NextRequest) {
  const authResult = await requireAuth(['admin', 'finance', 'teacher'])
  if (authResult instanceof NextResponse) return authResult

  try {
    const rows = queryAll<{
      student_code: string
      student_name: string
      class_name: string
      section_name: string
      date: string
      status: string
    }>(`
      SELECT st.student_id as student_code,
             st.first_name || ' ' || st.last_name as student_name,
             c.name as class_name,
             sec.name as section_name,
             asn.date,
             ar.status
      FROM attendance_records ar
      JOIN attendance_sessions asn ON asn.id = ar.session_id
      JOIN students st ON st.id = ar.student_id
      JOIN sections sec ON sec.id = asn.section_id
      JOIN classes c ON c.id = sec.class_id
      ORDER BY asn.date DESC, st.first_name ASC
    `)

    let csv = 'Student ID,Student Name,Class,Section,Date,Status\n'
    for (const r of rows) {
      csv += `"${r.student_code}","${r.student_name}","${r.class_name}","${r.section_name}","${r.date}","${r.status}"\n`
    }

    return new NextResponse(csv, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="attendance-report-${new Date().toISOString().split('T')[0]}.csv"`,
      },
    })
  } catch (error) {
    console.error('Attendance CSV error:', error)
    return NextResponse.json({ error: 'Failed to generate attendance CSV' }, { status: 500 })
  }
}

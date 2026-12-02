import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/auth'
import { queryAll, queryOne, execute, generateId } from '@/lib/db'
import { hashPassword } from '@/lib/auth'
import { auditLog } from '@/lib/audit'

export async function GET(req: NextRequest) {
  const authResult = await requireAuth(['admin', 'teacher', 'admissions'])
  if (authResult instanceof NextResponse) return authResult
  const user = authResult

  try {
    const { searchParams } = new URL(req.url)
    const search = searchParams.get('search') || ''

    let sql = `
      SELECT st.*, u.email, sec.name as section_name, c.name as class_name
      FROM students st
      JOIN users u ON u.id = st.user_id
      LEFT JOIN sections sec ON sec.id = st.section_id
      LEFT JOIN classes c ON c.id = sec.class_id
    `
    const params: any[] = []

    if (search) {
      sql += ` WHERE (st.first_name LIKE ? OR st.last_name LIKE ? OR st.student_id LIKE ?)`
      const s = `%${search}%`
      params.push(s, s, s)
    }

    sql += ` ORDER BY st.created_at DESC LIMIT 50`

    const students = queryAll(sql, params)
    return NextResponse.json({ success: true, data: students })
  } catch (error) {
    console.error('Fetch students error:', error)
    return NextResponse.json({ error: 'Failed to retrieve students' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  const authResult = await requireAuth(['admin', 'admissions'])
  if (authResult instanceof NextResponse) return authResult
  const user = authResult

  try {
    const { firstName, lastName, email, gender, sectionId } = await req.json()

    if (!firstName || !lastName || !email) {
      return NextResponse.json({ error: 'First name, last name, and email are required' }, { status: 400 })
    }

    // Check duplicate email
    const existing = queryOne('SELECT id FROM users WHERE lower(email) = ?', [email.trim().toLowerCase()])
    if (existing) {
      return NextResponse.json({ error: 'A user with this email address already exists.' }, { status: 400 })
    }

    const userId = generateId()
    const studentId = generateId()
    const studentCode = `STU-${Math.floor(100 + Math.random() * 900)}`
    const defaultPass = hashPassword('Demo@1234')
    const now = new Date().toISOString()

    // Create user
    execute(
      `INSERT INTO users (id, email, password, role, is_active, created_at, updated_at)
       VALUES (?, ?, ?, 'student', 1, ?, ?)`,
      [userId, email.trim().toLowerCase(), defaultPass, now, now]
    )

    // Create student profile
    execute(
      `INSERT INTO students (id, user_id, student_id, first_name, last_name, gender, section_id, enrollment_status, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'active', ?, ?)`,
      [studentId, userId, studentCode, firstName.trim(), lastName.trim(), gender || 'male', sectionId || null, now, now]
    )

    await auditLog({
      userId: user.id,
      action: 'CREATE_STUDENT',
      entity: 'STUDENT',
      entityId: studentId,
      newValues: { studentCode, email },
    })

    return NextResponse.json({ success: true, studentCode, message: 'Student successfully registered' })
  } catch (error) {
    console.error('Create student error:', error)
    return NextResponse.json({ error: 'Failed to create student' }, { status: 500 })
  }
}

import { NextRequest, NextResponse } from 'next/server'
import { getSession, verifyPassword, checkLoginRateLimit, recordFailedLogin, clearLoginAttempts } from '@/lib/auth'
import { queryOne } from '@/lib/db'
import { auditLog } from '@/lib/audit'

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json()

    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password are required' }, { status: 400 })
    }

    const trimmedEmail = email.trim().toLowerCase()

    // Rate limiting check
    const rateLimit = checkLoginRateLimit(trimmedEmail)
    if (!rateLimit.allowed) {
      return NextResponse.json({ error: rateLimit.message || 'Account locked' }, { status: 429 })
    }

    // Query user
    const user = queryOne<{
      id: string
      email: string
      password: string
      role: 'admin' | 'teacher' | 'student' | 'parent' | 'finance' | 'admissions'
      is_active: number
    }>('SELECT id, email, password, role, is_active FROM users WHERE lower(email) = ?', [trimmedEmail])

    if (!user || user.is_active !== 1) {
      recordFailedLogin(trimmedEmail)
      return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 })
    }

    // Verify password
    const isValid = verifyPassword(password, user.password)
    if (!isValid) {
      recordFailedLogin(trimmedEmail)
      return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 })
    }

    // Reset failed attempts
    clearLoginAttempts(trimmedEmail)

    // Find user full name according to role
    let displayName = 'User'
    if (user.role === 'admin') {
      displayName = 'Administrator'
    } else if (user.role === 'teacher') {
      const teacher = queryOne<{ first_name: string; last_name: string }>('SELECT first_name, last_name FROM teachers WHERE user_id = ?', [user.id])
      if (teacher) displayName = `${teacher.first_name} ${teacher.last_name}`
    } else if (user.role === 'student') {
      const student = queryOne<{ first_name: string; last_name: string }>('SELECT first_name, last_name FROM students WHERE user_id = ?', [user.id])
      if (student) displayName = `${student.first_name} ${student.last_name}`
    } else if (user.role === 'parent') {
      const parent = queryOne<{ first_name: string; last_name: string }>('SELECT first_name, last_name FROM parents WHERE user_id = ?', [user.id])
      if (parent) displayName = `${parent.first_name} ${parent.last_name}`
    }

    // Establish iron-session
    const session = await getSession()
    session.user = {
      id: user.id,
      email: user.email,
      role: user.role,
      name: displayName,
    }
    await session.save()

    // Audit log
    await auditLog({
      userId: user.id,
      action: 'LOGIN',
      entity: 'USER',
      entityId: user.id,
      ipAddress: req.headers.get('x-forwarded-for') || '127.0.0.1',
      userAgent: req.headers.get('user-agent') || 'Browser',
    })

    const roleRedirects: Record<string, string> = {
      admin: '/dashboard',
      teacher: '/dashboard',
      student: '/dashboard',
      parent: '/dashboard',
      finance: '/dashboard',
      admissions: '/dashboard',
    }

    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        name: displayName,
      },
      redirectUrl: roleRedirects[user.role] || '/dashboard',
    })
  } catch (error) {
    console.error('Login error:', error)
    return NextResponse.json({ error: 'Internal server error during authentication' }, { status: 500 })
  }
}

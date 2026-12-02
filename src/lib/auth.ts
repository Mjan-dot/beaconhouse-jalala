// src/lib/auth.ts — Authentication utilities with iron-session
import { getIronSession, SessionOptions } from 'iron-session'
import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'
import { SessionUser } from '@/types'
import { queryOne, execute } from './db'
import crypto from 'crypto'

export const SESSION_OPTIONS: SessionOptions = {
  password: process.env.SESSION_SECRET || 'change_this_secret_to_something_long_and_random',
  cookieName: 'bh_session',
  cookieOptions: {
    secure: process.env.NODE_ENV === 'production',
    httpOnly: true,
    sameSite: 'lax',
    maxAge: 60 * 60 * 8, // 8 hours
  },
}

declare module 'iron-session' {
  interface IronSessionData {
    user?: SessionUser
  }
}

export async function getSession() {
  const session = await getIronSession<{ user?: SessionUser }>(
    await cookies(),
    SESSION_OPTIONS
  )
  return session
}

export async function getSessionUser(): Promise<SessionUser | null> {
  const session = await getSession()
  return session.user || null
}

export async function requireAuth(
  requiredRole?: string | string[]
): Promise<SessionUser | NextResponse> {
  const user = await getSessionUser()
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  if (requiredRole) {
    const roles = Array.isArray(requiredRole) ? requiredRole : [requiredRole]
    if (!roles.includes(user.role)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }
  }
  return user
}

// Hash password using crypto (no bcrypt to avoid native module issues)
export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex')
  const hash = crypto.pbkdf2Sync(password, salt, 100000, 64, 'sha512').toString('hex')
  return `${salt}:${hash}`
}

export function verifyPassword(password: string, stored: string): boolean {
  try {
    const [salt, hash] = stored.split(':')
    const newHash = crypto.pbkdf2Sync(password, salt, 100000, 64, 'sha512').toString('hex')
    return crypto.timingSafeEqual(Buffer.from(hash, 'hex'), Buffer.from(newHash, 'hex'))
  } catch {
    return false
  }
}

// Rate limiting — track login attempts in DB
export function checkLoginRateLimit(email: string): { allowed: boolean; message?: string } {
  const user = queryOne<{
    login_attempts: number
    locked_until: string | null
  }>('SELECT login_attempts, locked_until FROM users WHERE email = ?', [email])

  if (!user) return { allowed: true }

  if (user.locked_until) {
    const lockedUntil = new Date(user.locked_until)
    if (lockedUntil > new Date()) {
      const minutes = Math.ceil((lockedUntil.getTime() - Date.now()) / 60000)
      return {
        allowed: false,
        message: `Account temporarily locked. Try again in ${minutes} minute(s).`,
      }
    }
  }

  const maxAttempts = parseInt(process.env.MAX_LOGIN_ATTEMPTS || '5')
  if (user.login_attempts >= maxAttempts) {
    const lockDuration = parseInt(process.env.LOCKOUT_DURATION_MINUTES || '15')
    const lockedUntil = new Date(Date.now() + lockDuration * 60000).toISOString()
    execute('UPDATE users SET locked_until = ?, login_attempts = ? WHERE email = ?', [
      lockedUntil, user.login_attempts, email
    ])
    return {
      allowed: false,
      message: `Too many failed attempts. Account locked for ${lockDuration} minutes.`,
    }
  }

  return { allowed: true }
}

export function recordFailedLogin(email: string) {
  execute(
    'UPDATE users SET login_attempts = login_attempts + 1, updated_at = ? WHERE email = ?',
    [new Date().toISOString(), email]
  )
}

export function clearLoginAttempts(email: string) {
  execute(
    'UPDATE users SET login_attempts = 0, locked_until = NULL, last_login = ?, updated_at = ? WHERE email = ?',
    [new Date().toISOString(), new Date().toISOString(), email]
  )
}

// Generate unique ID
export function generateId(): string {
  return crypto.randomUUID().replace(/-/g, '')
}

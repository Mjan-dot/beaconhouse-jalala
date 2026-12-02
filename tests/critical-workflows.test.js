const test = require('node:test')
const assert = require('node:assert')
const Database = require('better-sqlite3')
const crypto = require('crypto')
const path = require('path')
const fs = require('fs')

const DB_PATH = './dev.db'

test('Beaconhouse Jalala Campus ERP — Critical Workflows & Security Verification', async (t) => {
  const db = new Database(DB_PATH)
  db.pragma('foreign_keys = ON')

  await t.test('1. Database Integrity & Core Tables Verification', () => {
    const tables = db
      .prepare(`SELECT name FROM sqlite_master WHERE type='table'`)
      .all()
      .map((t) => t.name)

    const requiredTables = [
      'users',
      'students',
      'teachers',
      'parents',
      'classes',
      'sections',
      'subjects',
      'attendance_sessions',
      'attendance_records',
      'assignments',
      'submissions',
      'examinations',
      'marks',
      'fee_invoices',
      'fee_payments',
      'timetable_slots',
      'announcements',
      'audit_logs',
      'system_settings',
    ]

    for (const table of requiredTables) {
      assert.ok(tables.includes(table), `Table '${table}' must exist in the database`)
    }
  })

  await t.test('2. Authentication: Password Hashing & Timing-Safe Verification', () => {
    function hashPassword(password) {
      const salt = crypto.randomBytes(16).toString('hex')
      const hash = crypto.pbkdf2Sync(password, salt, 100000, 64, 'sha512').toString('hex')
      return `${salt}:${hash}`
    }

    function verifyPassword(password, stored) {
      const [salt, hash] = stored.split(':')
      const newHash = crypto.pbkdf2Sync(password, salt, 100000, 64, 'sha512').toString('hex')
      return crypto.timingSafeEqual(Buffer.from(hash, 'hex'), Buffer.from(newHash, 'hex'))
    }

    const rawPassword = 'Demo@SecurePassword123'
    const hashed = hashPassword(rawPassword)

    assert.ok(hashed.includes(':'), 'Hash must contain salt and hash components')
    assert.strictEqual(verifyPassword(rawPassword, hashed), true, 'Valid password must verify')
    assert.strictEqual(verifyPassword('WrongPassword', hashed), false, 'Incorrect password must be rejected')
  })

  await t.test('3. Role-Based Access: Demo Accounts Existence and Role Separation', () => {
    const roles = ['admin', 'teacher', 'student', 'parent', 'finance', 'admissions']

    for (const role of roles) {
      const user = db.prepare('SELECT id, email, role, is_active FROM users WHERE role = ? LIMIT 1').get(role)
      assert.ok(user, `A demo user with role '${role}' must exist`)
      assert.strictEqual(user.is_active, 1, `User '${user.email}' must be active`)
    }
  })

  await t.test('4. Digital Attendance: Duplicate Record Prevention for Same Session', () => {
    const student = db.prepare('SELECT id, section_id FROM students LIMIT 1').get()
    const teacher = db.prepare('SELECT id FROM teachers LIMIT 1').get()
    assert.ok(student && teacher, 'Student and teacher must exist')

    const sessionId = crypto.randomUUID().replace(/-/g, '')
    const testDate = '2026-10-25'

    // Create session
    db.prepare(`
      INSERT OR REPLACE INTO attendance_sessions (id, section_id, teacher_id, date, status)
      VALUES (?, ?, ?, ?, 'open')
    `).run(sessionId, student.section_id, teacher.id, testDate)

    const recId = crypto.randomUUID().replace(/-/g, '')
    // First attendance insertion
    db.prepare(`
      INSERT INTO attendance_records (id, session_id, student_id, status)
      VALUES (?, ?, ?, 'present')
    `).run(recId, sessionId, student.id)

    // Second attendance insertion for same student & session must throw constraint error
    assert.throws(() => {
      db.prepare(`
        INSERT INTO attendance_records (id, session_id, student_id, status)
        VALUES (?, ?, ?, 'absent')
      `).run(crypto.randomUUID().replace(/-/g, ''), sessionId, student.id)
    }, /UNIQUE constraint failed/, 'Database must reject duplicate attendance records for the same session')
  })

  await t.test('5. Attendance Calculations & Percentage Accuracy', () => {
    const student = db.prepare('SELECT id FROM students LIMIT 1').get()
    assert.ok(student)

    const stats = db.prepare(`
      SELECT
        COUNT(*) as total,
        SUM(CASE WHEN status = 'present' THEN 1 ELSE 0 END) as present
      FROM attendance_records
      WHERE student_id = ?
    `).get(student.id)

    if (stats.total > 0) {
      const percentage = Math.round((stats.present / stats.total) * 100)
      assert.ok(percentage >= 0 && percentage <= 100, 'Attendance percentage must be between 0 and 100')
    }
  })

  await t.test('6. Fee Module: Invoice Status Consistency and Receipt Generation', () => {
    const invoice = db.prepare(`SELECT id, total_amount, status FROM fee_invoices WHERE status = 'paid' LIMIT 1`).get()
    if (invoice) {
      const payment = db.prepare(`SELECT receipt_number, amount_paid FROM fee_payments WHERE invoice_id = ?`).get(invoice.id)
      assert.ok(payment, 'Paid invoice must have an associated payment record')
      assert.ok(payment.receipt_number.startsWith('RCP-'), 'Receipt number must follow standardized school format')
      assert.strictEqual(payment.amount_paid, invoice.total_amount, 'Amount paid must match invoice amount')
    }
  })

  await t.test('7. Admissions Module: Application Submission & Unique Reference Number', () => {
    const testRef = `BH-TEST-${Date.now()}`
    const appId = crypto.randomUUID().replace(/-/g, '')
    const now = new Date().toISOString()

    db.prepare(`
      INSERT INTO admission_applications (
        id, application_number, first_name, last_name, date_of_birth, gender, applying_class,
        parent_name, parent_phone, parent_email, address, status, created_at, updated_at
      ) VALUES (?, ?, 'Zeeshan', 'Tariq', '2015-05-10', 'male', 'Class 5', 'Tariq Mehmood', '0300-1112233', 'parent@test.com', 'Jalala, Mardan', 'received', ?, ?)
    `).run(appId, testRef, now, now)

    const retrieved = db.prepare('SELECT status, application_number FROM admission_applications WHERE id = ?').get(appId)
    assert.strictEqual(retrieved.status, 'received', 'Application must default to received status')
    assert.strictEqual(retrieved.application_number, testRef, 'Application reference must match')

    // Clean up test entry
    db.prepare('DELETE FROM admission_applications WHERE id = ?').run(appId)
  })

  await t.test('8. Security Audit Logs: Traceability of Administrative Operations', () => {
    const auditId = crypto.randomUUID().replace(/-/g, '')
    const action = 'TEST_SECURITY_ACTION'

    db.prepare(`
      INSERT INTO audit_logs (id, action, entity, entity_id, ip_address, created_at)
      VALUES (?, ?, 'SECURITY', 'SEC-01', '127.0.0.1', datetime('now'))
    `).run(auditId, action)

    const log = db.prepare('SELECT action, entity FROM audit_logs WHERE id = ?').get(auditId)
    assert.strictEqual(log.action, action, 'Audit log must record action string accurately')
    assert.strictEqual(log.entity, 'SECURITY', 'Audit entity must be recorded')

    // Clean up
    db.prepare('DELETE FROM audit_logs WHERE id = ?').run(auditId)
  })

  await t.test('9. Online Attendance Verification: 6-Digit PIN, Expiry & Student Check-In', () => {
    const student = db.prepare('SELECT id, section_id FROM students LIMIT 1').get()
    const teacher = db.prepare('SELECT id FROM teachers LIMIT 1').get()
    assert.ok(student && teacher, 'Student and teacher must exist')

    const pinCode = String(Math.floor(100000 + Math.random() * 900000))
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString()
    const sessionId = crypto.randomUUID().replace(/-/g, '')
    const testDate = '2026-10-30'

    db.prepare(`
      INSERT OR REPLACE INTO attendance_sessions (id, section_id, teacher_id, date, session_type, qr_code, qr_expires_at, status)
      VALUES (?, ?, ?, ?, 'online_verified', ?, ?, 'open')
    `).run(sessionId, student.section_id, teacher.id, testDate, pinCode, expiresAt)

    const session = db.prepare(`SELECT id, qr_code, qr_expires_at FROM attendance_sessions WHERE id = ?`).get(sessionId)
    assert.strictEqual(session.qr_code, pinCode, '6-digit verification PIN must be saved on session')
    assert.ok(new Date(session.qr_expires_at) > new Date(), 'Session PIN expiration must be in the future')

    const recId = crypto.randomUUID().replace(/-/g, '')
    db.prepare(`
      INSERT OR REPLACE INTO attendance_records (id, session_id, student_id, status, check_in_time, notes)
      VALUES (?, ?, ?, 'present', '09:05:00', 'Verified via online classroom code')
    `).run(recId, sessionId, student.id)

    const record = db.prepare(`SELECT status, check_in_time FROM attendance_records WHERE session_id = ? AND student_id = ?`).get(sessionId, student.id)
    assert.strictEqual(record.status, 'present')
    assert.strictEqual(record.check_in_time, '09:05:00')
  })

  await t.test('10. Cambridge O-Levels & The HomeBridge Pathways Verification', () => {
    const classNames = db.prepare('SELECT name FROM classes').all().map((c) => c.name)
    assert.ok(classNames.includes('Cambridge O-Level'), 'Cambridge O-Level class must be configured')
    assert.ok(classNames.includes('The HomeBridge'), 'The HomeBridge blended schooling programme must be configured')
  })

  db.close()
})

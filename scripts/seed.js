#!/usr/bin/env node
// scripts/seed.js — Run DEMO seed data for development
// Usage: node scripts/seed.js
// WARNING: This overwrites existing data. DEMO only. Never run on production.

const Database = require('better-sqlite3')
const crypto = require('crypto')
const fs = require('fs')
const path = require('path')

const DB_PATH = process.env.DATABASE_URL?.replace('file:', '') || './dev.db'
const SCHEMA_PATH = path.join(__dirname, '../schema.sql')

function generateId() {
  return crypto.randomUUID().replace(/-/g, '')
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex')
  const hash = crypto.pbkdf2Sync(password, salt, 100000, 64, 'sha512').toString('hex')
  return `${salt}:${hash}`
}

const db = new Database(DB_PATH)
db.pragma('journal_mode = WAL')
db.pragma('foreign_keys = ON')

// Initialize schema
const schema = fs.readFileSync(SCHEMA_PATH, 'utf-8')
db.exec(schema)

console.log('🌱 Seeding DEMO data for Beaconhouse Jalala Campus ERP...')
console.log('⚠️  All records are labeled DEMO. Remove before production use.\n')

// Helper
const run = (sql, params = []) => db.prepare(sql).run(...params)
const get = (sql, params = []) => db.prepare(sql).get(...params)

// Clear existing demo data
db.exec(`
  DELETE FROM audit_logs;
  DELETE FROM messages;
  DELETE FROM notifications;
  DELETE FROM events;
  DELETE FROM announcements;
  DELETE FROM media;
  DELETE FROM contact_inquiries;
  DELETE FROM admission_documents;
  DELETE FROM admission_applications;
  DELETE FROM scholarships;
  DELETE FROM fee_payments;
  DELETE FROM fee_invoices;
  DELETE FROM fee_structures;
  DELETE FROM marks;
  DELETE FROM grading_scales;
  DELETE FROM exam_subjects;
  DELETE FROM examinations;
  DELETE FROM submission_files;
  DELETE FROM submissions;
  DELETE FROM assignment_files;
  DELETE FROM assignments;
  DELETE FROM attendance_records;
  DELETE FROM attendance_sessions;
  DELETE FROM timetable_slots;
  DELETE FROM teaching_assignments;
  DELETE FROM terms;
  DELETE FROM parent_students;
  DELETE FROM parents;
  DELETE FROM students;
  DELETE FROM teachers;
  DELETE FROM sections;
  DELETE FROM classes;
  DELETE FROM subjects;
  DELETE FROM rooms;
  DELETE FROM academic_years;
  DELETE FROM system_settings;
  DELETE FROM users;
`)

const demoPassword = hashPassword('Demo@1234')
const now = new Date().toISOString()

// ── Academic Year ────────────────────────────────────────────────
const ayId = generateId()
run(`INSERT INTO academic_years (id, name, start_date, end_date, is_current, created_at)
     VALUES (?, ?, ?, ?, 1, ?)`,
  [ayId, '2025-2026', '2025-04-01', '2026-03-31', now])

// ── Terms ─────────────────────────────────────────────────────────
const term1Id = generateId()
const term2Id = generateId()
run(`INSERT INTO terms (id, academic_year_id, name, start_date, end_date) VALUES (?,?,?,?,?)`,
  [term1Id, ayId, 'Term 1', '2025-04-01', '2025-09-30'])
run(`INSERT INTO terms (id, academic_year_id, name, start_date, end_date) VALUES (?,?,?,?,?)`,
  [term2Id, ayId, 'Term 2', '2025-10-01', '2026-03-31'])

// ── Classes ───────────────────────────────────────────────────────
const classes = [
  { id: generateId(), name: 'Class 5',           grade: 'Grade 5' },
  { id: generateId(), name: 'Class 8',           grade: 'Grade 8' },
  { id: generateId(), name: 'Class 10',          grade: 'Grade 10' },
  { id: generateId(), name: 'Cambridge O-Level', grade: 'CAIE O-Level' },
  { id: generateId(), name: 'The HomeBridge',    grade: 'Blended / Online CAIE' },
]
for (const c of classes) {
  run(`INSERT INTO classes (id, name, grade_level) VALUES (?,?,?)`, [c.id, c.name, c.grade])
}

// ── Sections ──────────────────────────────────────────────────────
const sections = [
  { id: generateId(), class_id: classes[0].id, name: '5-A',          capacity: 30 },
  { id: generateId(), class_id: classes[1].id, name: '8-A',          capacity: 30 },
  { id: generateId(), class_id: classes[2].id, name: '10-A',         capacity: 30 },
  { id: generateId(), class_id: classes[3].id, name: 'O-Level-I',    capacity: 25 },
  { id: generateId(), class_id: classes[4].id, name: 'HomeBridge-A', capacity: 40 },
]
for (const s of sections) {
  run(`INSERT INTO sections (id, class_id, name, capacity) VALUES (?,?,?,?)`, [s.id, s.class_id, s.name, s.capacity])
}

// ── Subjects ──────────────────────────────────────────────────────
const subjects = [
  { id: generateId(), name: 'Mathematics',  code: 'MATH' },
  { id: generateId(), name: 'Science',      code: 'SCI'  },
  { id: generateId(), name: 'English',      code: 'ENG'  },
  { id: generateId(), name: 'Urdu',         code: 'URD'  },
  { id: generateId(), name: 'Islamiyat',    code: 'ISL'  },
  { id: generateId(), name: 'Computer',     code: 'COMP' },
]
for (const s of subjects) {
  run(`INSERT INTO subjects (id, name, code) VALUES (?,?,?)`, [s.id, s.name, s.code])
}

// ── Rooms ─────────────────────────────────────────────────────────
const rooms = [
  { id: generateId(), name: 'Room 101',     type: 'classroom' },
  { id: generateId(), name: 'Science Lab',  type: 'lab' },
  { id: generateId(), name: 'Computer Lab', type: 'lab' },
]
for (const r of rooms) {
  run(`INSERT INTO rooms (id, name, type) VALUES (?,?,?)`, [r.id, r.name, r.type])
}

// ── Users ─────────────────────────────────────────────────────────
function createUser(email, role) {
  const id = generateId()
  run(`INSERT INTO users (id, email, password, role, is_active, created_at, updated_at)
       VALUES (?,?,?,?,1,?,?)`, [id, email, demoPassword, role, now, now])
  return id
}

const adminUserId       = createUser('admin@demo.bh', 'admin')
const teacher1UserId    = createUser('teacher1@demo.bh', 'teacher')
const teacher2UserId    = createUser('teacher2@demo.bh', 'teacher')
const student1UserId    = createUser('student1@demo.bh', 'student')
const student2UserId    = createUser('student2@demo.bh', 'student')
const parent1UserId     = createUser('parent1@demo.bh', 'parent')
const financeUserId     = createUser('finance@demo.bh', 'finance')
const admissionsUserId  = createUser('admissions@demo.bh', 'admissions')

// ── Teachers ──────────────────────────────────────────────────────
const teacher1Id = generateId()
const teacher2Id = generateId()
run(`INSERT INTO teachers (id, user_id, employee_id, first_name, last_name, phone, qualification, specialization, joining_date, status)
     VALUES (?,?,?,?,?,?,?,?,?,?)`,
  [teacher1Id, teacher1UserId, 'TCH-001', 'DEMO Ahmed', 'Khan', '0300-0000000', 'M.Sc Mathematics', 'Mathematics & Science', '2023-01-01', 'active'])
run(`INSERT INTO teachers (id, user_id, employee_id, first_name, last_name, phone, qualification, specialization, joining_date, status)
     VALUES (?,?,?,?,?,?,?,?,?,?)`,
  [teacher2Id, teacher2UserId, 'TCH-002', 'DEMO Sara', 'Malik', '0300-0000001', 'MA English', 'English & Urdu', '2022-06-01', 'active'])

// ── Students ──────────────────────────────────────────────────────
const student1Id = generateId()
const student2Id = generateId()
run(`INSERT INTO students (id, user_id, student_id, first_name, last_name, gender, enrollment_status, enrollment_date, section_id, academic_year_id)
     VALUES (?,?,?,?,?,?,?,?,?,?)`,
  [student1Id, student1UserId, 'STU-001', 'DEMO Ali', 'Raza', 'male', 'active', '2025-04-01', sections[2].id, ayId])
run(`INSERT INTO students (id, user_id, student_id, first_name, last_name, gender, enrollment_status, enrollment_date, section_id, academic_year_id)
     VALUES (?,?,?,?,?,?,?,?,?,?)`,
  [student2Id, student2UserId, 'STU-002', 'DEMO Fatima', 'Sheikh', 'female', 'active', '2025-04-01', sections[2].id, ayId])

// ── Parents ───────────────────────────────────────────────────────
const parent1Id = generateId()
run(`INSERT INTO parents (id, user_id, first_name, last_name, phone)
     VALUES (?,?,?,?,?)`, [parent1Id, parent1UserId, 'DEMO Parent', 'Khan', '0300-0000002'])

// ── Parent-Student Links ──────────────────────────────────────────
run(`INSERT INTO parent_students (id, parent_id, student_id, relationship, is_primary)
     VALUES (?,?,?,?,1)`, [generateId(), parent1Id, student1Id, 'father'])

// ── Teaching Assignments ──────────────────────────────────────────
for (const sec of [sections[2], sections[3], sections[4]]) {
  for (const sub of subjects.slice(0, 3)) {
    run(`INSERT INTO teaching_assignments (id, teacher_id, section_id, subject_id, academic_year_id)
         VALUES (?,?,?,?,?)`, [generateId(), teacher1Id, sec.id, sub.id, ayId])
  }
  for (const sub of subjects.slice(2, 5)) {
    run(`INSERT INTO teaching_assignments (id, teacher_id, section_id, subject_id, academic_year_id)
         VALUES (?,?,?,?,?)`, [generateId(), teacher2Id, sec.id, sub.id, ayId])
  }
}

// ── Timetable ─────────────────────────────────────────────────────
const periods = [
  { start: '08:00', end: '08:45' },
  { start: '08:50', end: '09:35' },
  { start: '09:40', end: '10:25' },
  { start: '10:45', end: '11:30' },
  { start: '11:35', end: '12:20' },
  { start: '12:25', end: '13:10' },
]
const subjectCycle = [subjects[0], subjects[1], subjects[2], subjects[3], subjects[4], subjects[5]]
const teacherCycle = [teacher1Id, teacher1Id, teacher2Id, teacher2Id, teacher1Id, teacher2Id]
for (let day = 1; day <= 6; day++) {
  for (let p = 0; p < periods.length; p++) {
    run(`INSERT INTO timetable_slots (id, section_id, subject_id, teacher_id, room_id, day_of_week, start_time, end_time, academic_year_id)
         VALUES (?,?,?,?,?,?,?,?,?)`,
      [generateId(), sections[2].id, subjectCycle[p].id, teacherCycle[p], rooms[0].id, day, periods[p].start, periods[p].end, ayId])
  }
}

// ── Grading Scale ─────────────────────────────────────────────────
const grades = [
  ['A+', 90, 100, 4.0], ['A', 80, 89.99, 4.0], ['B+', 70, 79.99, 3.5],
  ['B', 60, 69.99, 3.0], ['C', 50, 59.99, 2.5], ['D', 40, 49.99, 2.0], ['F', 0, 39.99, 0],
]
for (const [g, min, max, gpa] of grades) {
  run(`INSERT INTO grading_scales (id, name, min_percentage, max_percentage, grade, gpa_points)
       VALUES (?,?,?,?,?,?)`, [generateId(), g, min, max, g, gpa])
}

// ── Fee Structures ────────────────────────────────────────────────
const feeStructures = [
  { name: 'Class 5 Monthly Tuition', class_id: classes[0].id, amount: 8000, freq: 'monthly' },
  { name: 'Class 8 Monthly Tuition', class_id: classes[1].id, amount: 10000, freq: 'monthly' },
  { name: 'Class 10 Monthly Tuition', class_id: classes[2].id, amount: 12000, freq: 'monthly' },
  { name: 'Annual Registration Fee', class_id: null, amount: 5000, freq: 'one-time' },
  { name: 'Computer Lab Fee', class_id: null, amount: 1000, freq: 'monthly' },
]
const feeStructureIds = []
for (const f of feeStructures) {
  const id = generateId()
  feeStructureIds.push(id)
  run(`INSERT INTO fee_structures (id, name, class_id, academic_year_id, amount, frequency, is_active)
       VALUES (?,?,?,?,?,?,1)`, [id, f.name, f.class_id, ayId, f.amount, f.freq])
}

// ── Fee Invoices (for student1) ───────────────────────────────────
function invoiceNumber(n) { return `INV-2025-${String(n).padStart(5, '0')}` }
function receiptNumber(n) { return `RCP-2025-${String(n).padStart(5, '0')}` }

const inv1Id = generateId()
const inv2Id = generateId()
const inv3Id = generateId()
run(`INSERT INTO fee_invoices (id, student_id, fee_structure_id, invoice_number, amount, discount, fine, total_amount, due_date, month, year, status)
     VALUES (?,?,?,?,?,?,?,?,?,?,?,?)`,
  [inv1Id, student1Id, feeStructureIds[2], invoiceNumber(1), 12000, 0, 0, 12000, '2025-05-10', 'April', 2025, 'paid'])
run(`INSERT INTO fee_invoices (id, student_id, fee_structure_id, invoice_number, amount, discount, fine, total_amount, due_date, month, year, status)
     VALUES (?,?,?,?,?,?,?,?,?,?,?,?)`,
  [inv2Id, student1Id, feeStructureIds[2], invoiceNumber(2), 12000, 1200, 0, 10800, '2025-06-10', 'May', 2025, 'paid'])
run(`INSERT INTO fee_invoices (id, student_id, fee_structure_id, invoice_number, amount, discount, fine, total_amount, due_date, month, year, status)
     VALUES (?,?,?,?,?,?,?,?,?,?,?,?)`,
  [inv3Id, student1Id, feeStructureIds[2], invoiceNumber(3), 12000, 0, 0, 12000, '2025-07-10', 'June', 2025, 'pending'])

run(`INSERT INTO fee_payments (id, invoice_id, amount_paid, payment_method, payment_date, receipt_number, recorded_by)
     VALUES (?,?,?,?,?,?,?)`,
  [generateId(), inv1Id, 12000, 'cash', '2025-05-08', receiptNumber(1), adminUserId])
run(`INSERT INTO fee_payments (id, invoice_id, amount_paid, payment_method, payment_date, receipt_number, recorded_by)
     VALUES (?,?,?,?,?,?,?)`,
  [generateId(), inv2Id, 10800, 'cash', '2025-06-07', receiptNumber(2), adminUserId])

// ── Announcements ─────────────────────────────────────────────────
const annData = [
  { title: '[DEMO] Welcome Back — New Academic Year 2025-2026', content: 'DEMO: We warmly welcome all students and families to the new academic year. Classes commence on April 7, 2025.', priority: 'high' },
  { title: '[DEMO] Mid-Term Examination Schedule Released', content: 'DEMO: The mid-term examination schedule for Term 1 has been released. Students can view their exam timetable in the portal.', priority: 'normal' },
  { title: '[DEMO] Annual Sports Day — Save the Date', content: 'DEMO: Annual Sports Day will be held on October 15, 2025. All parents are cordially invited.', priority: 'normal' },
]
for (const a of annData) {
  run(`INSERT INTO announcements (id, title, content, target_role, priority, is_published, publish_date, created_by)
       VALUES (?,?,?,?,?,1,?,?)`,
    [generateId(), a.title, a.content, 'all', a.priority, now, adminUserId])
}

// ── Events ────────────────────────────────────────────────────────
const events = [
  { title: '[DEMO] Parent-Teacher Meeting', start: '2025-11-10 09:00', end: '2025-11-10 13:00', type: 'meeting' },
  { title: '[DEMO] Annual Sports Day', start: '2025-10-15 08:00', end: '2025-10-15 17:00', type: 'sports' },
  { title: '[DEMO] Science Exhibition', start: '2025-12-05 10:00', end: '2025-12-05 15:00', type: 'academic' },
  { title: '[DEMO] Eid Holiday', start: '2025-06-25 00:00', end: '2025-06-27 23:59', type: 'holiday' },
  { title: '[DEMO] Term 1 Final Exams', start: '2025-09-15 08:00', end: '2025-09-25 13:00', type: 'exam' },
]
for (const e of events) {
  run(`INSERT INTO events (id, title, start_datetime, end_datetime, event_type, is_public, created_by)
       VALUES (?,?,?,?,?,1,?)`,
    [generateId(), e.title, e.start, e.end, e.type, adminUserId])
}

// ── Assignments ───────────────────────────────────────────────────
const assign1Id = generateId()
const assign2Id = generateId()
run(`INSERT INTO assignments (id, teacher_id, section_id, subject_id, title, description, due_date, max_marks, allow_late, status)
     VALUES (?,?,?,?,?,?,?,?,?,?)`,
  [assign1Id, teacher1Id, sections[2].id, subjects[0].id, '[DEMO] Algebra Practice Set',
   'DEMO assignment: Solve the given algebra problems from Chapter 5.', '2025-11-30', 20, 0, 'published'])
run(`INSERT INTO assignments (id, teacher_id, section_id, subject_id, title, description, due_date, max_marks, allow_late, status)
     VALUES (?,?,?,?,?,?,?,?,?,?)`,
  [assign2Id, teacher2Id, sections[2].id, subjects[2].id, '[DEMO] Essay — My Future Goals',
   'DEMO assignment: Write a 500-word essay about your future career goals.', '2025-12-05', 30, 1, 'published'])

// ── Examinations & Marks ──────────────────────────────────────────
const examId = generateId()
run(`INSERT INTO examinations (id, name, term_id, academic_year_id, start_date, end_date, status)
     VALUES (?,?,?,?,?,?,?)`,
  [examId, '[DEMO] Mid-Term Exam — Term 1', term1Id, ayId, '2025-09-15', '2025-09-20', 'results_published'])

const examSubjects = []
for (const sub of subjects.slice(0, 4)) {
  const esId = generateId()
  examSubjects.push({ id: esId, subjectId: sub.id })
  run(`INSERT INTO exam_subjects (id, exam_id, subject_id, section_id, exam_date, start_time, end_time, max_marks, passing_marks)
       VALUES (?,?,?,?,?,?,?,?,?)`,
    [esId, examId, sub.id, sections[2].id, '2025-09-15', '09:00', '11:00', 100, 40])
}

const marksData = [
  [student1Id, [88, 76, 92, 70]],
  [student2Id, [95, 88, 78, 85]],
]
for (const [sid, marksList] of marksData) {
  for (let i = 0; i < examSubjects.length; i++) {
    const pct = marksList[i]
    const gradeRow = db.prepare('SELECT grade FROM grading_scales WHERE ? BETWEEN min_percentage AND max_percentage LIMIT 1').get(pct)
    const grade = gradeRow ? gradeRow.grade : 'N/A'
    run(`INSERT INTO marks (id, exam_subject_id, student_id, marks_obtained, grade, entered_by, is_published)
         VALUES (?,?,?,?,?,?,1)`,
      [generateId(), examSubjects[i].id, sid, pct, grade, adminUserId])
  }
}

// ── System Settings ───────────────────────────────────────────────
const settings = [
  { key: 'school_name',    value: 'Beaconhouse Jalala Campus', desc: 'School display name' },
  { key: 'school_address', value: '[Update with verified address]', desc: 'Campus address' },
  { key: 'school_phone',   value: '[Update with verified phone]', desc: 'Contact phone' },
  { key: 'school_email',   value: '[Update with verified email]', desc: 'Contact email' },
  { key: 'logo_url',       value: '/images/logo-placeholder.png', desc: 'School logo URL' },
  { key: 'notify_absence', value: 'true', desc: 'Email parents on absence' },
  { key: 'attendance_lock_hours', value: '24', desc: 'Hours after which attendance cannot be edited' },
  { key: 'current_academic_year_id', value: ayId, desc: 'Current academic year ID' },
]
for (const s of settings) {
  run(`INSERT INTO system_settings (key, value, description, updated_at) VALUES (?,?,?,?)`,
    [s.key, s.value, s.desc, now])
}

// ── Notifications ─────────────────────────────────────────────────
run(`INSERT INTO notifications (id, user_id, title, message, type, is_read, created_at)
     VALUES (?,?,?,?,?,0,?)`,
  [generateId(), student1UserId, 'New Assignment Published',
   'Your teacher has posted a new assignment: [DEMO] Algebra Practice Set', 'assignment', now])
run(`INSERT INTO notifications (id, user_id, title, message, type, is_read, created_at)
     VALUES (?,?,?,?,?,0,?)`,
  [generateId(), parent1UserId, 'Fee Payment Due',
   'A fee invoice of PKR 12,000 is due on July 10, 2025.', 'fee', now])

console.log('\n✅ DEMO seed data created successfully!')
console.log('\n📋 DEMO Login Credentials (all passwords: Demo@1234):')
console.log('   Admin:      admin@demo.bh')
console.log('   Teacher 1:  teacher1@demo.bh')
console.log('   Teacher 2:  teacher2@demo.bh')
console.log('   Student 1:  student1@demo.bh')
console.log('   Student 2:  student2@demo.bh')
console.log('   Parent:     parent1@demo.bh')
console.log('   Finance:    finance@demo.bh')
console.log('   Admissions: admissions@demo.bh')
console.log('\n⚠️  IMPORTANT: Remove or replace all DEMO data before going live!')
console.log('   Database file:', DB_PATH)

db.close()

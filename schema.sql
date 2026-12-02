-- ============================================================
-- Beaconhouse Jalala Campus ERP — Complete Database Schema
-- Supports: SQLite (dev) and PostgreSQL (production)
-- ============================================================

-- Users & Authentication
CREATE TABLE IF NOT EXISTS users (
  id          TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  email       TEXT UNIQUE NOT NULL,
  password    TEXT NOT NULL,
  role        TEXT NOT NULL CHECK(role IN ('admin','teacher','student','parent','finance','admissions')),
  is_active   INTEGER NOT NULL DEFAULT 1,
  created_at  TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at  TEXT NOT NULL DEFAULT (datetime('now')),
  last_login  TEXT,
  login_attempts INTEGER NOT NULL DEFAULT 0,
  locked_until   TEXT
);

-- Academic Years
CREATE TABLE IF NOT EXISTS academic_years (
  id          TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  name        TEXT NOT NULL,
  start_date  TEXT NOT NULL,
  end_date    TEXT NOT NULL,
  is_current  INTEGER NOT NULL DEFAULT 0,
  created_at  TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Terms
CREATE TABLE IF NOT EXISTS terms (
  id              TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  academic_year_id TEXT NOT NULL REFERENCES academic_years(id),
  name            TEXT NOT NULL,
  start_date      TEXT NOT NULL,
  end_date        TEXT NOT NULL,
  created_at      TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Classes
CREATE TABLE IF NOT EXISTS classes (
  id          TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  name        TEXT NOT NULL,
  grade_level TEXT NOT NULL,
  description TEXT,
  created_at  TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Sections
CREATE TABLE IF NOT EXISTS sections (
  id          TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  class_id    TEXT NOT NULL REFERENCES classes(id),
  name        TEXT NOT NULL,
  capacity    INTEGER NOT NULL DEFAULT 30,
  created_at  TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE(class_id, name)
);

-- Subjects
CREATE TABLE IF NOT EXISTS subjects (
  id          TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  name        TEXT NOT NULL,
  code        TEXT UNIQUE NOT NULL,
  description TEXT,
  created_at  TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Rooms
CREATE TABLE IF NOT EXISTS rooms (
  id          TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  name        TEXT NOT NULL UNIQUE,
  capacity    INTEGER NOT NULL DEFAULT 30,
  type        TEXT NOT NULL DEFAULT 'classroom',
  created_at  TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Student Profiles
CREATE TABLE IF NOT EXISTS students (
  id              TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  user_id         TEXT UNIQUE NOT NULL REFERENCES users(id),
  student_id      TEXT UNIQUE NOT NULL,
  first_name      TEXT NOT NULL,
  last_name       TEXT NOT NULL,
  date_of_birth   TEXT,
  gender          TEXT CHECK(gender IN ('male','female','other')),
  address         TEXT,
  phone           TEXT,
  emergency_contact TEXT,
  enrollment_status TEXT NOT NULL DEFAULT 'active' CHECK(enrollment_status IN ('active','inactive','graduated','transferred')),
  enrollment_date TEXT NOT NULL DEFAULT (date('now')),
  section_id      TEXT REFERENCES sections(id),
  academic_year_id TEXT REFERENCES academic_years(id),
  created_at      TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at      TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Parent/Guardian Profiles
CREATE TABLE IF NOT EXISTS parents (
  id          TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  user_id     TEXT UNIQUE NOT NULL REFERENCES users(id),
  first_name  TEXT NOT NULL,
  last_name   TEXT NOT NULL,
  phone       TEXT,
  cnic        TEXT,
  address     TEXT,
  occupation  TEXT,
  created_at  TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at  TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Parent-Student Relationships
CREATE TABLE IF NOT EXISTS parent_students (
  id          TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  parent_id   TEXT NOT NULL REFERENCES parents(id),
  student_id  TEXT NOT NULL REFERENCES students(id),
  relationship TEXT NOT NULL DEFAULT 'parent',
  is_primary  INTEGER NOT NULL DEFAULT 0,
  created_at  TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE(parent_id, student_id)
);

-- Teacher Profiles
CREATE TABLE IF NOT EXISTS teachers (
  id              TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  user_id         TEXT UNIQUE NOT NULL REFERENCES users(id),
  employee_id     TEXT UNIQUE NOT NULL,
  first_name      TEXT NOT NULL,
  last_name       TEXT NOT NULL,
  phone           TEXT,
  qualification   TEXT,
  specialization  TEXT,
  joining_date    TEXT,
  status          TEXT NOT NULL DEFAULT 'active',
  created_at      TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at      TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Teaching Assignments (teacher → section → subject)
CREATE TABLE IF NOT EXISTS teaching_assignments (
  id              TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  teacher_id      TEXT NOT NULL REFERENCES teachers(id),
  section_id      TEXT NOT NULL REFERENCES sections(id),
  subject_id      TEXT NOT NULL REFERENCES subjects(id),
  academic_year_id TEXT NOT NULL REFERENCES academic_years(id),
  created_at      TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE(teacher_id, section_id, subject_id, academic_year_id)
);

-- Timetable Slots
CREATE TABLE IF NOT EXISTS timetable_slots (
  id              TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  section_id      TEXT NOT NULL REFERENCES sections(id),
  subject_id      TEXT NOT NULL REFERENCES subjects(id),
  teacher_id      TEXT NOT NULL REFERENCES teachers(id),
  room_id         TEXT REFERENCES rooms(id),
  day_of_week     INTEGER NOT NULL CHECK(day_of_week BETWEEN 1 AND 7),
  start_time      TEXT NOT NULL,
  end_time        TEXT NOT NULL,
  academic_year_id TEXT NOT NULL REFERENCES academic_years(id),
  created_at      TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Attendance Sessions
CREATE TABLE IF NOT EXISTS attendance_sessions (
  id              TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  section_id      TEXT NOT NULL REFERENCES sections(id),
  subject_id      TEXT REFERENCES subjects(id),
  teacher_id      TEXT NOT NULL REFERENCES teachers(id),
  date            TEXT NOT NULL,
  session_type    TEXT NOT NULL DEFAULT 'regular',
  qr_code         TEXT,
  qr_expires_at   TEXT,
  status          TEXT NOT NULL DEFAULT 'open' CHECK(status IN ('open','closed','cancelled')),
  created_at      TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE(section_id, subject_id, date, teacher_id)
);

-- Attendance Records
CREATE TABLE IF NOT EXISTS attendance_records (
  id              TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  session_id      TEXT NOT NULL REFERENCES attendance_sessions(id),
  student_id      TEXT NOT NULL REFERENCES students(id),
  status          TEXT NOT NULL DEFAULT 'present' CHECK(status IN ('present','absent','late','excused')),
  check_in_time   TEXT,
  notes           TEXT,
  corrected_by    TEXT REFERENCES users(id),
  correction_reason TEXT,
  corrected_at    TEXT,
  created_at      TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE(session_id, student_id)
);

-- Assignments
CREATE TABLE IF NOT EXISTS assignments (
  id              TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  teacher_id      TEXT NOT NULL REFERENCES teachers(id),
  section_id      TEXT NOT NULL REFERENCES sections(id),
  subject_id      TEXT NOT NULL REFERENCES subjects(id),
  title           TEXT NOT NULL,
  description     TEXT,
  instructions    TEXT,
  due_date        TEXT NOT NULL,
  max_marks       REAL NOT NULL DEFAULT 100,
  allow_late      INTEGER NOT NULL DEFAULT 0,
  late_penalty    REAL NOT NULL DEFAULT 0,
  status          TEXT NOT NULL DEFAULT 'draft' CHECK(status IN ('draft','published','closed')),
  created_at      TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at      TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Assignment Files (teacher uploads)
CREATE TABLE IF NOT EXISTS assignment_files (
  id              TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  assignment_id   TEXT NOT NULL REFERENCES assignments(id) ON DELETE CASCADE,
  filename        TEXT NOT NULL,
  original_name   TEXT NOT NULL,
  file_size       INTEGER NOT NULL,
  mime_type       TEXT NOT NULL,
  uploaded_at     TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Student Submissions
CREATE TABLE IF NOT EXISTS submissions (
  id              TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  assignment_id   TEXT NOT NULL REFERENCES assignments(id),
  student_id      TEXT NOT NULL REFERENCES students(id),
  submitted_at    TEXT NOT NULL DEFAULT (datetime('now')),
  is_late         INTEGER NOT NULL DEFAULT 0,
  content         TEXT,
  marks_obtained  REAL,
  feedback        TEXT,
  graded_by       TEXT REFERENCES teachers(id),
  graded_at       TEXT,
  status          TEXT NOT NULL DEFAULT 'submitted' CHECK(status IN ('submitted','graded','returned')),
  created_at      TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE(assignment_id, student_id)
);

-- Submission Files (student uploads)
CREATE TABLE IF NOT EXISTS submission_files (
  id              TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  submission_id   TEXT NOT NULL REFERENCES submissions(id) ON DELETE CASCADE,
  filename        TEXT NOT NULL,
  original_name   TEXT NOT NULL,
  file_size       INTEGER NOT NULL,
  mime_type       TEXT NOT NULL,
  uploaded_at     TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Examinations
CREATE TABLE IF NOT EXISTS examinations (
  id              TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  name            TEXT NOT NULL,
  term_id         TEXT NOT NULL REFERENCES terms(id),
  academic_year_id TEXT NOT NULL REFERENCES academic_years(id),
  start_date      TEXT NOT NULL,
  end_date        TEXT NOT NULL,
  status          TEXT NOT NULL DEFAULT 'upcoming' CHECK(status IN ('upcoming','ongoing','completed','results_published')),
  created_at      TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Exam Subjects (schedule per subject)
CREATE TABLE IF NOT EXISTS exam_subjects (
  id              TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  exam_id         TEXT NOT NULL REFERENCES examinations(id),
  subject_id      TEXT NOT NULL REFERENCES subjects(id),
  section_id      TEXT NOT NULL REFERENCES sections(id),
  exam_date       TEXT NOT NULL,
  start_time      TEXT NOT NULL,
  end_time        TEXT NOT NULL,
  room_id         TEXT REFERENCES rooms(id),
  max_marks       REAL NOT NULL DEFAULT 100,
  passing_marks   REAL NOT NULL DEFAULT 40,
  created_at      TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Student Marks (results)
CREATE TABLE IF NOT EXISTS marks (
  id              TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  exam_subject_id TEXT NOT NULL REFERENCES exam_subjects(id),
  student_id      TEXT NOT NULL REFERENCES students(id),
  marks_obtained  REAL,
  grade           TEXT,
  remarks         TEXT,
  entered_by      TEXT NOT NULL REFERENCES users(id),
  approved_by     TEXT REFERENCES users(id),
  approved_at     TEXT,
  is_published    INTEGER NOT NULL DEFAULT 0,
  created_at      TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at      TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE(exam_subject_id, student_id)
);

-- Grading Scales
CREATE TABLE IF NOT EXISTS grading_scales (
  id              TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  name            TEXT NOT NULL,
  min_percentage  REAL NOT NULL,
  max_percentage  REAL NOT NULL,
  grade           TEXT NOT NULL,
  gpa_points      REAL,
  created_at      TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Fee Structures
CREATE TABLE IF NOT EXISTS fee_structures (
  id              TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  name            TEXT NOT NULL,
  class_id        TEXT REFERENCES classes(id),
  academic_year_id TEXT REFERENCES academic_years(id),
  amount          REAL NOT NULL,
  frequency       TEXT NOT NULL DEFAULT 'monthly' CHECK(frequency IN ('monthly','quarterly','annual','one-time')),
  due_day         INTEGER DEFAULT 10,
  description     TEXT,
  is_active       INTEGER NOT NULL DEFAULT 1,
  created_at      TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Fee Invoices
CREATE TABLE IF NOT EXISTS fee_invoices (
  id              TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  student_id      TEXT NOT NULL REFERENCES students(id),
  fee_structure_id TEXT REFERENCES fee_structures(id),
  invoice_number  TEXT UNIQUE NOT NULL,
  amount          REAL NOT NULL,
  discount        REAL NOT NULL DEFAULT 0,
  fine            REAL NOT NULL DEFAULT 0,
  total_amount    REAL NOT NULL,
  due_date        TEXT NOT NULL,
  month           TEXT,
  year            INTEGER,
  status          TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','partial','paid','overdue','cancelled','waived')),
  notes           TEXT,
  created_at      TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at      TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Fee Payments
CREATE TABLE IF NOT EXISTS fee_payments (
  id              TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  invoice_id      TEXT NOT NULL REFERENCES fee_invoices(id),
  amount_paid     REAL NOT NULL,
  payment_method  TEXT NOT NULL DEFAULT 'cash' CHECK(payment_method IN ('cash','cheque','bank_transfer','online','sandbox')),
  payment_date    TEXT NOT NULL DEFAULT (date('now')),
  receipt_number  TEXT UNIQUE NOT NULL,
  transaction_ref TEXT,
  recorded_by     TEXT NOT NULL REFERENCES users(id),
  notes           TEXT,
  created_at      TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Scholarships / Discounts
CREATE TABLE IF NOT EXISTS scholarships (
  id              TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  student_id      TEXT NOT NULL REFERENCES students(id),
  name            TEXT NOT NULL,
  discount_type   TEXT NOT NULL DEFAULT 'percentage' CHECK(discount_type IN ('percentage','fixed')),
  discount_value  REAL NOT NULL,
  valid_from      TEXT NOT NULL,
  valid_until     TEXT,
  approved_by     TEXT REFERENCES users(id),
  created_at      TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Announcements
CREATE TABLE IF NOT EXISTS announcements (
  id              TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  title           TEXT NOT NULL,
  content         TEXT NOT NULL,
  target_role     TEXT DEFAULT 'all',
  section_id      TEXT REFERENCES sections(id),
  priority        TEXT NOT NULL DEFAULT 'normal' CHECK(priority IN ('low','normal','high','urgent')),
  is_published    INTEGER NOT NULL DEFAULT 0,
  publish_date    TEXT,
  expire_date     TEXT,
  created_by      TEXT NOT NULL REFERENCES users(id),
  created_at      TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at      TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Notifications (in-app)
CREATE TABLE IF NOT EXISTS notifications (
  id              TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  user_id         TEXT NOT NULL REFERENCES users(id),
  title           TEXT NOT NULL,
  message         TEXT NOT NULL,
  type            TEXT NOT NULL DEFAULT 'info' CHECK(type IN ('info','warning','success','error','attendance','fee','assignment','result')),
  is_read         INTEGER NOT NULL DEFAULT 0,
  link            TEXT,
  created_at      TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Events / Calendar
CREATE TABLE IF NOT EXISTS events (
  id              TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  title           TEXT NOT NULL,
  description     TEXT,
  start_datetime  TEXT NOT NULL,
  end_datetime    TEXT NOT NULL,
  location        TEXT,
  event_type      TEXT NOT NULL DEFAULT 'general',
  is_public       INTEGER NOT NULL DEFAULT 1,
  created_by      TEXT NOT NULL REFERENCES users(id),
  created_at      TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Admission Applications
CREATE TABLE IF NOT EXISTS admission_applications (
  id              TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  application_number TEXT UNIQUE NOT NULL,
  first_name      TEXT NOT NULL,
  last_name       TEXT NOT NULL,
  date_of_birth   TEXT NOT NULL,
  gender          TEXT NOT NULL,
  applying_class  TEXT NOT NULL,
  previous_school TEXT,
  parent_name     TEXT NOT NULL,
  parent_phone    TEXT NOT NULL,
  parent_email    TEXT NOT NULL,
  address         TEXT NOT NULL,
  status          TEXT NOT NULL DEFAULT 'received' CHECK(status IN ('received','under_review','documents_required','interview_scheduled','approved','rejected','withdrawn')),
  notes           TEXT,
  reviewed_by     TEXT REFERENCES users(id),
  reviewed_at     TEXT,
  created_at      TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at      TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Admission Documents
CREATE TABLE IF NOT EXISTS admission_documents (
  id              TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  application_id  TEXT NOT NULL REFERENCES admission_applications(id) ON DELETE CASCADE,
  document_type   TEXT NOT NULL,
  filename        TEXT NOT NULL,
  original_name   TEXT NOT NULL,
  uploaded_at     TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Contact Inquiries
CREATE TABLE IF NOT EXISTS contact_inquiries (
  id          TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  name        TEXT NOT NULL,
  email       TEXT NOT NULL,
  phone       TEXT,
  subject     TEXT NOT NULL,
  message     TEXT NOT NULL,
  status      TEXT NOT NULL DEFAULT 'new' CHECK(status IN ('new','in_progress','resolved','spam')),
  created_at  TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Media / Gallery
CREATE TABLE IF NOT EXISTS media (
  id          TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  title       TEXT NOT NULL,
  description TEXT,
  filename    TEXT NOT NULL,
  original_name TEXT NOT NULL,
  category    TEXT NOT NULL DEFAULT 'general',
  is_public   INTEGER NOT NULL DEFAULT 1,
  uploaded_by TEXT NOT NULL REFERENCES users(id),
  created_at  TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Audit Logs
CREATE TABLE IF NOT EXISTS audit_logs (
  id          TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  user_id     TEXT REFERENCES users(id),
  action      TEXT NOT NULL,
  entity      TEXT NOT NULL,
  entity_id   TEXT,
  old_values  TEXT,
  new_values  TEXT,
  ip_address  TEXT,
  user_agent  TEXT,
  created_at  TEXT NOT NULL DEFAULT (datetime('now'))
);

-- System Settings
CREATE TABLE IF NOT EXISTS system_settings (
  key         TEXT PRIMARY KEY,
  value       TEXT NOT NULL,
  description TEXT,
  updated_by  TEXT REFERENCES users(id),
  updated_at  TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Messages (teacher-parent communication)
CREATE TABLE IF NOT EXISTS messages (
  id          TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  from_user   TEXT NOT NULL REFERENCES users(id),
  to_user     TEXT NOT NULL REFERENCES users(id),
  subject     TEXT NOT NULL,
  body        TEXT NOT NULL,
  is_read     INTEGER NOT NULL DEFAULT 0,
  parent_id   TEXT REFERENCES messages(id),
  created_at  TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_students_user_id ON students(user_id);
CREATE INDEX IF NOT EXISTS idx_students_section_id ON students(section_id);
CREATE INDEX IF NOT EXISTS idx_attendance_records_session ON attendance_records(session_id);
CREATE INDEX IF NOT EXISTS idx_attendance_records_student ON attendance_records(student_id);
CREATE INDEX IF NOT EXISTS idx_submissions_assignment ON submissions(assignment_id);
CREATE INDEX IF NOT EXISTS idx_submissions_student ON submissions(student_id);
CREATE INDEX IF NOT EXISTS idx_marks_exam_subject ON marks(exam_subject_id);
CREATE INDEX IF NOT EXISTS idx_marks_student ON marks(student_id);
CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_fee_invoices_student ON fee_invoices(student_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_user ON audit_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_entity ON audit_logs(entity, entity_id);

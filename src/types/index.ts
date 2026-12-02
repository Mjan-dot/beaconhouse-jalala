// src/types/index.ts — Shared TypeScript types

export type Role = 'admin' | 'teacher' | 'student' | 'parent' | 'finance' | 'admissions'

export interface SessionUser {
  id: string
  email: string
  role: Role
  name: string
}

export interface Student {
  id: string
  user_id: string
  student_id: string
  first_name: string
  last_name: string
  date_of_birth?: string
  gender?: string
  address?: string
  phone?: string
  enrollment_status: string
  section_id?: string
  academic_year_id?: string
  email?: string
}

export interface Teacher {
  id: string
  user_id: string
  employee_id: string
  first_name: string
  last_name: string
  phone?: string
  qualification?: string
  specialization?: string
  status: string
  email?: string
}

export interface Parent {
  id: string
  user_id: string
  first_name: string
  last_name: string
  phone?: string
  email?: string
}

export interface AttendanceRecord {
  id: string
  session_id: string
  student_id: string
  status: 'present' | 'absent' | 'late' | 'excused'
  check_in_time?: string
  notes?: string
}

export interface ApiResponse<T = unknown> {
  success: boolean
  data?: T
  error?: string
  message?: string
}

export interface Notification {
  id: string
  user_id: string
  title: string
  message: string
  type: 'info' | 'warning' | 'success' | 'error' | 'attendance' | 'fee' | 'assignment' | 'result'
  is_read: boolean
  link?: string
  created_at: string
}

'use client'

import React, { useState, useEffect } from 'react'
import {
  ClipboardCheck,
  Calendar,
  Users,
  CheckCircle2,
  XCircle,
  Clock,
  AlertCircle,
  Save,
  QrCode,
  Key,
  RefreshCw,
  ShieldCheck,
  Check,
  Smartphone,
  Sparkles
} from 'lucide-react'

interface StudentItem {
  id: string
  student_id: string
  first_name: string
  last_name: string
  status: 'present' | 'absent' | 'late' | 'excused'
  notes?: string
  check_in_time?: string | null
}

export default function AttendancePage() {
  const [role, setRole] = useState<string>('teacher')
  const [sections, setSections] = useState<Array<{ id: string; name: string; class_name: string }>>([])
  const [selectedSection, setSelectedSection] = useState<string>('')
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0])
  const [students, setStudents] = useState<StudentItem[]>([])
  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  // Teacher Online PIN Generation state
  const [showCodeModal, setShowCodeModal] = useState(false)
  const [activeCode, setActiveCode] = useState<string | null>(null)
  const [codeExpiresAt, setCodeExpiresAt] = useState<string | null>(null)
  const [generatingCode, setGeneratingCode] = useState(false)
  const [timeLeft, setTimeLeft] = useState<string>('')

  // Student Check-In state
  const [studentCodeInput, setStudentCodeInput] = useState('')
  const [checkingIn, setCheckingIn] = useState(false)
  const [checkInResult, setCheckInResult] = useState<{ success: boolean; message: string; time?: string } | null>(null)

  // Student/Parent individual history
  const [history, setHistory] = useState<Array<{ date: string; status: string; subject_name: string; check_in_time?: string }>>([])
  const [overallStats, setOverallStats] = useState<{ percentage: number; present: number; total: number } | null>(null)

  useEffect(() => {
    async function init() {
      try {
        const userRes = await fetch('/api/auth/me')
        if (userRes.ok) {
          const userData = await userRes.json()
          const userRole = userData.user.role
          setRole(userRole)

          if (userRole === 'student' || userRole === 'parent') {
            loadStudentHistory()
          } else {
            loadSections()
          }
        }
      } catch (err) {
        console.error('Attendance init error:', err)
      }
    }
    init()
  }, [])

  // Timer for code expiration countdown
  useEffect(() => {
    if (!codeExpiresAt) return
    const interval = setInterval(() => {
      const now = new Date().getTime()
      const expiry = new Date(codeExpiresAt).getTime()
      const diff = expiry - now
      if (diff <= 0) {
        setTimeLeft('Expired')
        clearInterval(interval)
      } else {
        const mins = Math.floor((diff / (1000 * 60)) % 60)
        const secs = Math.floor((diff / 1000) % 60)
        setTimeLeft(`${mins}m ${secs < 10 ? '0' : ''}${secs}s`)
      }
    }, 1000)
    return () => clearInterval(interval)
  }, [codeExpiresAt])

  const loadSections = async () => {
    try {
      const res = await fetch('/api/attendance?summary=true')
      if (res.ok) {
        const json = await res.json()
        if (json.data?.sections && json.data.sections.length > 0) {
          setSections(json.data.sections)
          const firstId = json.data.sections[0].section_id || json.data.sections[0].id
          setSelectedSection(firstId)
          loadRoster(firstId, selectedDate)
        }
      }
    } catch (err) {
      console.error('Load sections error:', err)
    }
  }

  const loadRoster = async (sectionId: string, date: string) => {
    if (!sectionId) return
    setLoading(true)
    setMessage(null)
    try {
      const res = await fetch(`/api/attendance?section_id=${sectionId}&date=${date}`)
      if (res.ok) {
        const json = await res.json()
        if (json.data) {
          const rawStudents = json.data.students || []
          const recordsMap = new Map<string, any>()
          ;(json.data.records || []).forEach((r: any) => {
            recordsMap.set(r.student_id, r)
          })

          const mapped: StudentItem[] = rawStudents.map((st: any) => {
            const rec = recordsMap.get(st.id)
            return {
              id: st.id,
              student_id: st.roll_no || st.id,
              first_name: st.name?.split(' ')[0] || '',
              last_name: st.name?.split(' ').slice(1).join(' ') || '',
              status: rec ? rec.status : 'present',
              notes: rec?.notes || '',
              check_in_time: rec?.check_in_time || null,
            }
          })
          setStudents(mapped)
        }
      }
    } catch (err) {
      console.error('Failed to load roster:', err)
    } finally {
      setLoading(false)
    }
  }

  const loadStudentHistory = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/attendance')
      if (res.ok) {
        const json = await res.json()
        if (json.data) {
          setHistory(json.data.history || json.data.records || [])
          setOverallStats({
            percentage: json.data.percentage || 100,
            present: json.data.presentCount || 0,
            total: json.data.totalSessions || 0,
          })
        }
      }
    } catch (err) {
      console.error('History load error:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleStatusChange = (studentId: string, status: 'present' | 'absent' | 'late' | 'excused') => {
    setStudents((prev) =>
      prev.map((s) => (s.id === studentId ? { ...s, status } : s))
    )
  }

  const handleMarkAll = (status: 'present' | 'absent') => {
    setStudents((prev) => prev.map((s) => ({ ...s, status })))
  }

  const handleSaveAttendance = async () => {
    if (!selectedSection) return
    setSubmitting(true)
    setMessage(null)

    try {
      const payload = {
        sectionId: selectedSection,
        date: selectedDate,
        records: students.map((s) => ({
          studentId: s.id,
          status: s.status,
          notes: s.notes,
        })),
      }

      const res = await fetch('/api/attendance/mark', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      const json = await res.json()
      if (res.ok && json.success) {
        setMessage({ type: 'success', text: `Attendance successfully saved for ${students.length} students.` })
      } else {
        setMessage({ type: 'error', text: json.error || 'Failed to record attendance.' })
      }
    } catch (err) {
      setMessage({ type: 'error', text: 'Network connection failed while saving attendance.' })
    } finally {
      setSubmitting(false)
    }
  }

  // Teacher Generate Online Verification PIN
  const handleGenerateCode = async () => {
    if (!selectedSection) return
    setGeneratingCode(true)
    try {
      const res = await fetch('/api/attendance/session-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sectionId: selectedSection, durationMinutes: 15 }),
      })
      const data = await res.json()
      if (res.ok && data.success) {
        setActiveCode(data.code)
        setCodeExpiresAt(data.expiresAt)
        setShowCodeModal(true)
      } else {
        alert(data.error || 'Failed to generate code')
      }
    } catch (err) {
      alert('Network error while generating verification PIN')
    } finally {
      setGeneratingCode(false)
    }
  }

  // Student Self Check-In
  const handleStudentCheckIn = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!studentCodeInput || studentCodeInput.length < 6) return
    setCheckingIn(true)
    setCheckInResult(null)
    try {
      const res = await fetch('/api/attendance/check-in', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: studentCodeInput.trim() }),
      })
      const json = await res.json()
      if (res.ok && json.success) {
        setCheckInResult({
          success: true,
          message: json.message || 'Check-in confirmed! You are marked Present.',
          time: new Date().toLocaleTimeString(),
        })
        loadStudentHistory()
      } else {
        setCheckInResult({
          success: false,
          message: json.error || 'Check-in failed. Please verify the code with your instructor.',
        })
      }
    } catch (err) {
      setCheckInResult({
        success: false,
        message: 'Network error occurred during check-in verification.',
      })
    } finally {
      setCheckingIn(false)
    }
  }

  // ==================== STUDENT / PARENT VIEW ====================
  if (role === 'student' || role === 'parent') {
    return (
      <div className="space-y-6">
        {/* Header Stats */}
        <div className="p-6 rounded-3xl bg-slate-800/80 border border-slate-700/80">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-950/60 border border-emerald-800 text-[11px] font-semibold text-emerald-400 mb-2">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Verified Academic Attendance</span>
              </div>
              <h2 className="text-xl font-bold text-white">Student Attendance Record</h2>
              <p className="text-xs text-slate-400 mt-1">Official roll-call log and verified classroom check-in portal</p>
            </div>
            {overallStats && (
              <div className="flex items-center gap-4 bg-slate-900 px-5 py-3 rounded-2xl border border-slate-700">
                <div>
                  <p className="text-[10px] text-slate-400 uppercase font-semibold">Attendance Rate</p>
                  <p className="text-2xl font-bold text-emerald-400">{overallStats.percentage}%</p>
                </div>
                <div className="h-8 w-px bg-slate-700" />
                <div>
                  <p className="text-[10px] text-slate-400 uppercase font-semibold">Sessions Attended</p>
                  <p className="text-sm font-bold text-white">{overallStats.present} / {overallStats.total}</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Student Self-Check-in Card (Visible to Students) */}
        {role === 'student' && (
          <div className="p-6 rounded-3xl bg-gradient-to-br from-primary-950/80 via-slate-900 to-slate-900 border border-primary-800/40 shadow-xl relative overflow-hidden">
            <div className="absolute -right-8 -bottom-8 opacity-10 pointer-events-none">
              <QrCode className="w-56 h-56 text-primary-400" />
            </div>

            <div className="max-w-xl">
              <div className="flex items-center gap-2.5 text-primary-400 mb-2">
                <Smartphone className="w-5 h-5" />
                <span className="text-xs font-bold uppercase tracking-wider">Live Classroom Check-In</span>
              </div>
              <h3 className="text-lg font-bold text-white">Enter Classroom Verification Code</h3>
              <p className="text-xs text-slate-400 mt-1 mb-5">
                During class sessions, your teacher displays a rotating 6-digit verification PIN. Enter it below to verify your presence.
              </p>

              <form onSubmit={handleStudentCheckIn} className="flex flex-col sm:flex-row items-stretch gap-3">
                <div className="relative flex-1">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Key className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    maxLength={6}
                    value={studentCodeInput}
                    onChange={(e) => setStudentCodeInput(e.target.value.replace(/[^0-9]/g, ''))}
                    placeholder="e.g. 748291"
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-800/90 border border-slate-700 text-white font-mono text-center tracking-widest text-lg font-bold placeholder:font-sans placeholder:tracking-normal placeholder:text-xs placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
                <button
                  type="submit"
                  disabled={checkingIn || studentCodeInput.length !== 6}
                  className="px-6 py-3 rounded-xl bg-primary-600 hover:bg-primary-500 disabled:opacity-50 text-white text-xs font-bold shadow-lg shadow-primary-600/30 transition-all flex items-center justify-center gap-2 whitespace-nowrap"
                >
                  {checkingIn ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Verifying...</span>
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="w-4 h-4" />
                      <span>Check In Now</span>
                    </>
                  )}
                </button>
              </form>

              {checkInResult && (
                <div
                  className={`mt-4 p-3.5 rounded-xl flex items-center gap-2.5 text-xs ${
                    checkInResult.success
                      ? 'bg-emerald-500/15 border border-emerald-500/30 text-emerald-300'
                      : 'bg-red-500/15 border border-red-500/30 text-red-300'
                  }`}
                >
                  {checkInResult.success ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
                  ) : (
                    <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
                  )}
                  <div>
                    <span className="font-semibold">{checkInResult.message}</span>
                    {checkInResult.time && (
                      <span className="block text-[11px] text-emerald-400/80 mt-0.5 font-mono">
                        Verification Timestamp: {checkInResult.time}
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* History Table */}
        <div className="bg-slate-800/80 border border-slate-700/80 rounded-3xl p-6">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Past Sessions History</h3>
          {history.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-900 text-slate-400 uppercase">
                  <tr>
                    <th className="px-4 py-3 rounded-l-xl">Date</th>
                    <th className="px-4 py-3">Subject / Session</th>
                    <th className="px-4 py-3">Verification</th>
                    <th className="px-4 py-3 rounded-r-xl">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-700/50">
                  {history.map((item, idx) => (
                    <tr key={idx} className="hover:bg-slate-900/50">
                      <td className="px-4 py-3 font-medium text-white">{item.date}</td>
                      <td className="px-4 py-3 text-slate-300">{item.subject_name || 'Classroom Session'}</td>
                      <td className="px-4 py-3 text-slate-400">
                        {item.check_in_time ? (
                          <span className="inline-flex items-center gap-1.5 text-emerald-400 font-mono text-[11px]">
                            <Check className="w-3.5 h-3.5" /> Checked In ({item.check_in_time})
                          </span>
                        ) : (
                          <span className="text-slate-500 text-[11px]">Teacher Roll Call</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${
                          item.status === 'present' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' :
                          item.status === 'absent' ? 'bg-red-500/20 text-red-400 border border-red-500/30' :
                          item.status === 'late' ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' : 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                        }`}>
                          {item.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-xs text-slate-400 py-6 text-center">No attendance sessions recorded yet.</p>
          )}
        </div>
      </div>
    )
  }

  // ==================== TEACHER & ADMIN VIEW ====================
  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="p-6 sm:p-8 rounded-3xl bg-slate-800/80 border border-slate-700/80">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-slate-700">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary-950/60 border border-primary-800 text-[11px] font-semibold text-primary-400 mb-2">
              <ClipboardCheck className="w-3.5 h-3.5" />
              <span>Digital Attendance & Verification</span>
            </div>
            <h2 className="text-2xl font-bold text-white">Daily Attendance Register</h2>
            <p className="text-xs text-slate-400 mt-1">
              Mark roll-call records or generate a live classroom PIN / QR for student self-check-in.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Generate Online PIN Modal Button */}
            <button
              onClick={handleGenerateCode}
              disabled={generatingCode || !selectedSection}
              className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-xs font-semibold text-white shadow-lg shadow-emerald-600/20 transition-all flex items-center gap-2"
            >
              <QrCode className="w-4 h-4" />
              <span>{generatingCode ? 'Generating...' : 'Classroom PIN / QR'}</span>
            </button>

            <button
              onClick={() => handleMarkAll('present')}
              className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-emerald-400 transition-colors"
            >
              Mark All Present
            </button>
            <button
              onClick={() => handleMarkAll('absent')}
              className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-red-400 transition-colors"
            >
              Mark All Absent
            </button>
            <button
              onClick={handleSaveAttendance}
              disabled={submitting || students.length === 0}
              className="px-6 py-2.5 rounded-xl bg-primary-600 hover:bg-primary-500 disabled:opacity-50 text-xs font-semibold text-white shadow-lg shadow-primary-600/30 transition-all flex items-center gap-2"
            >
              <Save className="w-4 h-4" />
              <span>{submitting ? 'Saving...' : 'Save Register'}</span>
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6">
          <div>
            <label className="block text-[11px] font-semibold text-slate-300 uppercase tracking-wider mb-2">
              Class & Section
            </label>
            <select
              value={selectedSection}
              onChange={(e) => {
                setSelectedSection(e.target.value)
                loadRoster(e.target.value, selectedDate)
              }}
              className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              {sections.length > 0 ? (
                sections.map((s) => (
                  <option key={s.id || (s as any).section_id} value={s.id || (s as any).section_id}>
                    {(s as any).class_name} - {s.name || (s as any).section_name}
                  </option>
                ))
              ) : (
                <option value="">No sections found</option>
              )}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-300 uppercase tracking-wider mb-2">
              Attendance Date
            </label>
            <input
              type="date"
              max={new Date().toISOString().split('T')[0]}
              value={selectedDate}
              onChange={(e) => {
                setSelectedDate(e.target.value)
                if (selectedSection) loadRoster(selectedSection, e.target.value)
              }}
              className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>

          <div className="flex items-end">
            <button
              onClick={() => selectedSection && loadRoster(selectedSection, selectedDate)}
              className="w-full py-2.5 bg-slate-900 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl border border-slate-700 transition-colors"
            >
              Refresh Roster
            </button>
          </div>
        </div>

        {message && (
          <div
            className={`mt-4 p-3.5 rounded-xl flex items-center gap-2.5 text-xs ${
              message.type === 'success'
                ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-300'
                : 'bg-red-500/10 border border-red-500/30 text-red-300'
            }`}
          >
            {message.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{message.text}</span>
          </div>
        )}
      </div>

      {/* Student List Register */}
      <div className="bg-slate-800/80 border border-slate-700/80 rounded-3xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider">
            Student Roster ({students.length} Learners)
          </h3>
          <span className="text-xs text-slate-400">Date: {selectedDate}</span>
        </div>

        {loading ? (
          <div className="py-12 text-center text-slate-400 text-xs">
            <div className="w-6 h-6 border-2 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
            Loading enrolled students...
          </div>
        ) : students.length > 0 ? (
          <div className="divide-y divide-slate-700/50">
            {students.map((student) => (
              <div
                key={student.id}
                className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-white">
                      {student.first_name} {student.last_name}
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono">
                      ({student.student_id})
                    </span>
                    {student.check_in_time && (
                      <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-[10px] font-mono font-semibold text-emerald-400 flex items-center gap-1">
                        <Check className="w-3 h-3" /> Online {student.check_in_time}
                      </span>
                    )}
                  </div>
                </div>

                {/* Status Toggle Pills */}
                <div className="flex items-center gap-1.5">
                  {(['present', 'absent', 'late', 'excused'] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => handleStatusChange(student.id, st)}
                      className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold uppercase tracking-wider transition-all ${
                        student.status === st
                          ? st === 'present'
                            ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30'
                            : st === 'absent'
                            ? 'bg-red-600 text-white shadow-md shadow-red-600/30'
                            : st === 'late'
                            ? 'bg-amber-600 text-white shadow-md shadow-amber-600/30'
                            : 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                          : 'bg-slate-900/80 text-slate-400 hover:text-white border border-slate-700/60'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-slate-400 py-8 text-center">
            No students found in this section. Please select another section.
          </p>
        )}
      </div>

      {/* Classroom PIN / QR Code Modal */}
      {showCodeModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl relative text-center">
            <div className="w-14 h-14 bg-emerald-500/20 border border-emerald-500/40 rounded-2xl flex items-center justify-center mx-auto mb-4 text-emerald-400">
              <QrCode className="w-7 h-7" />
            </div>

            <h3 className="text-xl font-bold text-white">Classroom Online Check-In</h3>
            <p className="text-xs text-slate-400 mt-1.5 max-w-sm mx-auto">
              Project this PIN or share it on screen. Students enter this 6-digit code on their portal to automatically verify presence.
            </p>

            {/* Verification Code Box */}
            <div className="my-6 p-6 rounded-2xl bg-slate-950 border-2 border-dashed border-emerald-500/40">
              <span className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold block mb-2">
                Active Verification PIN
              </span>
              <div className="font-mono text-4xl sm:text-5xl font-extrabold tracking-widest text-emerald-400 select-all">
                {activeCode}
              </div>
              <div className="mt-3 flex items-center justify-center gap-1.5 text-xs text-slate-400">
                <Clock className="w-3.5 h-3.5 text-amber-400" />
                <span>Expires in:</span>
                <span className="font-mono font-bold text-amber-400">{timeLeft || 'Calculating...'}</span>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={handleGenerateCode}
                disabled={generatingCode}
                className="flex-1 py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 border border-slate-700 transition-colors flex items-center justify-center gap-2"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Regenerate</span>
              </button>
              <button
                onClick={() => {
                  setShowCodeModal(false)
                  if (selectedSection) loadRoster(selectedSection, selectedDate)
                }}
                className="flex-1 py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold text-white shadow-lg shadow-emerald-600/30 transition-all"
              >
                Close & Refresh
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

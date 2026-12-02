'use client'

import React, { useState, useEffect } from 'react'
import {
  FileText,
  Plus,
  Calendar,
  CheckCircle2,
  Clock,
  Send,
  AlertCircle,
  BookOpen
} from 'lucide-react'

interface Assignment {
  id: string
  title: string
  description?: string
  subject_name: string
  due_date: string
  max_marks: number
  allow_late: number
  teacher_name?: string
  submission_count?: number
  submission_id?: string
  submission_status?: string
  marks_obtained?: number
}

export default function AssignmentsPage() {
  const [role, setRole] = useState<string>('student')
  const [assignments, setAssignments] = useState<Assignment[]>([])
  const [loading, setLoading] = useState(true)

  // Creation modal state (Teachers / Admin)
  const [showCreate, setShowCreate] = useState(false)
  const [newTitle, setNewTitle] = useState('')
  const [newDesc, setNewDesc] = useState('')
  const [newDueDate, setNewDueDate] = useState('')
  const [newMaxMarks, setNewMaxMarks] = useState(100)
  const [sections, setSections] = useState<any[]>([])
  const [subjects, setSubjects] = useState<any[]>([])
  const [selectedSection, setSelectedSection] = useState('')
  const [selectedSubject, setSelectedSubject] = useState('')
  const [createLoading, setCreateLoading] = useState(false)

  // Submission modal state (Students)
  const [activeSubmission, setActiveSubmission] = useState<Assignment | null>(null)
  const [submissionContent, setSubmissionContent] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  useEffect(() => {
    loadUserAndAssignments()
  }, [])

  const loadUserAndAssignments = async () => {
    setLoading(true)
    try {
      const userRes = await fetch('/api/auth/me')
      if (userRes.ok) {
        const u = await userRes.json()
        setRole(u.user.role)
      }

      const res = await fetch('/api/assignments')
      if (res.ok) {
        const json = await res.json()
        setAssignments(json.data || [])
      }

      // If teacher or admin, load classes and subjects for assignment creation
      const secRes = await fetch('/api/attendance?summary=true')
      if (secRes.ok) {
        const secJson = await secRes.json()
        if (secJson.data?.sections) {
          setSections(secJson.data.sections)
          if (secJson.data.sections.length > 0) {
            setSelectedSection(secJson.data.sections[0].section_id)
          }
        }
      }
    } catch (err) {
      console.error('Failed to load assignments:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleCreateAssignment = async (e: React.FormEvent) => {
    e.preventDefault()
    setCreateLoading(true)
    setMessage(null)

    try {
      const res = await fetch('/api/assignments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sectionId: selectedSection,
          subjectId: selectedSubject || 'default',
          title: newTitle,
          description: newDesc,
          dueDate: newDueDate,
          maxMarks: newMaxMarks,
          allowLate: 1,
        }),
      })

      const json = await res.json()
      if (res.ok) {
        setMessage({ type: 'success', text: 'Assignment successfully posted to the class.' })
        setShowCreate(false)
        setNewTitle('')
        setNewDesc('')
        setNewDueDate('')
        loadUserAndAssignments()
      } else {
        setMessage({ type: 'error', text: json.error || 'Failed to create assignment' })
      }
    } catch (err) {
      setMessage({ type: 'error', text: 'Network connection failed' })
    } finally {
      setCreateLoading(false)
    }
  }

  const handleSubmitWork = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!activeSubmission) return
    setSubmitting(true)
    setMessage(null)

    try {
      const res = await fetch('/api/assignments/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          assignmentId: activeSubmission.id,
          content: submissionContent,
        }),
      })

      const json = await res.json()
      if (res.ok) {
        setMessage({ type: 'success', text: 'Your coursework response has been submitted!' })
        setActiveSubmission(null)
        setSubmissionContent('')
        loadUserAndAssignments()
      } else {
        setMessage({ type: 'error', text: json.error || 'Submission failed' })
      }
    } catch (err) {
      setMessage({ type: 'error', text: 'Network communication error' })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-6">
      
      {/* ── HEADER ── */}
      <div className="p-6 sm:p-8 rounded-3xl bg-slate-800/80 border border-slate-700/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary-950/60 border border-primary-800 text-[11px] font-semibold text-primary-400 mb-2">
            <FileText className="w-3.5 h-3.5" />
            <span>Coursework & Digital Submission</span>
          </div>
          <h2 className="text-2xl font-bold text-white">Academic Assignments</h2>
          <p className="text-xs text-slate-400 mt-1">
            Access curriculum coursework tasks, deadlines, and grade feedback.
          </p>
        </div>

        {(role === 'teacher' || role === 'admin') && (
          <button
            onClick={() => setShowCreate(true)}
            className="px-5 py-2.5 rounded-xl bg-primary-600 hover:bg-primary-500 text-xs font-semibold text-white shadow-lg shadow-primary-600/30 transition-all flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>Post New Assignment</span>
          </button>
        )}
      </div>

      {message && (
        <div
          className={`p-4 rounded-2xl flex items-center gap-2.5 text-xs ${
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

      {/* ── ASSIGNMENTS LIST ── */}
      <div className="bg-slate-800/80 border border-slate-700/80 rounded-3xl p-6">
        <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-6">
          Assigned Tasks ({assignments.length})
        </h3>

        {loading ? (
          <div className="py-12 text-center text-slate-400 text-xs">
            <div className="w-6 h-6 border-2 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
            Loading assignments...
          </div>
        ) : assignments.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {assignments.map((item) => (
              <div
                key={item.id}
                className="p-6 rounded-2xl bg-slate-900 border border-slate-700/60 flex flex-col justify-between hover:border-slate-600 transition-all"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider bg-primary-500/20 text-primary-300 border border-primary-500/30">
                      {item.subject_name || 'General'}
                    </span>
                    <div className="flex items-center gap-1.5 text-xs text-amber-400 font-medium">
                      <Clock className="w-3.5 h-3.5" />
                      <span>Due: {item.due_date}</span>
                    </div>
                  </div>

                  <h4 className="text-base font-bold text-white mb-2">{item.title}</h4>
                  <p className="text-xs text-slate-300 leading-relaxed line-clamp-3">
                    {item.description || 'No additional instructions specified.'}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-800 flex items-center justify-between text-xs">
                  <span className="text-slate-400">Max Marks: {item.max_marks}</span>

                  {role === 'student' && (
                    <div>
                      {item.submission_status ? (
                        <span className="px-3 py-1 rounded-full text-[10px] font-bold uppercase bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                          {item.marks_obtained !== null && item.marks_obtained !== undefined
                            ? `Graded: ${item.marks_obtained}/${item.max_marks}`
                            : 'Submitted'}
                        </span>
                      ) : (
                        <button
                          onClick={() => setActiveSubmission(item)}
                          className="px-3.5 py-1.5 rounded-xl bg-primary-600 hover:bg-primary-500 text-white font-semibold text-[11px] transition-colors"
                        >
                          Submit Work
                        </button>
                      )}
                    </div>
                  )}

                  {(role === 'teacher' || role === 'admin') && (
                    <span className="text-emerald-400 font-semibold text-xs">
                      {item.submission_count || 0} Submissions
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-slate-400 py-8 text-center">No assignments found for this class.</p>
        )}
      </div>

      {/* ── CREATE MODAL (TEACHER / ADMIN) ── */}
      {showCreate && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-slate-900 border border-slate-700 rounded-3xl p-6 sm:p-8">
            <h3 className="text-lg font-bold text-white mb-4">Post New Assignment</h3>

            <form onSubmit={handleCreateAssignment} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 uppercase font-semibold mb-1">Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Chapter 4 Trigonometry Problem Set"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 uppercase font-semibold mb-1">Instructions / Description</label>
                <textarea
                  rows={3}
                  placeholder="Provide instructions, question numbers, or submission criteria..."
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 uppercase font-semibold mb-1">Due Date *</label>
                  <input
                    type="date"
                    required
                    value={newDueDate}
                    onChange={(e) => setNewDueDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 uppercase font-semibold mb-1">Max Marks</label>
                  <input
                    type="number"
                    min="5"
                    max="100"
                    value={newMaxMarks}
                    onChange={(e) => setNewMaxMarks(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
              </div>

              <div className="pt-4 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowCreate(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createLoading}
                  className="px-6 py-2 rounded-xl bg-primary-600 hover:bg-primary-500 disabled:opacity-50 text-white font-semibold"
                >
                  {createLoading ? 'Publishing...' : 'Publish to Class'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── STUDENT SUBMISSION MODAL ── */}
      {activeSubmission && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-slate-900 border border-slate-700 rounded-3xl p-6 sm:p-8">
            <h3 className="text-lg font-bold text-white mb-2">Submit Assignment Response</h3>
            <p className="text-xs text-primary-400 font-semibold mb-4">{activeSubmission.title}</p>

            <form onSubmit={handleSubmitWork} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 uppercase font-semibold mb-1">
                  Your Answer / Solution / Online Reference *
                </label>
                <textarea
                  required
                  rows={6}
                  placeholder="Enter your completed assignment response or paste document links here..."
                  value={submissionContent}
                  onChange={(e) => setSubmissionContent(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none"
                />
              </div>

              <div className="pt-4 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setActiveSubmission(null)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2 rounded-xl bg-primary-600 hover:bg-primary-500 disabled:opacity-50 text-white font-semibold flex items-center gap-2"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{submitting ? 'Submitting...' : 'Confirm Submission'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  )
}

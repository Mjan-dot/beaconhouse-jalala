'use client'

import React, { useState, useEffect } from 'react'
import {
  Users,
  Search,
  Plus,
  UserPlus,
  CheckCircle2,
  AlertCircle,
  Mail,
  GraduationCap
} from 'lucide-react'

interface Student {
  id: string
  student_id: string
  first_name: string
  last_name: string
  gender: string
  email: string
  class_name?: string
  section_name?: string
  enrollment_status: string
}

export default function StudentsDirectoryPage() {
  const [students, setStudents] = useState<Student[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [showAdd, setShowAdd] = useState(false)

  // Form states
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [email, setEmail] = useState('')
  const [gender, setGender] = useState('male')
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  useEffect(() => {
    loadStudents()
  }, [])

  const loadStudents = async (query = '') => {
    setLoading(true)
    try {
      const res = await fetch(`/api/students?search=${encodeURIComponent(query)}`)
      if (res.ok) {
        const json = await res.json()
        setStudents(json.data || [])
      }
    } catch (err) {
      console.error('Failed to load students:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    loadStudents(search)
  }

  const handleAddStudent = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setMessage(null)

    try {
      const res = await fetch('/api/students', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ firstName, lastName, email, gender }),
      })

      const json = await res.json()
      if (res.ok && json.success) {
        setMessage({
          type: 'success',
          text: `Student registered successfully! Roll Code: ${json.studentCode} (Default Password: Demo@1234)`,
        })
        setShowAdd(false)
        setFirstName('')
        setLastName('')
        setEmail('')
        loadStudents()
      } else {
        setMessage({ type: 'error', text: json.error || 'Failed to add student.' })
      }
    } catch (err) {
      setMessage({ type: 'error', text: 'Network connection failed' })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      
      {/* ── HEADER ── */}
      <div className="p-6 sm:p-8 rounded-3xl bg-slate-800/80 border border-slate-700/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary-950/60 border border-primary-800 text-[11px] font-semibold text-primary-400 mb-2">
            <Users className="w-3.5 h-3.5" />
            <span>Learner Directory & Records</span>
          </div>
          <h2 className="text-2xl font-bold text-white">Student Directory</h2>
          <p className="text-xs text-slate-400 mt-1">
            Official student enrollment database, registration profiles, and credentials.
          </p>
        </div>

        <button
          onClick={() => setShowAdd(true)}
          className="px-5 py-2.5 rounded-xl bg-primary-600 hover:bg-primary-500 text-xs font-semibold text-white shadow-lg shadow-primary-600/30 transition-all flex items-center gap-2"
        >
          <UserPlus className="w-4 h-4" />
          <span>Register New Student</span>
        </button>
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

      {/* ── SEARCH & TABLE ── */}
      <div className="bg-slate-800/80 border border-slate-700/80 rounded-3xl p-6">
        <form onSubmit={handleSearch} className="mb-6 flex gap-3 max-w-md">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
            <input
              type="text"
              placeholder="Search by name or student ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 bg-slate-900 hover:bg-slate-700 text-xs font-semibold text-slate-200 rounded-xl border border-slate-700 transition-colors"
          >
            Search
          </button>
        </form>

        {loading ? (
          <div className="py-12 text-center text-slate-400 text-xs">
            <div className="w-6 h-6 border-2 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
            Loading student records...
          </div>
        ) : students.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-900 text-slate-400 uppercase">
                <tr>
                  <th className="px-4 py-3 rounded-l-xl">Student ID</th>
                  <th className="px-4 py-3">Full Name</th>
                  <th className="px-4 py-3">Portal Email</th>
                  <th className="px-4 py-3">Class / Section</th>
                  <th className="px-4 py-3">Gender</th>
                  <th className="px-4 py-3 rounded-r-xl">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700/50">
                {students.map((st) => (
                  <tr key={st.id} className="hover:bg-slate-900/50">
                    <td className="px-4 py-3 font-mono font-bold text-white">{st.student_id}</td>
                    <td className="px-4 py-3 font-semibold text-slate-200">
                      {st.first_name} {st.last_name}
                    </td>
                    <td className="px-4 py-3 text-slate-400">{st.email}</td>
                    <td className="px-4 py-3 text-slate-300">
                      {st.class_name ? `${st.class_name} (${st.section_name})` : 'Class 10 (10-A)'}
                    </td>
                    <td className="px-4 py-3 text-slate-400 capitalize">{st.gender}</td>
                    <td className="px-4 py-3">
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                        {st.enrollment_status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-xs text-slate-400 py-8 text-center">No students found matching your search.</p>
        )}
      </div>

      {/* ── REGISTER MODAL ── */}
      {showAdd && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-slate-900 border border-slate-700 rounded-3xl p-6 sm:p-8">
            <h3 className="text-lg font-bold text-white mb-4">Register New Student</h3>

            <form onSubmit={handleAddStudent} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 uppercase font-semibold mb-1">First Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Bilal"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 uppercase font-semibold mb-1">Last Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Khan"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 uppercase font-semibold mb-1">Student Portal Email *</label>
                <input
                  type="email"
                  required
                  placeholder="student@demo.bh"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 uppercase font-semibold mb-1">Gender</label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div className="pt-4 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowAdd(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2 rounded-xl bg-primary-600 hover:bg-primary-500 disabled:opacity-50 text-white font-semibold"
                >
                  {saving ? 'Creating...' : 'Register'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  )
}

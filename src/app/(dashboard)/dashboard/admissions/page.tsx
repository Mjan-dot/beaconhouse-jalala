'use client'

import React, { useState, useEffect } from 'react'
import {
  UserPlus,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  AlertCircle,
  FileText,
  Mail,
  Phone
} from 'lucide-react'

interface Application {
  id: string
  application_number: string
  first_name: string
  last_name: string
  applying_class: string
  parent_name: string
  parent_phone: string
  parent_email: string
  status: string
  created_at: string
}

export default function AdmissionsDeskPage() {
  const [applications, setApplications] = useState<Application[]>([])
  const [loading, setLoading] = useState(true)
  const [filterStatus, setFilterStatus] = useState('all')
  const [selectedApp, setSelectedApp] = useState<Application | null>(null)
  const [newStatus, setNewStatus] = useState('')
  const [reviewNotes, setReviewNotes] = useState('')
  const [updating, setUpdating] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  useEffect(() => {
    loadApplications()
  }, [filterStatus])

  const loadApplications = async () => {
    setLoading(true)
    try {
      const res = await fetch(`/api/admissions?status=${filterStatus}`)
      if (res.ok) {
        const json = await res.json()
        setApplications(json.data || [])
      }
    } catch (err) {
      console.error('Failed to load applications:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleUpdateStatus = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedApp) return
    setUpdating(true)
    setMessage(null)

    try {
      const res = await fetch('/api/admissions', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: selectedApp.id,
          status: newStatus,
          notes: reviewNotes,
        }),
      })

      const json = await res.json()
      if (res.ok && json.success) {
        setMessage({ type: 'success', text: 'Application status successfully updated!' })
        setSelectedApp(null)
        loadApplications()
      } else {
        setMessage({ type: 'error', text: json.error || 'Failed to update' })
      }
    } catch (err) {
      setMessage({ type: 'error', text: 'Network connection error' })
    } finally {
      setUpdating(false)
    }
  }

  return (
    <div className="space-y-6">
      
      {/* ── HEADER ── */}
      <div className="p-6 sm:p-8 rounded-3xl bg-slate-800/80 border border-slate-700/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary-950/60 border border-primary-800 text-[11px] font-semibold text-primary-400 mb-2">
            <UserPlus className="w-3.5 h-3.5" />
            <span>Admissions Desk & Applicant Tracking</span>
          </div>
          <h2 className="text-2xl font-bold text-white">Admissions Management</h2>
          <p className="text-xs text-slate-400 mt-1">
            Review submitted admission inquiries, document eligibility, and approval statuses.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
          >
            <option value="all">All Application Statuses</option>
            <option value="received">Received / New</option>
            <option value="under_review">Under Review</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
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

      {/* ── APPLICATIONS TABLE ── */}
      <div className="bg-slate-800/80 border border-slate-700/80 rounded-3xl p-6">
        <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-6">
          Applications ({applications.length})
        </h3>

        {loading ? (
          <div className="py-12 text-center text-slate-400 text-xs">
            <div className="w-6 h-6 border-2 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
            Loading submitted applications...
          </div>
        ) : applications.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-900 text-slate-400 uppercase">
                <tr>
                  <th className="px-4 py-3 rounded-l-xl">Application Code</th>
                  <th className="px-4 py-3">Applicant Name</th>
                  <th className="px-4 py-3">Applying Grade</th>
                  <th className="px-4 py-3">Guardian</th>
                  <th className="px-4 py-3">Contact</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 rounded-r-xl text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700/50">
                {applications.map((app) => (
                  <tr key={app.id} className="hover:bg-slate-900/50">
                    <td className="px-4 py-3 font-mono font-bold text-white">{app.application_number}</td>
                    <td className="px-4 py-3 font-semibold text-slate-200">
                      {app.first_name} {app.last_name}
                    </td>
                    <td className="px-4 py-3 text-slate-300">{app.applying_class}</td>
                    <td className="px-4 py-3 text-slate-300">{app.parent_name}</td>
                    <td className="px-4 py-3 text-slate-400">
                      <div>{app.parent_phone}</div>
                      <div className="text-[10px] text-slate-500">{app.parent_email}</div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${
                        app.status === 'approved'
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                          : app.status === 'under_review'
                          ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                          : 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                      }`}>
                        {app.status?.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => {
                          setSelectedApp(app)
                          setNewStatus(app.status)
                        }}
                        className="px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-700 border border-slate-700 text-slate-200 font-semibold text-[11px] transition-colors"
                      >
                        Review
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-xs text-slate-400 py-8 text-center">No applications found in this category.</p>
        )}
      </div>

      {/* ── REVIEW MODAL ── */}
      {selectedApp && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-slate-900 border border-slate-700 rounded-3xl p-6 sm:p-8">
            <h3 className="text-lg font-bold text-white mb-1">Review Application</h3>
            <p className="text-xs text-primary-400 font-mono mb-4">{selectedApp.application_number}</p>

            <div className="p-3.5 rounded-xl bg-slate-800 border border-slate-700/60 mb-4 text-xs space-y-1">
              <p><strong className="text-white">Applicant:</strong> {selectedApp.first_name} {selectedApp.last_name}</p>
              <p><strong className="text-white">Grade:</strong> {selectedApp.applying_class}</p>
              <p><strong className="text-white">Guardian:</strong> {selectedApp.parent_name} ({selectedApp.parent_phone})</p>
            </div>

            <form onSubmit={handleUpdateStatus} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 uppercase font-semibold mb-1">Update Status</label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option value="received">Received / New</option>
                  <option value="under_review">Under Review</option>
                  <option value="approved">Approved for Enrollment</option>
                  <option value="rejected">Rejected</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-300 uppercase font-semibold mb-1">Review Notes</label>
                <textarea
                  rows={3}
                  placeholder="Add evaluation comments or requirements..."
                  value={reviewNotes}
                  onChange={(e) => setReviewNotes(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none"
                />
              </div>

              <div className="pt-4 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedApp(null)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updating}
                  className="px-6 py-2 rounded-xl bg-primary-600 hover:bg-primary-500 disabled:opacity-50 text-white font-semibold"
                >
                  {updating ? 'Saving...' : 'Update Application'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  )
}

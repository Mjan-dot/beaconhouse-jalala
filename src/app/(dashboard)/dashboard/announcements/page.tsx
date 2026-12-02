'use client'

import React, { useState, useEffect } from 'react'
import { Megaphone, Plus, Calendar, Tag, CheckCircle2, AlertCircle } from 'lucide-react'

export default function AnnouncementsPage() {
  const [role, setRole] = useState('student')
  const [announcements, setAnnouncements] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)

  // Creation state
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [targetRole, setTargetRole] = useState('all')
  const [priority, setPriority] = useState('normal')
  const [submitting, setSubmitting] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  useEffect(() => {
    loadAnnouncements()
  }, [])

  const loadAnnouncements = async () => {
    setLoading(true)
    try {
      const userRes = await fetch('/api/auth/me')
      if (userRes.ok) {
        const u = await userRes.json()
        setRole(u.user.role)
      }

      const res = await fetch('/api/announcements')
      if (res.ok) {
        const json = await res.json()
        setAnnouncements(json.data || [])
      }
    } catch (err) {
      console.error('Failed to load announcements:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    setMessage(null)

    try {
      const res = await fetch('/api/announcements', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, content, targetRole, priority }),
      })

      const json = await res.json()
      if (res.ok && json.success) {
        setMessage({ type: 'success', text: 'Announcement published successfully!' })
        setShowModal(false)
        setTitle('')
        setContent('')
        loadAnnouncements()
      } else {
        setMessage({ type: 'error', text: json.error || 'Failed to publish announcement' })
      }
    } catch (err) {
      setMessage({ type: 'error', text: 'Network connection failed' })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-6">
      
      {/* ── HEADER ── */}
      <div className="p-6 sm:p-8 rounded-3xl bg-slate-800/80 border border-slate-700/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-950/60 border border-amber-800 text-[11px] font-semibold text-amber-400 mb-2">
            <Megaphone className="w-3.5 h-3.5" />
            <span>Campus Circulars & Broadcasts</span>
          </div>
          <h2 className="text-2xl font-bold text-white">Announcements & Notices</h2>
          <p className="text-xs text-slate-400 mt-1">
            Official communications dispatched to faculty, students, and guardians.
          </p>
        </div>

        {(role === 'admin' || role === 'teacher') && (
          <button
            onClick={() => setShowModal(true)}
            className="px-5 py-2.5 rounded-xl bg-primary-600 hover:bg-primary-500 text-xs font-semibold text-white shadow-lg shadow-primary-600/30 transition-all flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>Broadcast Announcement</span>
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

      {/* ── ANNOUNCEMENTS LIST ── */}
      <div className="bg-slate-800/80 border border-slate-700/80 rounded-3xl p-6">
        <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-6">
          Notice Board ({announcements.length})
        </h3>

        {loading ? (
          <div className="py-12 text-center text-slate-400 text-xs">
            <div className="w-6 h-6 border-2 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
            Loading announcements...
          </div>
        ) : announcements.length > 0 ? (
          <div className="space-y-4">
            {announcements.map((item) => (
              <div
                key={item.id}
                className="p-6 rounded-2xl bg-slate-900 border border-slate-700/60 hover:border-slate-600 transition-all"
              >
                <div className="flex items-center justify-between gap-4 mb-2">
                  <div className="flex items-center gap-2">
                    <span className={`px-2.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                      item.priority === 'high' ? 'bg-red-500/20 text-red-400 border border-red-500/30' : 'bg-slate-800 text-slate-300'
                    }`}>
                      {item.priority}
                    </span>
                    <span className="text-[11px] text-amber-400 font-medium capitalize">
                      Audience: {item.target_role}
                    </span>
                  </div>
                  <span className="text-xs text-slate-500">
                    {new Date(item.created_at).toLocaleDateString()}
                  </span>
                </div>

                <h4 className="text-base font-bold text-white mb-2">{item.title}</h4>
                <p className="text-xs text-slate-300 leading-relaxed">{item.content}</p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-slate-400 py-8 text-center">No announcements recorded.</p>
        )}
      </div>

      {/* ── MODAL ── */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-slate-900 border border-slate-700 rounded-3xl p-6 sm:p-8">
            <h3 className="text-lg font-bold text-white mb-4">Post Campus Announcement</h3>

            <form onSubmit={handleCreate} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 uppercase font-semibold mb-1">Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Schedule for Upcoming Winter Breaks"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 uppercase font-semibold mb-1">Content *</label>
                <textarea
                  required
                  rows={4}
                  placeholder="Enter notice details and instructions..."
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 uppercase font-semibold mb-1">Target Role</label>
                  <select
                    value={targetRole}
                    onChange={(e) => setTargetRole(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                  >
                    <option value="all">Everyone (School-Wide)</option>
                    <option value="student">Students Only</option>
                    <option value="parent">Parents Only</option>
                    <option value="teacher">Faculty Only</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 uppercase font-semibold mb-1">Priority</label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                  >
                    <option value="normal">Normal</option>
                    <option value="high">High Priority</option>
                  </select>
                </div>
              </div>

              <div className="pt-4 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2 rounded-xl bg-primary-600 hover:bg-primary-500 disabled:opacity-50 text-white font-semibold"
                >
                  {submitting ? 'Publishing...' : 'Broadcast'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  )
}

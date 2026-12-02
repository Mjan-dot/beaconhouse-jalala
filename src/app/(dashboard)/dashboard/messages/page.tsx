'use client'

import React, { useState, useEffect } from 'react'
import {
  MessageCircle,
  Send,
  Plus,
  Mail,
  User,
  CheckCircle2,
  AlertCircle
} from 'lucide-react'

interface Message {
  id: string
  sender_name?: string
  sender_email?: string
  subject: string
  body: string
  created_at: string
}

export default function MessagesPage() {
  const [messages, setMessages] = useState<Message[]>([])
  const [loading, setLoading] = useState(true)
  const [showCompose, setShowCompose] = useState(false)
  
  // Compose form
  const [recipientEmail, setRecipientEmail] = useState('')
  const [subject, setSubject] = useState('')
  const [body, setBody] = useState('')
  const [sending, setSending] = useState(false)
  const [status, setStatus] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  useEffect(() => {
    loadMessages()
  }, [])

  const loadMessages = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/messages')
      if (res.ok) {
        const json = await res.json()
        setMessages(json.data || [])
      }
    } catch (err) {
      console.error('Failed to load messages:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    setSending(true)
    setStatus(null)

    try {
      const res = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ recipientEmail, subject, body }),
      })

      const json = await res.json()
      if (res.ok && json.success) {
        setStatus({ type: 'success', text: 'Message delivered successfully.' })
        setShowCompose(false)
        setRecipientEmail('')
        setSubject('')
        setBody('')
        loadMessages()
      } else {
        setStatus({ type: 'error', text: json.error || 'Failed to dispatch message.' })
      }
    } catch (err) {
      setStatus({ type: 'error', text: 'Network connection failed.' })
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="space-y-6">
      
      {/* ── HEADER ── */}
      <div className="p-6 sm:p-8 rounded-3xl bg-slate-800/80 border border-slate-700/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary-950/60 border border-primary-800 text-[11px] font-semibold text-primary-400 mb-2">
            <MessageCircle className="w-3.5 h-3.5" />
            <span>Authorized Parent-Teacher Communication</span>
          </div>
          <h2 className="text-2xl font-bold text-white">Internal Communications</h2>
          <p className="text-xs text-slate-400 mt-1">
            Official secure message exchange between faculty, parents, and administration.
          </p>
        </div>

        <button
          onClick={() => setShowCompose(true)}
          className="px-5 py-2.5 rounded-xl bg-primary-600 hover:bg-primary-500 text-xs font-semibold text-white shadow-lg shadow-primary-600/30 transition-all flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          <span>Compose New Message</span>
        </button>
      </div>

      {status && (
        <div
          className={`p-4 rounded-2xl flex items-center gap-2.5 text-xs ${
            status.type === 'success'
              ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-300'
              : 'bg-red-500/10 border border-red-500/30 text-red-300'
          }`}
        >
          {status.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{status.text}</span>
        </div>
      )}

      {/* ── INBOX LIST ── */}
      <div className="bg-slate-800/80 border border-slate-700/80 rounded-3xl p-6">
        <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-6">
          Message Threads ({messages.length})
        </h3>

        {loading ? (
          <div className="py-12 text-center text-slate-400 text-xs">
            <div className="w-6 h-6 border-2 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
            Loading communication threads...
          </div>
        ) : messages.length > 0 ? (
          <div className="space-y-4">
            {messages.map((m) => (
              <div
                key={m.id}
                className="p-5 rounded-2xl bg-slate-900 border border-slate-700/60 hover:border-slate-600 transition-all"
              >
                <div className="flex items-center justify-between gap-4 mb-2">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-primary-600/20 text-primary-400 flex items-center justify-center text-xs font-bold">
                      <User className="w-3.5 h-3.5" />
                    </div>
                    <div>
                      <span className="text-xs font-semibold text-white">
                        {m.sender_name || 'Campus Faculty'}
                      </span>
                      <span className="text-[10px] text-slate-500 ml-2">
                        {m.sender_email}
                      </span>
                    </div>
                  </div>
                  <span className="text-[11px] text-slate-500">
                    {new Date(m.created_at).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                  </span>
                </div>

                <h4 className="text-sm font-bold text-white mt-2 mb-1">{m.subject}</h4>
                <p className="text-xs text-slate-300 leading-relaxed">{m.body}</p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-slate-400 py-8 text-center">No messages in your inbox.</p>
        )}
      </div>

      {/* ── COMPOSE MODAL ── */}
      {showCompose && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-slate-900 border border-slate-700 rounded-3xl p-6 sm:p-8">
            <h3 className="text-lg font-bold text-white mb-4">Compose Authorized Message</h3>

            <form onSubmit={handleSendMessage} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 uppercase font-semibold mb-1">
                  Recipient Email (Faculty, Admin, or Parent)
                </label>
                <input
                  type="email"
                  placeholder="e.g. teacher1@demo.bh (leave blank to message Admin)"
                  value={recipientEmail}
                  onChange={(e) => setRecipientEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 uppercase font-semibold mb-1">Subject *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Inquiry regarding mathematics curriculum progress"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 uppercase font-semibold mb-1">Message Body *</label>
                <textarea
                  required
                  rows={5}
                  placeholder="Write your message here..."
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none"
                />
              </div>

              <div className="pt-4 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowCompose(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={sending}
                  className="px-6 py-2 rounded-xl bg-primary-600 hover:bg-primary-500 disabled:opacity-50 text-white font-semibold flex items-center gap-2"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{sending ? 'Sending...' : 'Send Message'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  )
}

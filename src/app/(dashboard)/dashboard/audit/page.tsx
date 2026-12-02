'use client'

import React, { useState, useEffect } from 'react'
import { Shield, Clock, User, Filter, AlertCircle } from 'lucide-react'

interface AuditEntry {
  id: string
  user_email?: string
  action: string
  entity: string
  entity_id?: string
  ip_address?: string
  created_at: string
}

export default function AuditLogsPage() {
  const [logs, setLogs] = useState<AuditEntry[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadAudit() {
      setLoading(true)
      try {
        const res = await fetch('/api/audit')
        if (res.ok) {
          const json = await res.json()
          setLogs(json.data || [])
        }
      } catch (err) {
        console.error('Failed to load audit records:', err)
      } finally {
        setLoading(false)
      }
    }
    loadAudit()
  }, [])

  return (
    <div className="space-y-6">
      
      {/* ── HEADER ── */}
      <div className="p-6 sm:p-8 rounded-3xl bg-slate-800/80 border border-slate-700/80">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-950/60 border border-purple-800 text-[11px] font-semibold text-purple-400 mb-2">
          <Shield className="w-3.5 h-3.5" />
          <span>Security Traceability & Compliance</span>
        </div>
        <h2 className="text-2xl font-bold text-white">System Security Audit Logs</h2>
        <p className="text-xs text-slate-400 mt-1">
          Immutable event trails tracking logins, attendance submissions, fee settlements, and administrative modifications.
        </p>
      </div>

      {/* ── LOGS TABLE ── */}
      <div className="bg-slate-800/80 border border-slate-700/80 rounded-3xl p-6">
        <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-6">
          Recent Security Events ({logs.length})
        </h3>

        {loading ? (
          <div className="py-12 text-center text-slate-400 text-xs">
            <div className="w-6 h-6 border-2 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
            Loading security logs...
          </div>
        ) : logs.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-900 text-slate-400 uppercase">
                <tr>
                  <th className="px-4 py-3 rounded-l-xl">Timestamp</th>
                  <th className="px-4 py-3">Action</th>
                  <th className="px-4 py-3">Actor / User</th>
                  <th className="px-4 py-3">Target Entity</th>
                  <th className="px-4 py-3 rounded-r-xl">Client IP</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700/50">
                {logs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-900/50">
                    <td className="px-4 py-3 text-slate-400 font-mono">
                      {new Date(log.created_at).toLocaleString([], { dateStyle: 'short', timeStyle: 'medium' })}
                    </td>
                    <td className="px-4 py-3">
                      <span className="px-2.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                        {log.action}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-300">{log.user_email || 'System Operation'}</td>
                    <td className="px-4 py-3 text-slate-400">{log.entity} {log.entity_id ? `(${log.entity_id.substring(0, 8)}...)` : ''}</td>
                    <td className="px-4 py-3 text-slate-500 font-mono">{log.ip_address || '127.0.0.1'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-xs text-slate-400 py-8 text-center">No security audit events recorded.</p>
        )}
      </div>

    </div>
  )
}

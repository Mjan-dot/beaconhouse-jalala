'use client'

import React, { useState, useEffect } from 'react'
import {
  Award,
  Calendar,
  CheckCircle2,
  FileCheck,
  TrendingUp,
  Download,
  AlertCircle
} from 'lucide-react'

export default function ExaminationsPage() {
  const [role, setRole] = useState<string>('student')
  const [data, setData] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadData() {
      setLoading(true)
      try {
        const userRes = await fetch('/api/auth/me')
        if (userRes.ok) {
          const u = await userRes.json()
          setRole(u.user.role)
        }

        const res = await fetch('/api/examinations')
        if (res.ok) {
          const json = await res.json()
          setData(json.data || [])
        }
      } catch (err) {
        console.error('Failed to load exams:', err)
      } finally {
        setLoading(false)
      }
    }
    loadData()
  }, [])

  return (
    <div className="space-y-6">
      
      {/* ── HEADER ── */}
      <div className="p-6 sm:p-8 rounded-3xl bg-slate-800/80 border border-slate-700/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-950/60 border border-amber-800 text-[11px] font-semibold text-amber-400 mb-2">
            <Award className="w-3.5 h-3.5" />
            <span>Academic Performance & Assessment</span>
          </div>
          <h2 className="text-2xl font-bold text-white">Examinations & Transcripts</h2>
          <p className="text-xs text-slate-400 mt-1">
            Access official terminal results, subject marks, and grade summaries.
          </p>
        </div>
      </div>

      {/* ── STUDENT / PARENT RESULT CARDS ── */}
      {(role === 'student' || role === 'parent') && (
        <div className="bg-slate-800/80 border border-slate-700/80 rounded-3xl p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">
              Published Examination Results
            </h3>
            <span className="text-xs text-emerald-400 font-semibold flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" /> Official Verified Transcript
            </span>
          </div>

          {loading ? (
            <div className="py-12 text-center text-slate-400 text-xs">
              <div className="w-6 h-6 border-2 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
              Loading results...
            </div>
          ) : data.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-900 text-slate-400 uppercase">
                  <tr>
                    <th className="px-4 py-3 rounded-l-xl">Subject</th>
                    <th className="px-4 py-3">Examination</th>
                    <th className="px-4 py-3">Marks Obtained</th>
                    <th className="px-4 py-3">Maximum Marks</th>
                    <th className="px-4 py-3 rounded-r-xl">Assigned Grade</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-700/50">
                  {data.map((item, idx) => (
                    <tr key={idx} className="hover:bg-slate-900/50">
                      <td className="px-4 py-3 font-semibold text-white">{item.subject_name}</td>
                      <td className="px-4 py-3 text-slate-300">{item.exam_name}</td>
                      <td className="px-4 py-3 font-bold text-emerald-400">{item.marks_obtained}</td>
                      <td className="px-4 py-3 text-slate-400">{item.max_marks}</td>
                      <td className="px-4 py-3">
                        <span className="px-2.5 py-1 rounded-md text-[11px] font-bold bg-primary-600/20 text-primary-300 border border-primary-500/30">
                          {item.grade}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-xs text-slate-400 py-8 text-center">
              No examination results published yet for this term.
            </p>
          )}
        </div>
      )}

      {/* ── TEACHER / ADMIN EXAM LIST ── */}
      {(role === 'teacher' || role === 'admin') && (
        <div className="bg-slate-800/80 border border-slate-700/80 rounded-3xl p-6">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-6">
            Campus Examination Schedules
          </h3>

          {loading ? (
            <div className="py-12 text-center text-slate-400 text-xs">
              <div className="w-6 h-6 border-2 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
              Loading exam sessions...
            </div>
          ) : data.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {data.map((item) => (
                <div
                  key={item.id}
                  className="p-6 rounded-2xl bg-slate-900 border border-slate-700/60 hover:border-slate-600 transition-all"
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400 bg-amber-950/60 px-2 py-0.5 rounded border border-amber-800">
                      {item.status?.replace('_', ' ')}
                    </span>
                    <span className="text-xs text-slate-400">
                      {item.start_date} to {item.end_date}
                    </span>
                  </div>

                  <h4 className="text-lg font-bold text-white mb-1">{item.name}</h4>
                  <p className="text-xs text-slate-400 mb-4">{item.academic_year_name} • {item.term_name}</p>

                  <div className="pt-4 border-t border-slate-800 flex items-center justify-between text-xs text-slate-300">
                    <span>{item.subjects_count} Scheduled Subjects</span>
                    <span className="text-primary-400 font-semibold">Grade Entry Active</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-400 py-8 text-center">No examinations scheduled.</p>
          )}
        </div>
      )}

    </div>
  )
}

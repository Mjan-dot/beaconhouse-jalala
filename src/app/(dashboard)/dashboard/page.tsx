'use client'

import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import {
  Users,
  GraduationCap,
  ClipboardCheck,
  FileText,
  DollarSign,
  UserPlus,
  ShieldAlert,
  ArrowRight,
  Calendar,
  Megaphone,
  CheckCircle2,
  AlertCircle
} from 'lucide-react'

export default function DashboardOverviewPage() {
  const [data, setData] = useState<{
    role: string
    stats: Record<string, number>
    recentAudit?: Array<{ action: string; entity: string; created_at: string }>
    announcements?: Array<{ id: string; title: string; content: string; priority: string; created_at: string }>
  } | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadStats() {
      try {
        const res = await fetch('/api/dashboard/stats')
        if (res.ok) {
          const json = await res.json()
          setData(json)
        }
      } catch (err) {
        console.error('Failed to load dashboard metrics:', err)
      } finally {
        setLoading(false)
      }
    }
    loadStats()
  }, [])

  if (loading) {
    return (
      <div className="p-8 text-center text-slate-400">
        <div className="w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        <p className="text-xs">Loading operational metrics...</p>
      </div>
    )
  }

  const role = data?.role || 'admin'
  const stats = data?.stats || {}

  return (
    <div className="space-y-8">
      
      {/* ── BANNER GREETING ── */}
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-primary-950 via-slate-900 to-slate-950 border border-primary-500/30 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-amber-400 bg-amber-950/60 px-3 py-1 rounded-full border border-amber-800">
            Beaconhouse Jalala ERP
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white mt-3 font-display">
            Welcome to Campus Command Center
          </h2>
          <p className="text-sm text-slate-300 mt-1 font-light">
            Operating under authorized academic guidelines and secure role-based controls.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/dashboard/attendance"
            className="px-5 py-2.5 rounded-xl bg-primary-600 hover:bg-primary-500 text-white text-xs font-semibold shadow-lg shadow-primary-500/20 transition-all flex items-center gap-2"
          >
            <ClipboardCheck className="w-4 h-4" />
            <span>Digital Attendance</span>
          </Link>

          <Link
            href="/dashboard/timetable"
            className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-700 transition-all flex items-center gap-2"
          >
            <Calendar className="w-4 h-4" />
            <span>View Timetable</span>
          </Link>
        </div>
      </div>

      {/* ── METRICS SECTION ── */}
      {(role === 'admin' || role === 'finance' || role === 'admissions') && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="p-6 rounded-2xl bg-slate-800/80 border border-slate-700/80">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-400 uppercase">Enrolled Students</span>
              <div className="w-9 h-9 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center">
                <Users className="w-5 h-5" />
              </div>
            </div>
            <p className="text-3xl font-bold text-white mt-4">{stats.students || 0}</p>
            <span className="text-[11px] text-emerald-400 mt-2 block font-medium">Active enrolled learners</span>
          </div>

          <div className="p-6 rounded-2xl bg-slate-800/80 border border-slate-700/80">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-400 uppercase">Teaching Staff</span>
              <div className="w-9 h-9 rounded-xl bg-purple-500/10 text-purple-400 flex items-center justify-center">
                <GraduationCap className="w-5 h-5" />
              </div>
            </div>
            <p className="text-3xl font-bold text-white mt-4">{stats.teachers || 0}</p>
            <span className="text-[11px] text-slate-400 mt-2 block">Allocated faculty members</span>
          </div>

          <div className="p-6 rounded-2xl bg-slate-800/80 border border-slate-700/80">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-400 uppercase">Admissions Pending</span>
              <div className="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center">
                <UserPlus className="w-5 h-5" />
              </div>
            </div>
            <p className="text-3xl font-bold text-white mt-4">{stats.pendingApplications || 0}</p>
            <span className="text-[11px] text-amber-400 mt-2 block font-medium">Requires staff review</span>
          </div>

          <div className="p-6 rounded-2xl bg-slate-800/80 border border-slate-700/80">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-400 uppercase">Fee Revenue (PKR)</span>
              <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
                <DollarSign className="w-5 h-5" />
              </div>
            </div>
            <p className="text-3xl font-bold text-white mt-4">
              {stats.collectedRevenue ? `Rs. ${stats.collectedRevenue.toLocaleString()}` : 'Rs. 0'}
            </p>
            <span className="text-[11px] text-emerald-400 mt-2 block font-medium">Reconciled payments</span>
          </div>
        </div>
      )}

      {role === 'teacher' && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="p-6 rounded-2xl bg-slate-800/80 border border-slate-700/80">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-400 uppercase">Assigned Sections</span>
              <div className="w-9 h-9 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center">
                <Users className="w-5 h-5" />
              </div>
            </div>
            <p className="text-3xl font-bold text-white mt-4">{stats.classes || 3}</p>
            <span className="text-[11px] text-emerald-400 mt-2 block font-medium">Matric, O-Levels & HomeBridge</span>
          </div>
          <div className="p-6 rounded-2xl bg-slate-800/80 border border-slate-700/80">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-400 uppercase">Published Assignments</span>
              <div className="w-9 h-9 rounded-xl bg-purple-500/10 text-purple-400 flex items-center justify-center">
                <FileText className="w-5 h-5" />
              </div>
            </div>
            <p className="text-3xl font-bold text-white mt-4">{stats.assignments || 0}</p>
            <span className="text-[11px] text-slate-400 mt-2 block">Active coursework tasks</span>
          </div>
          <div className="p-6 rounded-2xl bg-slate-800/80 border border-slate-700/80">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-400 uppercase">Live Classroom PIN</span>
              <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
                <ClipboardCheck className="w-5 h-5" />
              </div>
            </div>
            <p className="text-xl font-bold text-emerald-400 mt-4">Ready to Generate</p>
            <Link href="/dashboard/attendance" className="text-[11px] text-primary-400 hover:underline mt-2 block">
              Open Attendance Register →
            </Link>
          </div>
        </div>
      )}

      {(role === 'student' || role === 'parent') && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="p-6 rounded-2xl bg-slate-800/80 border border-slate-700/80">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-400 uppercase">Attendance Rate</span>
              <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5" />
              </div>
            </div>
            <p className="text-3xl font-bold text-emerald-400 mt-4">{stats.attendancePercentage ?? 100}%</p>
            <Link href="/dashboard/attendance" className="text-[11px] text-primary-400 hover:underline mt-2 block">
              {role === 'student' ? 'Enter Live Classroom PIN →' : 'View Attendance Log →'}
            </Link>
          </div>
          <div className="p-6 rounded-2xl bg-slate-800/80 border border-slate-700/80">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-400 uppercase">Active Assignments</span>
              <div className="w-9 h-9 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center">
                <FileText className="w-5 h-5" />
              </div>
            </div>
            <p className="text-3xl font-bold text-white mt-4">{stats.pendingAssignments ?? 2}</p>
            <Link href="/dashboard/assignments" className="text-[11px] text-primary-400 hover:underline mt-2 block">
              View Homework & Submissions →
            </Link>
          </div>
          <div className="p-6 rounded-2xl bg-slate-800/80 border border-slate-700/80">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-400 uppercase">Term Examinations</span>
              <div className="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center">
                <GraduationCap className="w-5 h-5" />
              </div>
            </div>
            <p className="text-xl font-bold text-white mt-4">Results Published</p>
            <Link href="/dashboard/examinations" className="text-[11px] text-amber-400 hover:underline mt-2 block">
              View Official Transcript →
            </Link>
          </div>
        </div>
      )}

      {/* ── MAIN CONTENT GRID ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Campus Announcements */}
        <div className="lg:col-span-8 space-y-6">
          <div className="p-6 sm:p-8 rounded-3xl bg-slate-800/80 border border-slate-700/80">
            <div className="flex items-center justify-between pb-4 border-b border-slate-700">
              <div className="flex items-center gap-2.5">
                <Megaphone className="w-5 h-5 text-amber-400" />
                <h3 className="text-lg font-bold text-white">Campus Circulars & Announcements</h3>
              </div>
              <Link
                href="/dashboard/announcements"
                className="text-xs font-semibold text-primary-400 hover:text-primary-300"
              >
                View All
              </Link>
            </div>

            <div className="divide-y divide-slate-700/60 mt-4">
              {data?.announcements && data.announcements.length > 0 ? (
                data.announcements.map((ann) => (
                  <div key={ann.id} className="py-4 first:pt-0 last:pb-0">
                    <div className="flex items-center gap-2 mb-1.5">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                        ann.priority === 'high' ? 'bg-red-500/20 text-red-400' : 'bg-slate-700 text-slate-300'
                      }`}>
                        {ann.priority}
                      </span>
                      <span className="text-xs text-slate-400">
                        {new Date(ann.created_at).toLocaleDateString()}
                      </span>
                    </div>
                    <h4 className="text-sm font-semibold text-white">{ann.title}</h4>
                    <p className="text-xs text-slate-300 mt-1 leading-relaxed">{ann.content}</p>
                  </div>
                ))
              ) : (
                <p className="text-xs text-slate-400 py-6 text-center">No active announcements at this time.</p>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Quick Shortcuts & Audit */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Quick Module Access */}
          <div className="p-6 rounded-3xl bg-slate-800/80 border border-slate-700/80">
            <h4 className="text-sm font-bold text-white mb-4 uppercase tracking-wider">Fast Navigation</h4>
            <div className="space-y-2.5">
              <Link
                href="/dashboard/attendance"
                className="flex items-center justify-between p-3 rounded-xl bg-slate-900 border border-slate-700/60 hover:border-primary-500 text-xs font-medium text-slate-300 hover:text-white transition-all"
              >
                <span>Digital Roll Call & Reports</span>
                <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
              </Link>

              <Link
                href="/dashboard/assignments"
                className="flex items-center justify-between p-3 rounded-xl bg-slate-900 border border-slate-700/60 hover:border-primary-500 text-xs font-medium text-slate-300 hover:text-white transition-all"
              >
                <span>Coursework & Homework</span>
                <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
              </Link>

              <Link
                href="/dashboard/examinations"
                className="flex items-center justify-between p-3 rounded-xl bg-slate-900 border border-slate-700/60 hover:border-primary-500 text-xs font-medium text-slate-300 hover:text-white transition-all"
              >
                <span>Examinations & Report Cards</span>
                <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
              </Link>

              <Link
                href="/dashboard/fees"
                className="flex items-center justify-between p-3 rounded-xl bg-slate-900 border border-slate-700/60 hover:border-primary-500 text-xs font-medium text-slate-300 hover:text-white transition-all"
              >
                <span>Challans & Online Verification</span>
                <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
              </Link>
            </div>
          </div>

          {/* Recent Audit Log Preview */}
          {role === 'admin' && data?.recentAudit && (
            <div className="p-6 rounded-3xl bg-slate-800/80 border border-slate-700/80">
              <div className="flex items-center justify-between mb-4">
                <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Security Traceability</h4>
                <Link href="/dashboard/audit" className="text-[11px] text-primary-400 hover:underline">
                  Full Log
                </Link>
              </div>

              <div className="space-y-3">
                {data.recentAudit.map((log, idx) => (
                  <div key={idx} className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-[11px]">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-emerald-400">{log.action}</span>
                      <span className="text-slate-500 text-[10px]">
                        {new Date(log.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <p className="text-slate-400 mt-0.5">Entity: {log.entity}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>

      </div>

    </div>
  )
}

'use client'

import React, { useState } from 'react'
import { BarChart2, Download, FileText, Table, CheckCircle2 } from 'lucide-react'

export default function ReportsExportPage() {
  const [downloading, setDownloading] = useState<string | null>(null)

  const handleDownload = (type: string, url: string, filename: string) => {
    setDownloading(type)
    window.location.href = url
    setTimeout(() => {
      setDownloading(null)
    }, 2000)
  }

  return (
    <div className="space-y-6">
      
      {/* ── HEADER ── */}
      <div className="p-6 sm:p-8 rounded-3xl bg-slate-800/80 border border-slate-700/80">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary-950/60 border border-primary-800 text-[11px] font-semibold text-primary-400 mb-2">
          <BarChart2 className="w-3.5 h-3.5" />
          <span>Operational Analytics & Data Export</span>
        </div>
        <h2 className="text-2xl font-bold text-white">Campus Reports & CSV Exports</h2>
        <p className="text-xs text-slate-400 mt-1">
          Export standardized administrative data tables for offline analysis, archiving, and audits.
        </p>
      </div>

      {/* ── REPORT CARDS ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Attendance Export Card */}
        <div className="p-6 rounded-3xl bg-slate-800/80 border border-slate-700/80 flex flex-col justify-between">
          <div>
            <div className="w-12 h-12 rounded-2xl bg-primary-600/20 text-primary-400 flex items-center justify-center mb-4">
              <Table className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">Digital Attendance Register Export</h3>
            <p className="text-xs text-slate-300 leading-relaxed mb-6">
              Complete historical record of student roll-calls, sections, dates, and attendance statuses (Present, Absent, Late, Excused).
            </p>
          </div>

          <button
            onClick={() => handleDownload('attendance', '/api/reports/attendance-csv', 'attendance.csv')}
            disabled={downloading === 'attendance'}
            className="w-full py-3 rounded-xl bg-primary-600 hover:bg-primary-500 disabled:opacity-50 text-white font-semibold text-xs shadow-lg transition-all flex items-center justify-center gap-2"
          >
            <Download className="w-4 h-4" />
            <span>{downloading === 'attendance' ? 'Generating CSV...' : 'Download Attendance CSV'}</span>
          </button>
        </div>

        {/* Fees Export Card */}
        <div className="p-6 rounded-3xl bg-slate-800/80 border border-slate-700/80 flex flex-col justify-between">
          <div>
            <div className="w-12 h-12 rounded-2xl bg-emerald-600/20 text-emerald-400 flex items-center justify-center mb-4">
              <FileText className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">Fee Invoices & Payments Export</h3>
            <p className="text-xs text-slate-300 leading-relaxed mb-6">
              Official ledger of issued fee challans, billed amounts, due dates, outstanding dues, and reconciled payment receipts.
            </p>
          </div>

          <button
            onClick={() => handleDownload('fees', '/api/reports/fees-csv', 'fees.csv')}
            disabled={downloading === 'fees'}
            className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-semibold text-xs shadow-lg transition-all flex items-center justify-center gap-2"
          >
            <Download className="w-4 h-4" />
            <span>{downloading === 'fees' ? 'Generating CSV...' : 'Download Fee Ledger CSV'}</span>
          </button>
        </div>

      </div>

    </div>
  )
}

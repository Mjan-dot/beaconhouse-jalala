'use client'

import React, { useState, useEffect } from 'react'
import {
  DollarSign,
  CheckCircle2,
  Clock,
  AlertCircle,
  Receipt,
  CreditCard,
  Download,
  ShieldCheck
} from 'lucide-react'

interface Invoice {
  id: string
  invoice_number: string
  month?: string
  year?: number
  total_amount: number
  due_date: string
  status: string
  student_name?: string
  student_code?: string
  class_name?: string
  receipt_number?: string
}

export default function FeesPage() {
  const [role, setRole] = useState<string>('student')
  const [invoices, setInvoices] = useState<Invoice[]>([])
  const [loading, setLoading] = useState(true)
  const [payingId, setPayingId] = useState<string | null>(null)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  useEffect(() => {
    loadInvoices()
  }, [])

  const loadInvoices = async () => {
    setLoading(true)
    try {
      const userRes = await fetch('/api/auth/me')
      if (userRes.ok) {
        const u = await userRes.json()
        setRole(u.user.role)
      }

      const res = await fetch('/api/fees')
      if (res.ok) {
        const json = await res.json()
        setInvoices(json.data || [])
      }
    } catch (err) {
      console.error('Failed to load fee invoices:', err)
    } finally {
      setLoading(false)
    }
  }

  const handlePaySandbox = async (invoiceId: string) => {
    setPayingId(invoiceId)
    setMessage(null)
    try {
      const res = await fetch('/api/fees', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ invoiceId, paymentMethod: 'sandbox' }),
      })

      const json = await res.json()
      if (res.ok && json.success) {
        setMessage({
          type: 'success',
          text: `Payment simulated successfully! Generated Receipt Number: ${json.receiptNumber} [SANDBOX MODE]`,
        })
        loadInvoices()
      } else {
        setMessage({ type: 'error', text: json.error || 'Failed to simulate payment.' })
      }
    } catch (err) {
      setMessage({ type: 'error', text: 'Network connection error during transaction' })
    } finally {
      setPayingId(null)
    }
  }

  return (
    <div className="space-y-6">
      
      {/* ── HEADER ── */}
      <div className="p-6 sm:p-8 rounded-3xl bg-slate-800/80 border border-slate-700/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-950/60 border border-emerald-800 text-[11px] font-semibold text-emerald-400 mb-2">
            <DollarSign className="w-3.5 h-3.5" />
            <span>Campus Bursar & Fee Statements</span>
          </div>
          <h2 className="text-2xl font-bold text-white">Fee Accounts & Challans</h2>
          <p className="text-xs text-slate-400 mt-1">
            Track issued fee invoices, due dates, outstanding dues, and official receipts.
          </p>
        </div>

        <div className="flex items-center gap-2 bg-slate-900 border border-amber-500/30 px-3.5 py-2 rounded-xl text-xs text-amber-300">
          <ShieldCheck className="w-4 h-4 text-amber-400" />
          <span>Payment Gateway: Sandbox Development Mode</span>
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

      {/* ── INVOICES TABLE ── */}
      <div className="bg-slate-800/80 border border-slate-700/80 rounded-3xl p-6">
        <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-6">
          Issued Invoices ({invoices.length})
        </h3>

        {loading ? (
          <div className="py-12 text-center text-slate-400 text-xs">
            <div className="w-6 h-6 border-2 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
            Loading fee statements...
          </div>
        ) : invoices.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-900 text-slate-400 uppercase">
                <tr>
                  <th className="px-4 py-3 rounded-l-xl">Challan / Invoice</th>
                  {(role === 'admin' || role === 'finance' || role === 'parent') && (
                    <th className="px-4 py-3">Student</th>
                  )}
                  <th className="px-4 py-3">Billing Month</th>
                  <th className="px-4 py-3">Total Amount</th>
                  <th className="px-4 py-3">Due Date</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 rounded-r-xl text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700/50">
                {invoices.map((inv) => (
                  <tr key={inv.id} className="hover:bg-slate-900/50">
                    <td className="px-4 py-3 font-mono font-bold text-white">{inv.invoice_number}</td>
                    {(role === 'admin' || role === 'finance' || role === 'parent') && (
                      <td className="px-4 py-3 text-slate-300">{inv.student_name || 'Ali Raza'}</td>
                    )}
                    <td className="px-4 py-3 text-slate-300">{inv.month || 'Current'} {inv.year || ''}</td>
                    <td className="px-4 py-3 font-semibold text-white">PKR {inv.total_amount?.toLocaleString()}</td>
                    <td className="px-4 py-3 text-slate-400">{inv.due_date}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${
                        inv.status === 'paid'
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                          : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                      }`}>
                        {inv.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {inv.status === 'paid' ? (
                        <span className="text-[11px] text-slate-400 font-mono">
                          Receipt: {inv.receipt_number || 'Cleared'}
                        </span>
                      ) : (
                        <button
                          onClick={() => handlePaySandbox(inv.id)}
                          disabled={payingId === inv.id}
                          className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-semibold text-[11px] transition-colors inline-flex items-center gap-1.5"
                        >
                          <CreditCard className="w-3.5 h-3.5" />
                          <span>{payingId === inv.id ? 'Processing...' : 'Pay Sandbox'}</span>
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-xs text-slate-400 py-8 text-center">No fee invoices issued.</p>
        )}
      </div>

    </div>
  )
}

'use client'

import React, { useState, useEffect } from 'react'
import {
  Settings,
  Building,
  Phone,
  Mail,
  MapPin,
  Save,
  CheckCircle2,
  AlertCircle,
  ShieldCheck
} from 'lucide-react'

export default function SettingsPage() {
  const [settings, setSettings] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  useEffect(() => {
    loadSettings()
  }, [])

  const loadSettings = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/settings')
      if (res.ok) {
        const json = await res.json()
        setSettings(json.data || {})
      }
    } catch (err) {
      console.error('Failed to load settings:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setMessage(null)

    try {
      const res = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      })

      const json = await res.json()
      if (res.ok && json.success) {
        setMessage({ type: 'success', text: 'School branding and operational settings saved successfully.' })
      } else {
        setMessage({ type: 'error', text: json.error || 'Failed to save settings' })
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
      <div className="p-6 sm:p-8 rounded-3xl bg-slate-800/80 border border-slate-700/80">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary-950/60 border border-primary-800 text-[11px] font-semibold text-primary-400 mb-2">
          <Settings className="w-3.5 h-3.5" />
          <span>System Administration & Branding</span>
        </div>
        <h2 className="text-2xl font-bold text-white">Campus Settings & Configuration</h2>
        <p className="text-xs text-slate-400 mt-1">
          Authorized administrators can configure campus branding, verified contacts, and attendance policies.
        </p>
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

      {/* ── SETTINGS FORM ── */}
      <div className="bg-slate-800/80 border border-slate-700/80 rounded-3xl p-6 sm:p-8 max-w-3xl">
        {loading ? (
          <div className="py-12 text-center text-slate-400 text-xs">
            <div className="w-6 h-6 border-2 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
            Loading configuration...
          </div>
        ) : (
          <form onSubmit={handleSave} className="space-y-6 text-xs">
            
            <div className="space-y-4 pb-6 border-b border-slate-700">
              <h4 className="text-sm font-bold text-white uppercase tracking-wider">Campus Branding</h4>
              
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Campus Display Name</label>
                <input
                  type="text"
                  value={settings['school_name'] || 'Beaconhouse Jalala Campus'}
                  onChange={(e) => setSettings({ ...settings, school_name: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Logo Asset Path</label>
                <input
                  type="text"
                  value={settings['logo_url'] || '/images/logo-placeholder.png'}
                  onChange={(e) => setSettings({ ...settings, logo_url: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
            </div>

            <div className="space-y-4 pb-6 border-b border-slate-700">
              <h4 className="text-sm font-bold text-white uppercase tracking-wider">Verified Contact Information</h4>
              
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Campus Physical Address</label>
                <input
                  type="text"
                  value={settings['school_address'] || ''}
                  onChange={(e) => setSettings({ ...settings, school_address: e.target.value })}
                  placeholder="Enter official verified street address"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Official Telephone</label>
                  <input
                    type="text"
                    value={settings['school_phone'] || ''}
                    onChange={(e) => setSettings({ ...settings, school_phone: e.target.value })}
                    placeholder="Enter official verified phone"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Official Email</label>
                  <input
                    type="email"
                    value={settings['school_email'] || ''}
                    onChange={(e) => setSettings({ ...settings, school_email: e.target.value })}
                    placeholder="Enter official verified email"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h4 className="text-sm font-bold text-white uppercase tracking-wider">Academic Policies</h4>
              
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Attendance Edit Lock Window (Hours)</label>
                <input
                  type="number"
                  value={settings['attendance_lock_hours'] || '24'}
                  onChange={(e) => setSettings({ ...settings, attendance_lock_hours: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
                <p className="text-[11px] text-slate-500 mt-1">
                  Time window during which teachers are permitted to amend roll-call records.
                </p>
              </div>
            </div>

            <div className="pt-4 flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="px-6 py-2.5 rounded-xl bg-primary-600 hover:bg-primary-500 disabled:opacity-50 text-white font-semibold flex items-center gap-2"
              >
                <Save className="w-4 h-4" />
                <span>{saving ? 'Saving Changes...' : 'Save Configuration'}</span>
              </button>
            </div>

          </form>
        )}
      </div>

    </div>
  )
}

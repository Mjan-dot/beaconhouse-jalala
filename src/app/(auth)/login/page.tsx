'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  LogIn,
  AlertCircle,
  GraduationCap,
  BookOpen,
  Users,
  Shield,
  DollarSign,
  UserPlus,
  ArrowLeft,
  Sparkles,
  ShieldCheck,
} from 'lucide-react'

const demoCredentials = [
  { role: 'Administrator', icon: Shield, email: 'admin@demo.bh', color: 'text-purple-400', border: 'border-purple-500/30 hover:border-purple-400', bg: 'bg-purple-500/10' },
  { role: 'Teacher 1 (Math/Sci)', icon: BookOpen, email: 'teacher1@demo.bh', color: 'text-blue-400', border: 'border-blue-500/30 hover:border-blue-400', bg: 'bg-blue-500/10' },
  { role: 'Teacher 2 (Eng/Urdu)', icon: BookOpen, email: 'teacher2@demo.bh', color: 'text-cyan-400', border: 'border-cyan-500/30 hover:border-cyan-400', bg: 'bg-cyan-500/10' },
  { role: 'Student 1 (O-Levels)', icon: GraduationCap, email: 'student1@demo.bh', color: 'text-emerald-400', border: 'border-emerald-500/30 hover:border-emerald-400', bg: 'bg-emerald-500/10' },
  { role: 'Student 2 (HomeBridge)', icon: GraduationCap, email: 'student2@demo.bh', color: 'text-teal-400', border: 'border-teal-500/30 hover:border-teal-400', bg: 'bg-teal-500/10' },
  { role: 'Parent / Guardian', icon: Users, email: 'parent1@demo.bh', color: 'text-amber-400', border: 'border-amber-500/30 hover:border-amber-400', bg: 'bg-amber-500/10' },
  { role: 'Finance / Bursar', icon: DollarSign, email: 'finance@demo.bh', color: 'text-rose-400', border: 'border-rose-500/30 hover:border-rose-400', bg: 'bg-rose-500/10' },
  { role: 'Admissions Officer', icon: UserPlus, email: 'admissions@demo.bh', color: 'text-indigo-400', border: 'border-indigo-500/30 hover:border-indigo-400', bg: 'bg-indigo-500/10' },
]

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [serverError, setServerError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const fillDemo = async (demoEmail: string, autoLogin = false) => {
    setEmail(demoEmail)
    setPassword('Demo@1234')
    setServerError(null)

    if (autoLogin) {
      setIsLoading(true)
      try {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: demoEmail, password: 'Demo@1234' }),
        })
        const json = await res.json()
        if (!res.ok || !json.success) {
          setServerError(json.error || 'Login failed. Please try again.')
          setIsLoading(false)
          return
        }
        window.location.href = json.redirectUrl || '/dashboard'
      } catch {
        setServerError('Network error. Please check your connection and try again.')
        setIsLoading(false)
      }
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email.trim() || !password) {
      setServerError('Please enter both your email address and password.')
      return
    }

    setIsLoading(true)
    setServerError(null)

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
      })

      const json = await res.json()

      if (!res.ok || !json.success) {
        setServerError(json.error || 'Invalid credentials. Please verify your email and password.')
        return
      }

      window.location.href = json.redirectUrl || '/dashboard'
    } catch {
      setServerError('Network error. Please check your connection and try again.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col lg:flex-row relative overflow-hidden">
      {/* Ambient 3D Glow Background */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-primary-600/20 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-accent-500/15 rounded-full blur-3xl" />
      </div>

      {/* Left Panel — 3D Showcase & Branding */}
      <div className="hidden lg:flex lg:w-5/12 relative z-10 bg-gradient-to-br from-slate-900 via-primary-950 to-slate-950 border-r border-slate-800/80 flex-col justify-between p-12">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-semibold text-slate-300 hover:text-white transition-colors bg-slate-800/70 px-3.5 py-2 rounded-xl border border-slate-700"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Public Website</span>
          </Link>
        </div>

        <div className="my-auto space-y-6 [perspective:1000px]">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Enterprise School ERP System</span>
          </div>

          <h1 className="text-4xl font-extrabold text-white font-display leading-tight">
            Beaconhouse <br />
            <span className="bg-gradient-to-r from-primary-400 via-accent-300 to-amber-300 bg-clip-text text-transparent">
              Jalala Campus Portal
            </span>
          </h1>

          <p className="text-sm text-slate-300 leading-relaxed font-light">
            Unified digital academic & administrative portal supporting Primary, Middle, Matriculation, Cambridge O-Levels, and The HomeBridge blended schooling workflows.
          </p>

          {/* 3D Security Card */}
          <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-700/80 shadow-2xl transform rotate-y-[-4deg] rotate-x-[3deg] hover:rotate-0 transition-transform duration-500 space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">Role-Based Access Control</h3>
                <p className="text-xs text-slate-400">Encrypted HTTP-Only Sessions & Audit Trails</p>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2 pt-2 text-center">
              <div className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800">
                <p className="text-sm font-bold text-white">Live PIN</p>
                <p className="text-[10px] text-slate-400">Online Attendance</p>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800">
                <p className="text-sm font-bold text-accent-400">CAIE & Matric</p>
                <p className="text-[10px] text-slate-400">Grade Transcripts</p>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800">
                <p className="text-sm font-bold text-amber-400">Challans</p>
                <p className="text-[10px] text-slate-400">Bursar & Receipts</p>
              </div>
            </div>
          </div>
        </div>

        <p className="text-xs text-slate-500">
          © {new Date().getFullYear()} Beaconhouse Jalala Campus • Authorized ERP Access Only
        </p>
      </div>

      {/* Right Panel — Login Form & 1-Click Demo Switcher */}
      <div className="flex-1 relative z-10 flex items-center justify-center p-6 sm:p-10 overflow-y-auto">
        <div className="w-full max-w-xl space-y-8">
          {/* Mobile Header */}
          <div className="lg:hidden flex items-center justify-between">
            <Link href="/" className="inline-flex items-center gap-2 text-xs text-slate-400 hover:text-white">
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Website</span>
            </Link>
            <span className="text-xs font-bold text-primary-400">Beaconhouse Jalala ERP</span>
          </div>

          <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl backdrop-blur-xl">
            <div className="mb-6">
              <h2 className="text-2xl sm:text-3xl font-bold text-white font-display">Sign In to Campus Portal</h2>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">
                Enter your official credentials or click any demo role below to auto-fill.
              </p>
            </div>

            {serverError && (
              <div className="mb-6 flex items-start gap-3 p-4 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs">
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-red-400" />
                <span>{serverError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                  Official Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="e.g. admin@demo.bh"
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-950 border border-slate-700 text-white text-sm placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full pl-10 pr-11 py-3 rounded-xl bg-slate-950 border border-slate-700 text-white text-sm placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-3.5 text-slate-400 hover:text-slate-200"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-primary-600 to-accent-600 hover:from-primary-500 hover:to-accent-500 disabled:opacity-50 text-white font-semibold text-sm shadow-lg shadow-primary-600/25 transition-all flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Authenticating Session...</span>
                  </>
                ) : (
                  <>
                    <LogIn className="w-4 h-4" />
                    <span>Sign In to ERP Portal</span>
                  </>
                )}
              </button>
            </form>

            {/* Quick Fill Demo Accounts */}
            <div className="mt-8 pt-6 border-t border-slate-800">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
                  1-Click Instant Demo Login (Password: Demo@1234)
                </span>
                <span className="text-[11px] text-emerald-400 font-semibold">Click any role to sign in</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {demoCredentials.map(({ role, icon: Icon, email: demoEmail, color, border, bg }) => (
                  <button
                    key={demoEmail}
                    type="button"
                    disabled={isLoading}
                    onClick={() => fillDemo(demoEmail, true)}
                    className={`flex items-center gap-3 p-2.5 rounded-xl border text-left transition-all disabled:opacity-50 ${bg} ${border}`}
                  >
                    <div className={`w-8 h-8 rounded-lg bg-slate-950/80 flex items-center justify-center shrink-0 ${color}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-white truncate">{role}</p>
                      <p className="text-[11px] text-slate-400 font-mono truncate">{demoEmail}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

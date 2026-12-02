'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  LayoutDashboard,
  Users,
  UserCheck,
  BookOpen,
  Calendar,
  ClipboardCheck,
  FileText,
  Award,
  DollarSign,
  UserPlus,
  Megaphone,
  MessageCircle,
  BarChart2,
  Shield,
  Settings,
  LogOut,
  Bell,
  Menu,
  X,
  ChevronRight,
  GraduationCap
} from 'lucide-react'

interface UserSession {
  id: string
  email: string
  role: 'admin' | 'teacher' | 'student' | 'parent' | 'finance' | 'admissions'
  name: string
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserSession | null>(null)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [loading, setLoading] = useState(true)
  const pathname = usePathname()
  const router = useRouter()

  useEffect(() => {
    async function loadUser() {
      try {
        const res = await fetch('/api/auth/me')
        if (res.ok) {
          const data = await res.json()
          setUser(data.user)
        } else {
          router.push('/login')
        }
      } catch (err) {
        console.error('Error fetching session:', err)
      } finally {
        setLoading(false)
      }
    }
    loadUser()
  }, [router])

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' })
      router.push('/login')
    } catch (err) {
      console.error('Logout error:', err)
      router.push('/login')
    }
  }

  // Navigation schema per role
  const getNavLinks = (role?: string) => {
    switch (role) {
      case 'teacher':
        return [
          { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
          { label: 'Digital Attendance', href: '/dashboard/attendance', icon: ClipboardCheck },
          { label: 'Assignments', href: '/dashboard/assignments', icon: FileText },
          { label: 'Examinations & Marks', href: '/dashboard/examinations', icon: Award },
          { label: 'Class Timetable', href: '/dashboard/timetable', icon: Calendar },
          { label: 'Announcements', href: '/dashboard/announcements', icon: Megaphone },
          { label: 'Messages', href: '/dashboard/messages', icon: MessageCircle },
        ]
      case 'student':
        return [
          { label: 'My Dashboard', href: '/dashboard', icon: LayoutDashboard },
          { label: 'My Attendance', href: '/dashboard/attendance', icon: ClipboardCheck },
          { label: 'Homework & Tasks', href: '/dashboard/assignments', icon: FileText },
          { label: 'Exam Results', href: '/dashboard/examinations', icon: Award },
          { label: 'My Timetable', href: '/dashboard/timetable', icon: Calendar },
          { label: 'Fee Invoices', href: '/dashboard/fees', icon: DollarSign },
          { label: 'Campus Notices', href: '/dashboard/announcements', icon: Megaphone },
        ]
      case 'parent':
        return [
          { label: 'Guardian Portal', href: '/dashboard', icon: LayoutDashboard },
          { label: 'Child Attendance', href: '/dashboard/attendance', icon: ClipboardCheck },
          { label: 'Homework Tracker', href: '/dashboard/assignments', icon: FileText },
          { label: 'Progress Reports', href: '/dashboard/examinations', icon: Award },
          { label: 'Fee Challans', href: '/dashboard/fees', icon: DollarSign },
          { label: 'School Notices', href: '/dashboard/announcements', icon: Megaphone },
          { label: 'Teacher Messaging', href: '/dashboard/messages', icon: MessageCircle },
        ]
      case 'finance':
        return [
          { label: 'Finance Overview', href: '/dashboard', icon: LayoutDashboard },
          { label: 'Fee Invoices & Challans', href: '/dashboard/fees', icon: DollarSign },
          { label: 'Financial Reports', href: '/dashboard/reports', icon: BarChart2 },
        ]
      case 'admissions':
        return [
          { label: 'Admissions Desk', href: '/dashboard', icon: LayoutDashboard },
          { label: 'Online Applications', href: '/dashboard/admissions', icon: UserPlus },
          { label: 'Students Directory', href: '/dashboard/students', icon: Users },
        ]
      case 'admin':
      default:
        return [
          { label: 'Overview', href: '/dashboard', icon: LayoutDashboard },
          { label: 'Students Directory', href: '/dashboard/students', icon: Users },
          { label: 'Digital Attendance', href: '/dashboard/attendance', icon: ClipboardCheck },
          { label: 'Timetable Scheduling', href: '/dashboard/timetable', icon: Calendar },
          { label: 'Assignments', href: '/dashboard/assignments', icon: FileText },
          { label: 'Exams & Results', href: '/dashboard/examinations', icon: Award },
          { label: 'Fee Management', href: '/dashboard/fees', icon: DollarSign },
          { label: 'Admissions Desk', href: '/dashboard/admissions', icon: UserPlus },
          { label: 'Announcements', href: '/dashboard/announcements', icon: Megaphone },
          { label: 'Internal Messages', href: '/dashboard/messages', icon: MessageCircle },
          { label: 'Reports & Exports', href: '/dashboard/reports', icon: BarChart2 },
          { label: 'Security Audit Logs', href: '/dashboard/audit', icon: Shield },
          { label: 'School Settings', href: '/dashboard/settings', icon: Settings },
        ]
    }
  }

  const navLinks = getNavLinks(user?.role)

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-slate-400">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm font-medium">Securing session...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col lg:flex-row">
      
      {/* ── MOBILE TOPBAR ── */}
      <div className="lg:hidden bg-slate-950 border-b border-slate-800 px-4 py-3 flex items-center justify-between sticky top-0 z-40">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-primary-600 flex items-center justify-center text-white">
            <GraduationCap className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-bold text-white leading-none">Beaconhouse Jalala</p>
            <p className="text-[10px] text-amber-400 font-semibold uppercase mt-0.5">{user?.role || 'Portal'}</p>
          </div>
        </div>
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="p-2 rounded-lg bg-slate-800 text-slate-300 hover:text-white"
        >
          {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* ── SIDEBAR DRAWER ── */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-slate-950 border-r border-slate-800 flex flex-col justify-between transform transition-transform duration-300 lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          {/* Logo Brand Header */}
          <div className="p-6 border-b border-slate-800/80 flex items-center justify-between">
            <Link href="/" className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-primary-600 to-accent-500 flex items-center justify-center shadow-lg shadow-primary-500/20 text-white">
                <GraduationCap className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-white leading-tight">Beaconhouse</h2>
                <p className="text-xs text-primary-400 font-medium">Jalala Campus ERP</p>
              </div>
            </Link>
            <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-slate-400">
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* User Identification Tag */}
          <div className="px-5 py-4 m-3 rounded-2xl bg-slate-900 border border-slate-800">
            <p className="text-xs font-semibold text-white truncate">{user?.name || 'Authorized User'}</p>
            <div className="flex items-center justify-between mt-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400 bg-amber-950/60 px-2 py-0.5 rounded border border-amber-800/60">
                {user?.role}
              </span>
              <span className="text-[10px] text-slate-500 truncate max-w-[100px]">{user?.email}</span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="px-3 py-2 space-y-1 max-h-[calc(100vh-250px)] overflow-y-auto">
            {navLinks.map((item) => {
              const active = pathname === item.href
              const Icon = item.icon
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all duration-150 ${
                    active
                      ? 'bg-primary-600 text-white shadow-md shadow-primary-600/30 font-semibold'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${active ? 'text-white' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                </Link>
              )
            })}
          </nav>
        </div>

        {/* Bottom Actions: Logout */}
        <div className="p-4 border-t border-slate-800/80 bg-slate-950">
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-red-950/40 border border-slate-800 hover:border-red-800/50 text-slate-300 hover:text-red-300 text-xs font-semibold transition-all duration-150"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out Portal</span>
          </button>
        </div>
      </aside>

      {/* ── MAIN CONTENT WORKSPACE ── */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        
        {/* Topbar */}
        <header className="hidden lg:flex items-center justify-between px-8 py-4 bg-slate-950/60 border-b border-slate-800 backdrop-blur-md sticky top-0 z-30">
          <div>
            <h1 className="text-lg font-bold text-white capitalize">
              {pathname === '/dashboard' ? `${user?.role || 'User'} Dashboard` : pathname.split('/').pop()?.replace(/-/g, ' ')}
            </h1>
            <p className="text-xs text-slate-400">
              Beaconhouse Jalala Academic Management System (Official ERP)
            </p>
          </div>

          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="text-xs text-slate-400 hover:text-amber-400 transition-colors"
            >
              Public Website
            </Link>
            <div className="h-4 w-px bg-slate-800" />
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-xs text-emerald-400 font-medium">Session Active</span>
            </div>
          </div>
        </header>

        {/* Main Page Render */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>

    </div>
  )
}

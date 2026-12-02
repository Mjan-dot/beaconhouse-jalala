'use client'

import React from 'react'
import Link from 'next/link'
import {
  GraduationCap,
  BookOpen,
  Award,
  Users,
  Compass,
  ArrowRight,
  ShieldCheck,
  Calendar,
  CheckCircle2,
  Sparkles,
  ExternalLink,
  ChevronRight,
  Library,
  Cpu,
  Trophy,
  Microscope,
  Palette,
  HeartHandshake
} from 'lucide-react'

export default function HomePage() {
  return (
    <div className="relative min-h-screen bg-slate-900 text-slate-100 overflow-x-hidden selection:bg-amber-500 selection:text-slate-900">
      
      {/* ── BACKGROUND 3D GLOW ORBS ── */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-primary-600/20 rounded-full blur-3xl animate-pulse" />
        <div className="absolute top-1/3 -right-40 w-[30rem] h-[30rem] bg-accent-500/15 rounded-full blur-[100px]" />
        <div className="absolute -bottom-40 left-1/3 w-96 h-96 bg-secondary-500/15 rounded-full blur-3xl" />
        <div className="absolute inset-0 bg-[radial-gradient(#334155_1px,transparent_1px)] [background-size:24px_24px] opacity-25" />
      </div>

      {/* ── HERO SECTION WITH 3D PERSPECTIVE LAYOUT ── */}
      <section className="relative pt-36 pb-24 md:pt-44 md:pb-32 z-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Left Column: Headlines & CTAs */}
          <div className="lg:col-span-7 space-y-8">
            <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-white/10 border border-white/20 backdrop-blur-md text-xs font-semibold tracking-wide text-amber-300">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>OFFICIAL CAMPUS PORTAL & ERP</span>
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-ping" />
            </div>

            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-white leading-[1.1] font-display">
              Shaping Tomorrow's <br />
              <span className="bg-gradient-to-r from-blue-400 via-teal-300 to-amber-300 bg-clip-text text-transparent">
                Leaders Today
              </span>
            </h1>

            <p className="text-lg sm:text-xl text-slate-300 max-w-2xl font-light leading-relaxed">
              Welcome to <span className="text-white font-medium">Beaconhouse Jalala Campus</span>. 
              We offer world-class holistic learning from early years through secondary education, 
              empowering critical thinking, discipline, and moral excellence.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                href="/admissions"
                className="group relative inline-flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-primary-600 via-primary-500 to-accent-600 hover:from-primary-500 hover:to-accent-500 text-white font-semibold rounded-2xl shadow-xl shadow-primary-500/25 hover:shadow-primary-500/40 transition-all duration-300 hover:-translate-y-1"
              >
                <span>Apply for Admission</span>
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>

              <Link
                href="/login"
                className="inline-flex items-center gap-2.5 px-8 py-4 bg-slate-800/80 hover:bg-slate-700/80 text-white font-medium rounded-2xl border border-slate-700 hover:border-slate-500 backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5"
              >
                <span>Campus Portal Login</span>
                <ExternalLink className="w-4 h-4 text-slate-400" />
              </Link>
            </div>

            {/* Quick Metrics */}
            <div className="grid grid-cols-3 gap-4 pt-6 border-t border-slate-800/80 max-w-lg">
              <div>
                <p className="text-2xl sm:text-3xl font-extrabold text-white">45+</p>
                <p className="text-xs text-slate-400 font-medium">Years of Heritage</p>
              </div>
              <div>
                <p className="text-2xl sm:text-3xl font-extrabold text-accent-400">100%</p>
                <p className="text-xs text-slate-400 font-medium">Dedicated Faculty</p>
              </div>
              <div>
                <p className="text-2xl sm:text-3xl font-extrabold text-amber-400">1:18</p>
                <p className="text-xs text-slate-400 font-medium">Teacher-Student Ratio</p>
              </div>
            </div>
          </div>

          {/* Right Column: 3D Interactive Card Showcase */}
          <div className="lg:col-span-5 relative [perspective:1000px]">
            {/* Ambient Backlight */}
            <div className="absolute inset-0 bg-gradient-to-tr from-primary-500/20 to-teal-400/20 blur-2xl transform -rotate-3 scale-95 rounded-3xl" />

            {/* Main 3D Card */}
            <div className="relative bg-slate-800/90 border border-slate-700/80 rounded-3xl p-6 sm:p-8 backdrop-blur-xl shadow-2xl shadow-black/60 transform lg:rotate-y-[-6deg] lg:rotate-x-[4deg] hover:rotate-0 transition-transform duration-500">
              
              {/* Campus Visual Header with Placeholder notice */}
              <div className="relative h-48 sm:h-56 rounded-2xl overflow-hidden bg-gradient-to-br from-slate-900 to-primary-950 border border-slate-700/50 flex flex-col justify-end p-5">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(91,106,243,0.3),transparent_70%)]" />
                <div className="relative z-10">
                  <span className="inline-block px-2.5 py-1 rounded bg-amber-500/20 border border-amber-500/40 text-amber-300 text-xs font-semibold mb-2">
                    Jalala Campus Facilities
                  </span>
                  <h3 className="text-xl font-bold text-white">Modern Campus Infrastructure</h3>
                  <p className="text-xs text-slate-400 mt-1">Smart classrooms, specialized labs & recreation grounds</p>
                </div>
              </div>

              {/* Status List */}
              <div className="mt-6 space-y-3.5">
                <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-900/60 border border-slate-700/50">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                      <CheckCircle2 className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs font-medium text-slate-300">Fall Admissions 2025-2026</p>
                      <p className="text-[11px] text-slate-500">Open for Nursery to Grade 10</p>
                    </div>
                  </div>
                  <span className="text-xs font-semibold text-emerald-400">ACTIVE</span>
                </div>

                <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-900/60 border border-slate-700/50">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-blue-500/20 text-blue-400 flex items-center justify-center">
                      <GraduationCap className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs font-medium text-slate-300">Digital Parent Portal</p>
                      <p className="text-[11px] text-slate-500">Real-time attendance & fee statements</p>
                    </div>
                  </div>
                  <span className="text-xs font-semibold text-blue-400">ONLINE</span>
                </div>
              </div>

              {/* Verified Campus Notice */}
              <div className="mt-5 pt-4 border-t border-slate-700/60 flex items-center justify-between text-xs text-slate-400">
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  Role-Based Secure ERP
                </span>
                <span className="text-slate-500">Jalala, Mardan Region</span>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* ── ACADEMIC PROGRAMS ── */}
      <section className="relative z-10 py-20 bg-slate-950/70 border-t border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs font-bold uppercase tracking-wider text-primary-400 bg-primary-950/80 px-3 py-1 rounded-full border border-primary-800">
              Curriculum & Stages
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white mt-4 font-display">
              Comprehensive Academic Pathways
            </h2>
            <p className="text-slate-400 mt-3 text-base">
              Providing personalized learning and international standards for every stage of child development.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            
            {/* Primary School */}
            <div className="group relative bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-7 hover:border-primary-500/50 transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl hover:shadow-primary-600/10 flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 rounded-2xl bg-primary-600/20 text-primary-400 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                  <BookOpen className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-white mb-1">Primary School</h3>
                <p className="text-[11px] font-semibold text-primary-400 mb-3 uppercase tracking-wider">Class 1 to Class 5</p>
                <p className="text-xs text-slate-400 leading-relaxed mb-5">
                  Cultivating foundational numeracy, English phonics, and creative expression through engaging inquiry-based instruction.
                </p>
              </div>
              <ul className="space-y-2 text-[11px] text-slate-300 border-t border-slate-800 pt-4">
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>Activity-based experiential learning</span>
                </li>
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>Digital literacy & modern arts</span>
                </li>
              </ul>
            </div>

            {/* Middle School */}
            <div className="group relative bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-7 hover:border-accent-500/50 transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl hover:shadow-accent-600/10 flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 rounded-2xl bg-accent-600/20 text-accent-400 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                  <Compass className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-white mb-1">Middle School</h3>
                <p className="text-[11px] font-semibold text-accent-400 mb-3 uppercase tracking-wider">Class 6 to Class 8</p>
                <p className="text-xs text-slate-400 leading-relaxed mb-5">
                  Transitioning learners into critical analysis, science practicals, collaborative projects, and independent study skills.
                </p>
              </div>
              <ul className="space-y-2 text-[11px] text-slate-300 border-t border-slate-800 pt-4">
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-accent-400 shrink-0" />
                  <span>Advanced Sciences & Mathematics</span>
                </li>
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-accent-400 shrink-0" />
                  <span>Robotics & Coding integration</span>
                </li>
              </ul>
            </div>

            {/* Cambridge O-Levels */}
            <div className="group relative bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-7 hover:border-amber-500/50 transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl hover:shadow-amber-600/10 flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 rounded-2xl bg-amber-600/20 text-amber-400 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                  <Award className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-white mb-1">Cambridge O-Levels</h3>
                <p className="text-[11px] font-semibold text-amber-400 mb-3 uppercase tracking-wider">Grades 9 to 11 (CAIE)</p>
                <p className="text-xs text-slate-400 leading-relaxed mb-5">
                  Internationally recognized qualification benchmarked by Cambridge Assessment International Education (CAIE).
                </p>
              </div>
              <ul className="space-y-2 text-[11px] text-slate-300 border-t border-slate-800 pt-4">
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  <span>Sciences, Pre-Med & Computer pathways</span>
                </li>
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  <span>Past paper drills & mock CAIE exams</span>
                </li>
              </ul>
            </div>

            {/* The HomeBridge by Beaconhouse */}
            <div className="group relative bg-gradient-to-b from-purple-950/40 to-slate-900/90 border border-purple-800/60 rounded-3xl p-6 sm:p-7 hover:border-purple-500/70 transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl hover:shadow-purple-600/20 flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 rounded-2xl bg-purple-600/25 text-purple-300 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                  <Sparkles className="w-6 h-6" />
                </div>
                <div className="flex items-center justify-between mb-1">
                  <h3 className="text-xl font-bold text-white">HomeBridge</h3>
                  <span className="px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider bg-purple-500/20 text-purple-300 border border-purple-500/30">
                    Online / Hybrid
                  </span>
                </div>
                <p className="text-[11px] font-semibold text-purple-400 mb-3 uppercase tracking-wider">Cambridge O & A Levels</p>
                <p className="text-xs text-slate-400 leading-relaxed mb-5">
                  Beaconhouse’s premier blended schooling program: Learn from home with live teacher masterclasses and full campus lab access.
                </p>
              </div>
              <ul className="space-y-2 text-[11px] text-slate-300 border-t border-slate-800 pt-4">
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                  <span>Flexible schedules with live lectures</span>
                </li>
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                  <span>On-campus lab sessions & CAIE exams</span>
                </li>
              </ul>
            </div>

          </div>

          {/* ── HOMEBRIDGE & CAMBRIDGE SPOTLIGHT BANNER ── */}
          <div className="mt-12 p-8 sm:p-10 rounded-3xl bg-gradient-to-r from-purple-950/60 via-slate-900 to-primary-950/60 border border-purple-700/40 flex flex-col lg:flex-row items-center justify-between gap-8">
            <div className="space-y-3 max-w-2xl">
              <span className="text-[11px] font-bold text-purple-300 uppercase tracking-widest bg-purple-900/60 px-3 py-1 rounded-full border border-purple-700">
                Official Beaconhouse Innovation
              </span>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-white font-display">
                The HomeBridge & Cambridge International Programmes
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-light">
                Whether you choose on-campus Cambridge O-Levels or the flexible hybrid convenience of The HomeBridge by Beaconhouse, our Jalala Campus offers accredited instruction, laboratory access, and personalized mentorship for CAIE success.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4 shrink-0">
              <Link
                href="/academics#cambridge"
                className="px-6 py-3 bg-purple-600 hover:bg-purple-500 text-white font-semibold rounded-xl text-xs shadow-lg shadow-purple-600/30 transition-all flex items-center gap-2"
              >
                <span>Explore Cambridge Curricula</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/admissions"
                className="px-6 py-3 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold rounded-xl text-xs border border-slate-700 transition-colors"
              >
                <span>Apply for HomeBridge</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── CAMPUS FACILITIES SECTION ── */}
      <section className="relative z-10 py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-accent-400 bg-accent-950/80 px-3 py-1 rounded-full border border-accent-800">
              Infrastructure
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white mt-4 font-display">
              World-Class Learning Environment
            </h2>
          </div>
          <Link
            href="/about"
            className="mt-4 md:mt-0 inline-flex items-center gap-2 text-sm font-semibold text-primary-400 hover:text-primary-300 transition-colors"
          >
            <span>Explore Campus Tour</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            {
              title: 'Central Library',
              desc: 'Extensive repository of curriculum texts, reference materials, periodicals, and quiet study alcoves.',
              icon: Library,
              color: 'text-blue-400',
              bg: 'bg-blue-500/10'
            },
            {
              title: 'Science Laboratories',
              desc: 'Fully equipped experimental workstations for Physics, Chemistry, and Biology practical demonstrations.',
              icon: Microscope,
              color: 'text-emerald-400',
              bg: 'bg-emerald-500/10'
            },
            {
              title: 'Computer & ICT Suites',
              desc: 'High-speed networked terminals providing programming training, digital literacy, and online research.',
              icon: Cpu,
              color: 'text-purple-400',
              bg: 'bg-purple-500/10'
            },
            {
              title: 'Athletics & Sports Grounds',
              desc: 'Dedicated spaces for cricket, football, physical education sessions, and annual athletics events.',
              icon: Trophy,
              color: 'text-amber-400',
              bg: 'bg-amber-500/10'
            },
            {
              title: 'Visual Arts Studio',
              desc: 'Inspiring spaces for drawing, painting, model-making, and student creative exhibitions.',
              icon: Palette,
              color: 'text-rose-400',
              bg: 'bg-rose-500/10'
            },
            {
              title: 'Auditorium & Activity Hall',
              desc: 'Multi-purpose center for assemblies, co-curricular presentations, debates, and parent seminars.',
              icon: Users,
              color: 'text-cyan-400',
              bg: 'bg-cyan-500/10'
            },
          ].map((facility, i) => (
            <div
              key={i}
              className="p-6 rounded-2xl bg-slate-800/60 border border-slate-700/60 hover:bg-slate-800/90 hover:border-slate-600 transition-all duration-200"
            >
              <div className={`w-12 h-12 rounded-xl ${facility.bg} ${facility.color} flex items-center justify-center mb-4`}>
                <facility.icon className="w-6 h-6" />
              </div>
              <h4 className="text-lg font-bold text-white mb-2">{facility.title}</h4>
              <p className="text-sm text-slate-400 leading-relaxed">{facility.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── DIGITAL ERP HIGHLIGHT ── */}
      <section className="relative z-10 py-20 bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-gradient-to-r from-primary-950/70 to-slate-900/90 border border-primary-500/30 rounded-3xl p-8 sm:p-12 relative overflow-hidden">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
              <div>
                <span className="text-xs font-bold text-amber-400 uppercase tracking-widest bg-amber-950/60 px-3 py-1 rounded-full border border-amber-800">
                  Integrated Digital Campus
                </span>
                <h3 className="text-3xl sm:text-4xl font-extrabold text-white mt-4 font-display leading-tight">
                  A Paperless, Secure School ERP Experience
                </h3>
                <p className="text-slate-300 text-sm sm:text-base mt-4 leading-relaxed font-light">
                  Beaconhouse Jalala Campus provides a unified management portal connecting administration, 
                  faculty, students, and guardians. Manage daily academic workflows, digital attendance, 
                  grade transcripts, homework submissions, and official fee accounts seamlessly.
                </p>

                <div className="mt-8 flex flex-wrap gap-4">
                  <Link
                    href="/login"
                    className="inline-flex items-center gap-2 px-6 py-3 bg-primary-600 hover:bg-primary-500 text-white font-semibold rounded-xl shadow-lg transition-colors"
                  >
                    <span>Sign In to Portal</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    href="/contact"
                    className="inline-flex items-center gap-2 px-6 py-3 bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium rounded-xl border border-slate-700 transition-colors"
                  >
                    <span>Request Campus Support</span>
                  </Link>
                </div>
              </div>

              <div className="space-y-3">
                {[
                  { role: 'Administrators', desc: 'Centralized control over students, staff, academic sessions, and audit records.' },
                  { role: 'Faculty / Teachers', desc: 'Real-time roll-call attendance, gradebook entries, assignment publishing.' },
                  { role: 'Students', desc: 'Access class timetables, learning modules, test schedules, and digital submission.' },
                  { role: 'Parents & Guardians', desc: 'Monitor daily attendance alerts, term report cards, fee challans, and receipts.' },
                ].map((item, idx) => (
                  <div key={idx} className="p-4 rounded-xl bg-slate-900/80 border border-slate-700/60 flex items-start gap-3.5">
                    <div className="w-6 h-6 rounded-md bg-accent-500/20 text-accent-400 flex items-center justify-center shrink-0 mt-0.5">
                      <CheckCircle2 className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-white">{item.role}</p>
                      <p className="text-xs text-slate-400 mt-0.5">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── CALL TO ACTION ── */}
      <section className="relative z-10 py-24 text-center max-w-4xl mx-auto px-4 sm:px-6">
        <h2 className="text-3xl sm:text-5xl font-extrabold text-white font-display">
          Ready to join Beaconhouse Jalala Campus?
        </h2>
        <p className="text-slate-300 text-base sm:text-lg mt-4 max-w-2xl mx-auto">
          Take the first step towards securing your child's educational future. 
          Applications for the upcoming term are now open online.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <Link
            href="/admissions"
            className="px-8 py-4 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold rounded-2xl shadow-xl shadow-amber-500/20 transition-all hover:-translate-y-0.5"
          >
            Start Online Application
          </Link>
          <Link
            href="/contact"
            className="px-8 py-4 bg-slate-800 hover:bg-slate-700 text-white font-semibold rounded-2xl border border-slate-700 transition-colors"
          >
            Schedule Campus Visit
          </Link>
        </div>
      </section>

    </div>
  )
}

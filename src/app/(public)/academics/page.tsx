'use client'

import React from 'react'
import Link from 'next/link'
import {
  BookOpen,
  Calendar,
  Award,
  Layers,
  FileCheck,
  CheckCircle2,
  Clock,
  ArrowRight
} from 'lucide-react'

export default function AcademicsPage() {
  return (
    <div className="relative min-h-screen bg-slate-900 text-slate-100 pt-32 pb-24">
      {/* Header */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-16 text-center">
        <span className="text-xs font-bold uppercase tracking-widest text-primary-400 bg-primary-950/80 px-4 py-1.5 rounded-full border border-primary-800">
          Educational Structure
        </span>
        <h1 className="text-4xl sm:text-6xl font-extrabold text-white mt-6 font-display">
          Academics & Curricula
        </h1>
        <p className="text-lg text-slate-300 max-w-3xl mx-auto mt-4 leading-relaxed font-light">
          Delivering rigorous academic benchmarks tailored to national standards and global excellence.
        </p>
      </section>

      {/* Program Details */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-20 space-y-12">
        
        {/* Primary School */}
        <div id="primary" className="bg-slate-800/80 border border-slate-700/80 rounded-3xl p-8 lg:p-10 backdrop-blur-md">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-slate-700">
            <div>
              <span className="text-xs font-bold text-primary-400 uppercase tracking-widest">Stage 1</span>
              <h2 className="text-2xl sm:text-3xl font-bold text-white mt-1">Primary School (Grades 1 – 5)</h2>
              <p className="text-sm text-slate-400 mt-1">Foundational cognitive, linguistic, and numeric competence</p>
            </div>
            <span className="px-4 py-1.5 rounded-full bg-primary-500/10 border border-primary-500/30 text-primary-300 text-xs font-semibold self-start lg:self-auto">
              Ages 5 – 10
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-6">
            <div>
              <h4 className="text-sm font-semibold uppercase text-slate-300 tracking-wider mb-3">Key Subjects</h4>
              <div className="flex flex-wrap gap-2">
                {['English Language & Literature', 'Mathematics', 'General Science', 'Urdu', 'Islamiyat / Ethics', 'Social Studies', 'ICT & Computing', 'Art & Craft'].map((sub, i) => (
                  <span key={i} className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-slate-300">
                    {sub}
                  </span>
                ))}
              </div>
            </div>
            <div>
              <h4 className="text-sm font-semibold uppercase text-slate-300 tracking-wider mb-3">Learning Methodology</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Emphasis on phonics, reading fluency, mental mathematics, hands-on scientific discovery, and social skills development through guided inquiry and cooperative projects.
              </p>
            </div>
          </div>
        </div>

        {/* Middle School */}
        <div id="middle" className="bg-slate-800/80 border border-slate-700/80 rounded-3xl p-8 lg:p-10 backdrop-blur-md">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-slate-700">
            <div>
              <span className="text-xs font-bold text-accent-400 uppercase tracking-widest">Stage 2</span>
              <h2 className="text-2xl sm:text-3xl font-bold text-white mt-1">Middle School (Grades 6 – 8)</h2>
              <p className="text-sm text-slate-400 mt-1">Analytical transition, specialized disciplines, and critical thinking</p>
            </div>
            <span className="px-4 py-1.5 rounded-full bg-accent-500/10 border border-accent-500/30 text-accent-300 text-xs font-semibold self-start lg:self-auto">
              Ages 11 – 13
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-6">
            <div>
              <h4 className="text-sm font-semibold uppercase text-slate-300 tracking-wider mb-3">Key Subjects</h4>
              <div className="flex flex-wrap gap-2">
                {['English Literature & Grammar', 'Advanced Mathematics', 'Physics Foundations', 'Chemistry Foundations', 'Biology', 'Urdu', 'Islamiyat', 'Pakistan Studies', 'Computer Science & Coding'].map((sub, i) => (
                  <span key={i} className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-slate-300">
                    {sub}
                  </span>
                ))}
              </div>
            </div>
            <div>
              <h4 className="text-sm font-semibold uppercase text-slate-300 tracking-wider mb-3">Focus Areas</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Structured laboratory experiments, scientific reasoning, essay composition, research assignments, and preparation for senior academic pathways.
              </p>
            </div>
          </div>
        </div>

        {/* Secondary School */}
        <div id="secondary" className="bg-slate-800/80 border border-slate-700/80 rounded-3xl p-8 lg:p-10 backdrop-blur-md">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-slate-700">
            <div>
              <span className="text-xs font-bold text-amber-400 uppercase tracking-widest">Stage 3</span>
              <h2 className="text-2xl sm:text-3xl font-bold text-white mt-1">Secondary School (Matriculation Grades 9 – 10)</h2>
              <p className="text-sm text-slate-400 mt-1">Board Examination Preparation & National Curriculum Foundations</p>
            </div>
            <span className="px-4 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-semibold self-start lg:self-auto">
              Ages 14 – 16
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-6">
            <div>
              <h4 className="text-sm font-semibold uppercase text-slate-300 tracking-wider mb-3">Academic Streams</h4>
              <div className="space-y-2 text-xs text-slate-300">
                <p><strong className="text-white">Science Group:</strong> Physics, Chemistry, Biology / Computer Science, Mathematics, English, Urdu, Islamiyat, Pak Studies.</p>
                <p><strong className="text-white">General / Humanities:</strong> General Science, General Math, Economics / Civics, Electives.</p>
              </div>
            </div>
            <div>
              <h4 className="text-sm font-semibold uppercase text-slate-300 tracking-wider mb-3">Board & Assessment Standards</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Regular mock tests, past paper analysis, detailed continuous evaluations via our integrated ERP portal, and individualized remedial classes.
              </p>
            </div>
          </div>
        </div>

        {/* Cambridge O-Levels */}
        <div id="cambridge" className="bg-slate-800/80 border border-amber-500/40 rounded-3xl p-8 lg:p-10 backdrop-blur-md relative overflow-hidden">
          <div className="absolute top-0 right-0 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-slate-700 relative z-10">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 text-xs font-bold mb-2">
                <Award className="w-4 h-4 text-amber-400" />
                <span>Cambridge Assessment International Education (CAIE)</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-white mt-1">Cambridge O-Levels (Grades 9 – 11)</h2>
              <p className="text-sm text-slate-400 mt-1">Global benchmark qualification opening doors to top international universities</p>
            </div>
            <span className="px-4 py-1.5 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-300 text-xs font-semibold self-start lg:self-auto">
              Grades 9, 10 & 11
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-6 relative z-10">
            <div>
              <h4 className="text-sm font-semibold uppercase text-slate-300 tracking-wider mb-3">Cambridge Subject Offerings</h4>
              <div className="flex flex-wrap gap-2 text-xs">
                {[
                  'English Language (1123)',
                  'Mathematics Syllabus D (4024)',
                  'Physics (5054)',
                  'Chemistry (5070)',
                  'Biology (5090)',
                  'Computer Science (2210)',
                  'Pakistan Studies (2059)',
                  'Islamiyat (2058)',
                  'Urdu as a Second Language (3248)',
                  'Business Studies (7115)',
                  'Economics (2281)',
                  'Accounting (7707)',
                ].map((sub, i) => (
                  <span key={i} className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-amber-200">
                    {sub}
                  </span>
                ))}
              </div>
            </div>
            <div className="space-y-4">
              <div>
                <h4 className="text-sm font-semibold uppercase text-slate-300 tracking-wider mb-2">CAIE Academic Highlights</h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Beaconhouse Jalala Campus provides Cambridge-trained faculty, advanced STEM and computing laboratories, past examination archives, regular timed assessments, and full institutional CAIE registration support.
                </p>
              </div>
              <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-700/80 text-xs text-slate-300">
                <strong className="text-white block mb-1">Grading Benchmark:</strong>
                Graded strictly on the international Cambridge scale from <span className="text-amber-400 font-bold">A* through E</span> with recognized equivalency by IBCC Pakistan.
              </div>
            </div>
          </div>
        </div>

        {/* HomeBridge by Beaconhouse */}
        <div id="homebridge" className="bg-gradient-to-br from-purple-950/40 via-slate-800/90 to-slate-900 border border-purple-500/50 rounded-3xl p-8 lg:p-10 backdrop-blur-md relative overflow-hidden">
          <div className="absolute top-0 right-0 w-80 h-80 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-slate-700 relative z-10">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/40 text-xs font-bold mb-2">
                <span>The HomeBridge by Beaconhouse • Blended & Online Schooling</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-white mt-1">The HomeBridge Programme</h2>
              <p className="text-sm text-slate-400 mt-1">Premier hybrid education model combining online masterclasses with campus laboratories</p>
            </div>
            <span className="px-4 py-1.5 rounded-full bg-purple-500/20 border border-purple-500/40 text-purple-300 text-xs font-semibold self-start lg:self-auto">
              Hybrid / Remote Access
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-6 relative z-10">
            <div className="space-y-4">
              <h4 className="text-sm font-semibold uppercase text-slate-300 tracking-wider">How HomeBridge Works</h4>
              <p className="text-xs text-slate-300 leading-relaxed font-light">
                The HomeBridge provides learners the freedom to pursue globally recognized Cambridge qualifications from the convenience of home, backed by the credibility, faculty, and physical laboratory resources of Beaconhouse Jalala Campus.
              </p>
              <div className="space-y-2.5">
                {[
                  'Live, interactive virtual lectures conducted by master subject specialists',
                  'Recorded class archives and digital LMS materials available 24/7',
                  'Scheduled on-campus science laboratory practical sessions at Jalala Campus',
                  'One-on-one academic counseling, mental well-being, and career guidance',
                  'Direct campus enrollment and physical registration for official Cambridge examinations',
                ].map((item, idx) => (
                  <div key={idx} className="flex items-start gap-2.5 text-xs text-slate-300">
                    <CheckCircle2 className="w-4 h-4 text-purple-400 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-slate-900/90 border border-purple-800/60 flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-purple-400 bg-purple-950/80 px-2.5 py-1 rounded-full border border-purple-800">
                  Target Student Cohorts
                </span>
                <h4 className="text-base font-bold text-white mt-3 mb-2">Designed for Flexible Learning Needs</h4>
                <ul className="space-y-2 text-xs text-slate-400">
                  <li>• High-achieving athletes, performers, and students requiring custom study hours</li>
                  <li>• Families relocating or living at a distance from regular daily bus routes</li>
                  <li>• Students seeking private candidate transition with accredited institutional backing</li>
                  <li>• Learners preparing for O-Levels and A-Levels with intensive digital tutor support</li>
                </ul>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-800">
                <Link
                  href="/admissions"
                  className="w-full py-3 bg-purple-600 hover:bg-purple-500 text-white font-semibold rounded-xl text-xs flex items-center justify-center gap-2 shadow-lg shadow-purple-600/30 transition-all"
                >
                  <span>Apply for HomeBridge Admission</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>

      </section>

      {/* Academic Calendar Highlights */}
      <section id="calendar" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-20">
        <div className="bg-slate-950 border border-slate-800 rounded-3xl p-8">
          <div className="flex items-center gap-3 mb-6">
            <Calendar className="w-6 h-6 text-primary-400" />
            <h3 className="text-xl font-bold text-white">Academic Calendar Overview (2025 – 2026)</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs">
            <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800">
              <span className="text-amber-400 font-bold">April 2025</span>
              <h5 className="font-semibold text-white mt-1">Session Commencement</h5>
              <p className="text-slate-400 mt-1">Term 1 classes begin across all grades.</p>
            </div>
            <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800">
              <span className="text-blue-400 font-bold">September 2025</span>
              <h5 className="font-semibold text-white mt-1">Mid-Term Assessments</h5>
              <p className="text-slate-400 mt-1">Term 1 exams & parent-teacher feedback meetings.</p>
            </div>
            <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800">
              <span className="text-emerald-400 font-bold">October 2025</span>
              <h5 className="font-semibold text-white mt-1">Term 2 Begins</h5>
              <p className="text-slate-400 mt-1">Sports events, STEM fair, and winter curriculum.</p>
            </div>
            <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800">
              <span className="text-purple-400 font-bold">March 2026</span>
              <h5 className="font-semibold text-white mt-1">Final Examinations</h5>
              <p className="text-slate-400 mt-1">Annual terminal exams, report cards, and promotions.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

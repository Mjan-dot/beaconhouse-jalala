'use client'

import React from 'react'
import Link from 'next/link'
import {
  GraduationCap,
  Target,
  Eye,
  Heart,
  Shield,
  Award,
  Users,
  Building,
  CheckCircle2,
  ArrowRight
} from 'lucide-react'

export default function AboutPage() {
  return (
    <div className="relative min-h-screen bg-slate-900 text-slate-100 pt-32 pb-24">
      {/* Header */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-20 text-center">
        <span className="text-xs font-bold uppercase tracking-widest text-amber-400 bg-amber-950/80 px-4 py-1.5 rounded-full border border-amber-800">
          Heritage & Ethos
        </span>
        <h1 className="text-4xl sm:text-6xl font-extrabold text-white mt-6 font-display">
          About Beaconhouse Jalala Campus
        </h1>
        <p className="text-lg text-slate-300 max-w-3xl mx-auto mt-4 leading-relaxed font-light">
          Dedicated to cultivating intellectually curious, socially responsible, and globally prepared learners through progressive education and character building.
        </p>
      </section>

      {/* Mission & Vision & Values */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-24">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          <div className="bg-slate-800/80 border border-slate-700/80 rounded-3xl p-8 backdrop-blur-md">
            <div className="w-12 h-12 rounded-xl bg-primary-600/20 text-primary-400 flex items-center justify-center mb-6">
              <Target className="w-6 h-6" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-3">Our Mission</h3>
            <p className="text-sm text-slate-300 leading-relaxed">
              To provide an inclusive, stimulating, and academically rigorous environment that nurtures each student’s individuality, fosters critical inquiry, and prepares them to contribute positively to society.
            </p>
          </div>

          <div className="bg-slate-800/80 border border-slate-700/80 rounded-3xl p-8 backdrop-blur-md">
            <div className="w-12 h-12 rounded-xl bg-accent-600/20 text-accent-400 flex items-center justify-center mb-6">
              <Eye className="w-6 h-6" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-3">Our Vision</h3>
            <p className="text-sm text-slate-300 leading-relaxed">
              To be a beacon of educational excellence in Khyber Pakhtunkhwa, setting the standard for holistic development, digital learning, and future-ready leadership.
            </p>
          </div>

          <div className="bg-slate-800/80 border border-slate-700/80 rounded-3xl p-8 backdrop-blur-md">
            <div className="w-12 h-12 rounded-xl bg-amber-600/20 text-amber-400 flex items-center justify-center mb-6">
              <Heart className="w-6 h-6" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-3">Core Values</h3>
            <p className="text-sm text-slate-300 leading-relaxed">
              Integrity, empathy, respect, and perseverance form the cornerstone of our school community. We celebrate diversity and encourage ethical citizenship in all pursuits.
            </p>
          </div>

        </div>
      </section>

      {/* Educational Philosophy */}
      <section className="bg-slate-950/80 border-t border-b border-slate-800 py-20 mb-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-primary-400 bg-primary-950/80 px-3 py-1 rounded-full border border-primary-800">
                Pedagogy
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-white mt-4 font-display">
                Holistic & Child-Centered Learning
              </h2>
              <p className="text-slate-300 mt-4 leading-relaxed font-light text-sm sm:text-base">
                Education at Beaconhouse extends far beyond conventional memorization. We integrate inquiry-driven exploration, collaborative group learning, STEM laboratory sessions, arts, and sports.
              </p>
              <div className="mt-6 space-y-3">
                {[
                  'Differentiated instruction tailored to various learning styles',
                  'Emphasis on analytical comprehension and real-world application',
                  'Co-curricular clubs: Debating, Robotics, Model UN, and Eco-Warriors',
                  'Regular professional development training for all instructional staff',
                ].map((item, idx) => (
                  <div key={idx} className="flex items-center gap-3">
                    <CheckCircle2 className="w-5 h-5 text-accent-400 shrink-0" />
                    <span className="text-sm text-slate-300">{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-slate-800/80 border border-slate-700 rounded-3xl p-8">
              <h3 className="text-xl font-bold text-white mb-4">Leadership & Governance</h3>
              <p className="text-xs text-amber-300 bg-amber-950/40 border border-amber-800/60 p-3 rounded-xl mb-4">
                Note: In accordance with data integrity guidelines, administrative leadership profiles and staff identities can be officially configured by authorized school administrators in the settings portal.
              </p>
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-slate-800 flex items-center justify-center font-bold text-primary-400">
                    HM
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-white">Head of Campus</h4>
                    <p className="text-xs text-slate-400">Campus Administration & Academic Direction</p>
                  </div>
                </div>
                <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-slate-800 flex items-center justify-center font-bold text-accent-400">
                    AC
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-white">Academic Coordinator</h4>
                    <p className="text-xs text-slate-400">Curriculum Compliance & Assessment Supervision</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Call to action */}
      <section className="text-center max-w-3xl mx-auto px-4">
        <h3 className="text-2xl sm:text-3xl font-bold text-white">Interested in learning more?</h3>
        <p className="text-slate-400 text-sm mt-2">
          Discover our academic offerings or get in touch with our admissions office.
        </p>
        <div className="mt-6 flex justify-center gap-4">
          <Link
            href="/academics"
            className="px-6 py-3 bg-primary-600 hover:bg-primary-500 text-white font-semibold rounded-xl transition-colors inline-flex items-center gap-2"
          >
            <span>Explore Academics</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/contact"
            className="px-6 py-3 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold rounded-xl border border-slate-700 transition-colors"
          >
            Contact Campus
          </Link>
        </div>
      </section>
    </div>
  )
}

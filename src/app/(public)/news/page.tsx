'use client'

import React from 'react'
import { Calendar, Tag, Megaphone, Clock, Award, Users } from 'lucide-react'

export default function NewsPage() {
  const announcements = [
    {
      title: 'Academic Term 2025-2026 Orientation & Commencement',
      date: 'April 7, 2025',
      category: 'Academic',
      summary: 'Classes for the new academic year have officially begun. Parents can monitor daily timetables and digital roll-call via the portal.',
      priority: 'high'
    },
    {
      title: 'Annual Science Fair & STEM Exhibition Highlights',
      date: 'December 5, 2025',
      category: 'Events',
      summary: 'Students showcased impressive working prototypes in renewable energy, robotics, and biochemistry.',
      priority: 'normal'
    },
    {
      title: 'Inter-House Sports Tournament Announced',
      date: 'October 15, 2025',
      category: 'Sports',
      summary: 'Annual athletics competitions scheduled. Track and field matches will be conducted on the main sports ground.',
      priority: 'normal'
    },
    {
      title: 'Parent-Teacher Meeting (PTM) Schedule for Mid-Term Reviews',
      date: 'September 25, 2025',
      category: 'Advisory',
      summary: 'One-on-one sessions for guardians with subject instructors to review mid-term transcripts and learning milestones.',
      priority: 'high'
    }
  ]

  return (
    <div className="relative min-h-screen bg-slate-900 text-slate-100 pt-32 pb-24">
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-16 text-center">
        <span className="text-xs font-bold uppercase tracking-widest text-emerald-400 bg-emerald-950/80 px-4 py-1.5 rounded-full border border-emerald-800">
          Notices & Highlights
        </span>
        <h1 className="text-4xl sm:text-6xl font-extrabold text-white mt-6 font-display">
          News & Events
        </h1>
        <p className="text-lg text-slate-300 max-w-3xl mx-auto mt-4 leading-relaxed font-light">
          Stay updated with campus activities, announcements, academic milestones, and student achievements.
        </p>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {announcements.map((item, index) => (
            <div
              key={index}
              className="p-8 rounded-3xl bg-slate-800/80 border border-slate-700/80 hover:border-slate-600 transition-all duration-200 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-4 mb-4">
                  <span className="px-3 py-1 rounded-full text-xs font-semibold bg-primary-600/20 text-primary-400 border border-primary-500/30">
                    {item.category}
                  </span>
                  <div className="flex items-center gap-1.5 text-xs text-slate-400">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>{item.date}</span>
                  </div>
                </div>

                <h3 className="text-xl font-bold text-white mb-3 hover:text-primary-300 transition-colors">
                  {item.title}
                </h3>
                <p className="text-sm text-slate-300 leading-relaxed">
                  {item.summary}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-700/60 flex items-center justify-between text-xs text-slate-400">
                <span className="flex items-center gap-1 text-emerald-400 font-medium">
                  <Megaphone className="w-3.5 h-3.5" /> Official Announcement
                </span>
                <span className="text-slate-500">Jalala Campus</span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}

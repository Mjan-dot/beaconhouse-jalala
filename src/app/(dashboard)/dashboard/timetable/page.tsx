'use client'

import React, { useState, useEffect } from 'react'
import {
  Calendar,
  Clock,
  BookOpen,
  MapPin,
  User,
  Filter
} from 'lucide-react'

interface Slot {
  id: string
  day_of_week: number
  start_time: string
  end_time: string
  subject_name: string
  subject_code?: string
  room_name?: string
  teacher_name?: string
  section_name?: string
  class_name?: string
}

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

export default function TimetablePage() {
  const [slots, setSlots] = useState<Slot[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedDay, setSelectedDay] = useState<number>(1) // Monday = 1

  useEffect(() => {
    async function loadTimetable() {
      setLoading(true)
      try {
        const res = await fetch('/api/timetable')
        if (res.ok) {
          const json = await res.json()
          setSlots(json.data || [])
        }
      } catch (err) {
        console.error('Failed to load timetable:', err)
      } finally {
        setLoading(false)
      }
    }
    loadTimetable()
  }, [])

  const daySlots = slots.filter((s) => s.day_of_week === selectedDay)

  return (
    <div className="space-y-6">
      
      {/* ── HEADER ── */}
      <div className="p-6 sm:p-8 rounded-3xl bg-slate-800/80 border border-slate-700/80">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary-950/60 border border-primary-800 text-[11px] font-semibold text-primary-400 mb-2">
              <Calendar className="w-3.5 h-3.5" />
              <span>Weekly Academic Schedule</span>
            </div>
            <h2 className="text-2xl font-bold text-white">Class Timetable</h2>
            <p className="text-xs text-slate-400 mt-1">
              Official period distribution, classroom assignments, and teacher schedules.
            </p>
          </div>
        </div>

        {/* Day selection tabs */}
        <div className="flex flex-wrap gap-2 mt-6 pt-6 border-t border-slate-700">
          {DAYS.map((dayName, idx) => {
            const dayNum = idx + 1
            const active = selectedDay === dayNum
            return (
              <button
                key={dayNum}
                onClick={() => setSelectedDay(dayNum)}
                className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                  active
                    ? 'bg-primary-600 text-white shadow-md shadow-primary-600/30'
                    : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-700'
                }`}
              >
                {dayName}
              </button>
            )
          })}
        </div>
      </div>

      {/* ── PERIOD SLOTS ── */}
      <div className="bg-slate-800/80 border border-slate-700/80 rounded-3xl p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider">
            {DAYS[selectedDay - 1]} Schedule ({daySlots.length} Periods)
          </h3>
          <span className="text-xs text-slate-400">Regular Session Hours</span>
        </div>

        {loading ? (
          <div className="py-12 text-center text-slate-400 text-xs">
            <div className="w-6 h-6 border-2 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
            Loading class schedule...
          </div>
        ) : daySlots.length > 0 ? (
          <div className="space-y-3">
            {daySlots.map((slot) => (
              <div
                key={slot.id}
                className="p-4 rounded-2xl bg-slate-900 border border-slate-700/60 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-slate-600 transition-all"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-primary-600/20 text-primary-400 flex items-center justify-center font-bold text-xs shrink-0">
                    <BookOpen className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-white">{slot.subject_name}</h4>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400 mt-1">
                      {slot.teacher_name && (
                        <span className="flex items-center gap-1">
                          <User className="w-3.5 h-3.5 text-slate-500" />
                          <span>{slot.teacher_name}</span>
                        </span>
                      )}
                      {slot.room_name && (
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-slate-500" />
                          <span>{slot.room_name}</span>
                        </span>
                      )}
                      {slot.class_name && (
                        <span className="text-amber-400 font-medium">
                          {slot.class_name} ({slot.section_name})
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-start sm:self-auto bg-slate-800 px-3.5 py-1.5 rounded-xl border border-slate-700 text-xs text-slate-300 font-mono">
                  <Clock className="w-3.5 h-3.5 text-primary-400" />
                  <span>{slot.start_time} – {slot.end_time}</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-slate-400 py-8 text-center">
            No periods allocated for {DAYS[selectedDay - 1]}.
          </p>
        )}
      </div>

    </div>
  )
}

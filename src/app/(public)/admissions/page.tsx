'use client'

import React, { useState, useRef } from 'react'
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Upload,
  AlertCircle,
  Search,
  ClipboardList,
  Loader2,
  User,
  Phone,
  Mail,
  MapPin,
  FileText,
  GraduationCap,
  Users,
  Sparkles,
} from 'lucide-react'

const CLASSES = [
  'Early Years / Kindergarten',
  'Class 1',
  'Class 2',
  'Class 3',
  'Class 4',
  'Class 5',
  'Class 6',
  'Class 7',
  'Class 8',
  'Matriculation (Grade 9 - 10)',
  'Cambridge O-Level (Grade 9)',
  'Cambridge O-Level (Grade 10)',
  'Cambridge O-Level (Grade 11)',
  'HomeBridge — Cambridge O-Level (Blended / Online)',
  'HomeBridge — Cambridge A-Level (Blended / Online)',
]

const ADMISSION_STEPS = [
  {
    step: 1,
    title: 'Submit Inquiry',
    description: 'Complete the online admission form with student details and supporting documents.',
    icon: FileText,
  },
  {
    step: 2,
    title: 'Document Review',
    description: 'Our admissions team verifies your submitted records and grade eligibility.',
    icon: ClipboardList,
  },
  {
    step: 3,
    title: 'Interaction Session',
    description: 'Shortlisted candidates and parents are invited for a campus interaction.',
    icon: User,
  },
  {
    step: 4,
    title: 'Placement Assessment',
    description: 'A diagnostic written or oral assessment gauges academic readiness.',
    icon: GraduationCap,
  },
  {
    step: 5,
    title: 'Enrollment',
    description: 'Successful applicants receive an admission offer and complete registration.',
    icon: CheckCircle2,
  },
]

const REQUIREMENTS = [
  'Original Birth Certificate / NADRA B-Form (with photocopy)',
  'Previous school leaving certificate / Transfer Certificate (TC)',
  'Last two years academic progress report cards',
  'Recent passport-size photographs (4 copies)',
  'Copy of parent / guardian CNIC',
  'Vaccination & immunization record (for Early Years & Primary)',
]

const FAQS = [
  {
    q: 'Can I apply for Cambridge O-Levels or The HomeBridge online?',
    a: 'Yes! Select either Cambridge O-Level (Grades 9–11) or The HomeBridge blended programme from the class dropdown in the form below.',
  },
  {
    q: 'How do I track my application status after submitting?',
    a: 'Upon submission, you receive a unique reference code (e.g., BH-JALALA-2026-XXXXX). Enter this code in the Check Application Status box on this page at any time.',
  },
  {
    q: 'Is there an admission assessment?',
    a: 'Yes, an age-appropriate placement test in English, Mathematics, and Urdu/Science is conducted to ensure suitable academic placement.',
  },
  {
    q: 'Are sibling fee concessions available?',
    a: 'Families with two or more enrolled siblings may apply for tuition concessions according to campus policy. Contact the Bursar office for details.',
  },
]

function FaqItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="border border-slate-700/80 rounded-2xl overflow-hidden bg-slate-800/60">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between px-6 py-4 text-left hover:bg-slate-800 transition-colors"
      >
        <span className="font-semibold text-white text-sm pr-4">{q}</span>
        {open ? (
          <ChevronUp className="w-5 h-5 text-primary-400 shrink-0" />
        ) : (
          <ChevronDown className="w-5 h-5 text-slate-400 shrink-0" />
        )}
      </button>
      {open && (
        <div className="px-6 pb-4 bg-slate-900/60 text-slate-300 text-xs sm:text-sm leading-relaxed border-t border-slate-700/60">
          <p className="pt-3">{a}</p>
        </div>
      )}
    </div>
  )
}

const STATUS_STYLES: Record<string, { bg: string; text: string; label: string }> = {
  received: { bg: 'bg-blue-500/20 border-blue-500/40', text: 'text-blue-300', label: 'Application Received' },
  pending: { bg: 'bg-amber-500/20 border-amber-500/40', text: 'text-amber-300', label: 'Pending Review' },
  under_review: { bg: 'bg-amber-500/20 border-amber-500/40', text: 'text-amber-300', label: 'Under Review' },
  interview_scheduled: { bg: 'bg-purple-500/20 border-purple-500/40', text: 'text-purple-300', label: 'Interview Scheduled' },
  approved: { bg: 'bg-emerald-500/20 border-emerald-500/40', text: 'text-emerald-300', label: 'Approved for Enrollment' },
  rejected: { bg: 'bg-red-500/20 border-red-500/40', text: 'text-red-300', label: 'Not Approved' },
}

export default function AdmissionsPage() {
  const [formValues, setFormValues] = useState({
    studentFirstName: '',
    studentLastName: '',
    dateOfBirth: '',
    gender: '',
    applyingClass: '',
    previousSchool: '',
    parentFullName: '',
    parentPhone: '',
    parentEmail: '',
    address: '',
    additionalInfo: '',
  })

  const [submitState, setSubmitState] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [applicationNumber, setApplicationNumber] = useState<string | null>(null)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [fileError, setFileError] = useState<string | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  const [lookupCode, setLookupCode] = useState('')
  const [statusState, setStatusState] = useState<'idle' | 'loading' | 'found' | 'notfound' | 'error'>('idle')
  const [statusData, setStatusData] = useState<{
    applicationNumber: string
    studentName?: string
    status: string
    submittedAt: string
    applyingClass: string
  } | null>(null)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null
    setFileError(null)
    if (!file) {
      setSelectedFile(null)
      return
    }
    const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg']
    if (!allowedTypes.includes(file.type)) {
      setFileError('Only PDF, JPG, or PNG files are accepted.')
      setSelectedFile(null)
      if (fileRef.current) fileRef.current.value = ''
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setFileError('File size must not exceed 5 MB.')
      setSelectedFile(null)
      if (fileRef.current) fileRef.current.value = ''
      return
    }
    setSelectedFile(file)
  }

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitError(null)

    if (
      !formValues.studentFirstName.trim() ||
      !formValues.studentLastName.trim() ||
      !formValues.dateOfBirth ||
      !formValues.gender ||
      !formValues.applyingClass ||
      !formValues.parentFullName.trim() ||
      !formValues.parentPhone.trim() ||
      !formValues.parentEmail.trim() ||
      !formValues.address.trim()
    ) {
      setSubmitError('Please fill in all required fields marked with *.')
      return
    }

    setSubmitState('loading')
    try {
      const formData = new FormData()
      Object.entries(formValues).forEach(([k, v]) => {
        formData.append(k, v)
      })
      if (selectedFile) {
        formData.append('document', selectedFile)
      }

      const res = await fetch('/api/admissions/apply', {
        method: 'POST',
        body: formData,
      })
      const json = await res.json()
      if (!res.ok || !json.success) {
        setSubmitError(json.error || 'Submission failed. Please check your inputs and try again.')
        setSubmitState('error')
        return
      }

      setApplicationNumber(json.applicationNumber)
      setLookupCode(json.applicationNumber)
      setSubmitState('success')
      setFormValues({
        studentFirstName: '',
        studentLastName: '',
        dateOfBirth: '',
        gender: '',
        applyingClass: '',
        previousSchool: '',
        parentFullName: '',
        parentPhone: '',
        parentEmail: '',
        address: '',
        additionalInfo: '',
      })
      setSelectedFile(null)
      if (fileRef.current) fileRef.current.value = ''
    } catch {
      setSubmitError('Network error. Please check your connection and try again.')
      setSubmitState('error')
    }
  }

  const handleStatusCheck = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!lookupCode.trim()) return
    setStatusState('loading')
    setStatusData(null)
    try {
      const res = await fetch('/api/admissions/status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ applicationNumber: lookupCode.trim() }),
      })
      const json = await res.json()
      if (res.status === 404 || !json.success) {
        setStatusState('notfound')
        return
      }
      setStatusData(json.data)
      setStatusState('found')
    } catch {
      setStatusState('error')
    }
  }

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 pt-28 pb-24">
      {/* Hero */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-16 text-center">
        <div className="inline-flex items-center gap-2 bg-primary-950/80 border border-primary-700/60 rounded-full px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-primary-300 mb-6">
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          <span>Admissions Open — 2025–2026 Academic Session</span>
        </div>
        <h1 className="text-4xl sm:text-6xl font-extrabold text-white font-display leading-tight">
          Begin Your Journey at <br />
          <span className="bg-gradient-to-r from-blue-400 via-teal-300 to-amber-300 bg-clip-text text-transparent">
            Beaconhouse Jalala Campus
          </span>
        </h1>
        <p className="text-base sm:text-lg text-slate-300 max-w-2xl mx-auto mt-4 leading-relaxed font-light">
          Enroll in Early Years, Primary, Middle, Matriculation, Cambridge O-Levels, or The HomeBridge hybrid programme through our digital admissions portal.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <a
            href="#apply"
            className="px-8 py-3.5 bg-gradient-to-r from-primary-600 to-accent-600 hover:from-primary-500 hover:to-accent-500 text-white font-semibold rounded-2xl shadow-xl shadow-primary-500/20 transition-all"
          >
            Submit Online Application
          </a>
          <a
            href="#status"
            className="px-8 py-3.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold rounded-2xl border border-slate-700 transition-colors"
          >
            Check Application Status
          </a>
        </div>
      </section>

      {/* 5-Step Process */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-20">
        <div className="bg-slate-800/60 border border-slate-700/70 rounded-3xl p-8 sm:p-10">
          <h2 className="text-2xl font-bold text-white text-center mb-10 font-display">5-Step Admission Workflow</h2>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
            {ADMISSION_STEPS.map(({ step, title, description, icon: Icon }) => (
              <div key={step} className="p-5 rounded-2xl bg-slate-900/90 border border-slate-700/60 flex flex-col items-center text-center">
                <div className="w-12 h-12 rounded-2xl bg-primary-600/20 border border-primary-500/40 flex items-center justify-center text-primary-400 mb-4 relative">
                  <Icon className="w-6 h-6" />
                  <span className="absolute -top-2 -right-2 w-5 h-5 bg-amber-500 text-slate-950 rounded-full text-[10px] font-extrabold flex items-center justify-center">
                    {step}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-white mb-1.5">{title}</h3>
                <p className="text-xs text-slate-400 leading-relaxed">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Main Form & Status Grid */}
      <section id="apply" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Left 7 Cols: Application Form */}
          <div className="lg:col-span-7">
            {submitState === 'success' && applicationNumber ? (
              <div className="p-8 sm:p-12 rounded-3xl bg-slate-800/90 border-2 border-emerald-500/50 text-center shadow-2xl">
                <div className="w-16 h-16 bg-emerald-500/20 text-emerald-400 rounded-2xl flex items-center justify-center mx-auto mb-5">
                  <CheckCircle2 className="w-9 h-9" />
                </div>
                <h3 className="text-2xl font-bold text-white mb-2">Application Received!</h3>
                <p className="text-xs sm:text-sm text-slate-300 max-w-md mx-auto mb-6">
                  Your admission inquiry has been saved to the Beaconhouse Jalala ERP database. Please save your reference number below:
                </p>
                <div className="inline-block bg-slate-950 border border-emerald-500/40 rounded-2xl px-8 py-4 mb-6">
                  <p className="text-[11px] text-slate-400 uppercase tracking-widest mb-1">Official Reference Code</p>
                  <p className="text-2xl font-mono font-extrabold text-emerald-400 tracking-wider select-all">
                    {applicationNumber}
                  </p>
                </div>
                <div>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitState('idle')
                      setApplicationNumber(null)
                    }}
                    className="px-6 py-3 bg-primary-600 hover:bg-primary-500 text-white text-xs font-semibold rounded-xl transition-colors"
                  >
                    Submit Another Application
                  </button>
                </div>
              </div>
            ) : (
              <div className="bg-slate-800/80 border border-slate-700/80 rounded-3xl p-6 sm:p-10">
                <div className="pb-6 mb-6 border-b border-slate-700">
                  <h2 className="text-2xl font-bold text-white">Online Admission Form</h2>
                  <p className="text-xs text-slate-400 mt-1">
                    Fields marked with <span className="text-amber-400">*</span> are required.
                  </p>
                </div>

                {submitError && (
                  <div className="mb-6 flex items-start gap-3 p-4 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{submitError}</span>
                  </div>
                )}

                <form onSubmit={handleFormSubmit} className="space-y-6 text-xs">
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-primary-400 mb-4 flex items-center gap-2">
                      <User className="w-4 h-4" /> Student Particulars
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-slate-300 font-semibold mb-1.5">First Name *</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. Zeeshan"
                          value={formValues.studentFirstName}
                          onChange={(e) => setFormValues({ ...formValues, studentFirstName: e.target.value })}
                          className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-primary-500"
                        />
                      </div>
                      <div>
                        <label className="block text-slate-300 font-semibold mb-1.5">Last Name *</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. Tariq"
                          value={formValues.studentLastName}
                          onChange={(e) => setFormValues({ ...formValues, studentLastName: e.target.value })}
                          className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-primary-500"
                        />
                      </div>
                      <div>
                        <label className="block text-slate-300 font-semibold mb-1.5">Date of Birth *</label>
                        <input
                          type="date"
                          required
                          value={formValues.dateOfBirth}
                          onChange={(e) => setFormValues({ ...formValues, dateOfBirth: e.target.value })}
                          className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                        />
                      </div>
                      <div>
                        <label className="block text-slate-300 font-semibold mb-1.5">Gender *</label>
                        <select
                          required
                          value={formValues.gender}
                          onChange={(e) => setFormValues({ ...formValues, gender: e.target.value })}
                          className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                        >
                          <option value="">Select gender...</option>
                          <option value="male">Male</option>
                          <option value="female">Female</option>
                          <option value="other">Other</option>
                        </select>
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-slate-300 font-semibold mb-1.5">Applying for Programme / Class *</label>
                        <select
                          required
                          value={formValues.applyingClass}
                          onChange={(e) => setFormValues({ ...formValues, applyingClass: e.target.value })}
                          className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                        >
                          <option value="">Select class or Cambridge / HomeBridge pathway...</option>
                          {CLASSES.map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-slate-300 font-semibold mb-1.5">Previous School (Optional)</label>
                        <input
                          type="text"
                          placeholder="Name of previous school (if applicable)"
                          value={formValues.previousSchool}
                          onChange={(e) => setFormValues({ ...formValues, previousSchool: e.target.value })}
                          className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-primary-500"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-700/80">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-accent-400 mb-4 flex items-center gap-2">
                      <Users className="w-4 h-4" /> Parent / Guardian Details
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-slate-300 font-semibold mb-1.5">Guardian Full Name *</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. Tariq Mehmood"
                          value={formValues.parentFullName}
                          onChange={(e) => setFormValues({ ...formValues, parentFullName: e.target.value })}
                          className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-primary-500"
                        />
                      </div>
                      <div>
                        <label className="block text-slate-300 font-semibold mb-1.5">Contact Phone *</label>
                        <input
                          type="tel"
                          required
                          placeholder="e.g. 0300-1234567"
                          value={formValues.parentPhone}
                          onChange={(e) => setFormValues({ ...formValues, parentPhone: e.target.value })}
                          className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-primary-500"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-slate-300 font-semibold mb-1.5">Guardian Email Address *</label>
                        <input
                          type="email"
                          required
                          placeholder="parent@example.com"
                          value={formValues.parentEmail}
                          onChange={(e) => setFormValues({ ...formValues, parentEmail: e.target.value })}
                          className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-primary-500"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-slate-300 font-semibold mb-1.5">Residential Address *</label>
                        <textarea
                          rows={2}
                          required
                          placeholder="Full street address, town/village, district..."
                          value={formValues.address}
                          onChange={(e) => setFormValues({ ...formValues, address: e.target.value })}
                          className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Supporting Document Upload */}
                  <div className="pt-4 border-t border-slate-700/80">
                    <label className="block text-slate-300 font-semibold mb-2">
                      Supporting Document (Optional — Birth Certificate / Report Card, PDF/JPG/PNG max 5MB)
                    </label>
                    <div
                      onClick={() => fileRef.current?.click()}
                      className="p-6 border-2 border-dashed border-slate-700 hover:border-primary-500 rounded-2xl bg-slate-900/60 text-center cursor-pointer transition-colors"
                    >
                      <Upload className="w-6 h-6 text-primary-400 mx-auto mb-2" />
                      {selectedFile ? (
                        <p className="text-xs font-semibold text-emerald-400">
                          {selectedFile.name} ({(selectedFile.size / 1024).toFixed(1)} KB)
                        </p>
                      ) : (
                        <p className="text-xs text-slate-400">Click to select a PDF, JPG, or PNG document</p>
                      )}
                      <input
                        ref={fileRef}
                        type="file"
                        accept=".pdf,.jpg,.jpeg,.png"
                        className="hidden"
                        onChange={handleFileChange}
                      />
                    </div>
                    {fileError && <p className="text-red-400 text-xs mt-1.5">{fileError}</p>}
                  </div>

                  <button
                    type="submit"
                    disabled={submitState === 'loading'}
                    className="w-full py-4 rounded-2xl bg-gradient-to-r from-primary-600 to-accent-600 hover:from-primary-500 hover:to-accent-500 disabled:opacity-50 text-white font-bold text-sm shadow-xl shadow-primary-600/25 transition-all flex items-center justify-center gap-2"
                  >
                    {submitState === 'loading' ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Submitting Application...</span>
                      </>
                    ) : (
                      <>
                        <GraduationCap className="w-5 h-5" />
                        <span>Submit Official Admission Inquiry</span>
                      </>
                    )}
                  </button>
                </form>
              </div>
            )}
          </div>

          {/* Right 5 Cols: Status Tracker & Checklist */}
          <div id="status" className="lg:col-span-5 space-y-8">
            {/* Status Checker */}
            <div className="bg-slate-800/80 border border-slate-700/80 rounded-3xl p-6 sm:p-8">
              <h3 className="text-xl font-bold text-white mb-2">Check Application Status</h3>
              <p className="text-xs text-slate-400 mb-6">
                Enter your reference number (e.g., <span className="font-mono text-slate-300">BH-JALALA-2026-XXXXX</span>) to view live progress.
              </p>

              <form onSubmit={handleStatusCheck} className="flex gap-2.5">
                <input
                  type="text"
                  required
                  value={lookupCode}
                  onChange={(e) => setLookupCode(e.target.value)}
                  placeholder="BH-JALALA-2026-..."
                  className="flex-1 px-4 py-3 rounded-xl bg-slate-900 border border-slate-700 text-white font-mono text-xs placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
                <button
                  type="submit"
                  disabled={statusState === 'loading'}
                  className="px-5 py-3 bg-primary-600 hover:bg-primary-500 text-white font-semibold rounded-xl text-xs transition-colors flex items-center gap-1.5 shrink-0"
                >
                  {statusState === 'loading' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
                  <span>Track</span>
                </button>
              </form>

              {statusState === 'found' && statusData && (() => {
                const st = STATUS_STYLES[statusData.status] || {
                  bg: 'bg-slate-800 border-slate-700',
                  text: 'text-slate-300',
                  label: statusData.status,
                }
                return (
                  <div className="mt-6 p-5 rounded-2xl bg-slate-900 border border-slate-700/80 space-y-3 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono font-bold text-white">{statusData.applicationNumber}</span>
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase border ${st.bg} ${st.text}`}>
                        {st.label}
                      </span>
                    </div>
                    {statusData.studentName && (
                      <p className="text-slate-300">
                        <strong className="text-white">Applicant:</strong> {statusData.studentName}
                      </p>
                    )}
                    <p className="text-slate-300">
                      <strong className="text-white">Programme / Class:</strong> {statusData.applyingClass}
                    </p>
                    <p className="text-slate-400 text-[11px]">
                      Submitted: {new Date(statusData.submittedAt).toLocaleDateString()}
                    </p>
                  </div>
                )
              })()}

              {statusState === 'notfound' && (
                <div className="mt-4 p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>No application found matching that reference number.</span>
                </div>
              )}
            </div>

            {/* Required Documents */}
            <div className="bg-slate-800/80 border border-slate-700/80 rounded-3xl p-6 sm:p-8">
              <h3 className="text-lg font-bold text-white mb-4">Required Documents Checklist</h3>
              <ul className="space-y-3">
                {REQUIREMENTS.map((req, i) => (
                  <li key={i} className="flex items-start gap-3 text-xs text-slate-300">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{req}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* FAQs */}
            <div className="space-y-3">
              <h3 className="text-lg font-bold text-white px-1">Frequently Asked Questions</h3>
              {FAQS.map((f, i) => (
                <FaqItem key={i} q={f.q} a={f.a} />
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

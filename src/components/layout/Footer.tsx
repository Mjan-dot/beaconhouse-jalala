// src/components/layout/Footer.tsx
import Link from 'next/link'
import { GraduationCap, Phone, Mail, MapPin, Globe, Share2 } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="bg-slate-950 text-slate-300">
      {/* Main footer */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="lg:col-span-1">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-accent-500 rounded-xl flex items-center justify-center">
                <GraduationCap className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="font-display font-bold text-white">Beaconhouse</p>
                <p className="text-xs text-primary-400">Jalala Campus</p>
              </div>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed mb-6">
              Committed to nurturing brilliant minds through excellence in education, character development, and holistic growth.
            </p>
            <div className="flex gap-3">
              {[
                { icon: Globe, href: 'https://www.beaconhouse.net', label: 'Official Beaconhouse' },
                { icon: Share2, href: '#', label: 'Share Campus Info' },
              ].map(({ icon: Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="w-9 h-9 bg-slate-800 hover:bg-primary-600 rounded-lg flex items-center justify-center transition-colors duration-200"
                >
                  <Icon className="w-4 h-4 text-slate-300" />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-display font-semibold text-white mb-4">Quick Links</h3>
            <ul className="space-y-3">
              {[
                { label: 'About Us', href: '/about' },
                { label: 'Academics', href: '/academics' },
                { label: 'Admissions', href: '/admissions' },
                { label: 'News & Events', href: '/news' },
                { label: 'Contact Us', href: '/contact' },
                { label: 'Student Portal', href: '/login' },
              ].map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-slate-400 hover:text-primary-400 transition-colors flex items-center gap-2 group"
                  >
                    <span className="w-1 h-1 rounded-full bg-primary-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Academic Links */}
          <div>
            <h3 className="font-display font-semibold text-white mb-4">Academics</h3>
            <ul className="space-y-3">
              {[
                { label: 'Primary School', href: '/academics#primary' },
                { label: 'Middle School', href: '/academics#middle' },
                { label: 'Secondary School', href: '/academics#secondary' },
                { label: 'Academic Calendar', href: '/academics#calendar' },
                { label: 'Exam Schedule', href: '/academics#examinations' },
                { label: 'Online Resources', href: '/login' },
              ].map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-slate-400 hover:text-primary-400 transition-colors flex items-center gap-2 group"
                  >
                    <span className="w-1 h-1 rounded-full bg-primary-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-display font-semibold text-white mb-4">Contact Us</h3>
            <ul className="space-y-4">
              <li className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-primary-400 mt-0.5 shrink-0" />
                <span className="text-sm text-slate-400">
                  Beaconhouse Jalala Campus<br />
                  Jalala, Pakistan<br />
                  <em className="text-xs text-slate-500">[Verified address — update before launch]</em>
                </span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-primary-400 shrink-0" />
                <span className="text-sm text-slate-400">
                  [Verified phone — update before launch]
                </span>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-primary-400 shrink-0" />
                <a href="mailto:info@beaconhouse-jalala.edu.pk" className="text-sm text-slate-400 hover:text-primary-400 transition-colors">
                  [Verified email — update before launch]
                </a>
              </li>
            </ul>

            <div className="mt-6">
              <p className="text-xs text-slate-500 uppercase tracking-wider font-semibold mb-2">Office Hours</p>
              <p className="text-sm text-slate-400">Monday – Saturday</p>
              <p className="text-sm text-slate-400">8:00 AM – 3:00 PM</p>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row justify-between items-center gap-3">
          <p className="text-xs text-slate-500">
            © {new Date().getFullYear()} Beaconhouse Jalala Campus. All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            <Link href="/privacy" className="text-xs text-slate-500 hover:text-slate-300 transition-colors">
              Privacy Policy
            </Link>
            <Link href="/terms" className="text-xs text-slate-500 hover:text-slate-300 transition-colors">
              Terms of Use
            </Link>
            <span className="text-xs text-slate-600">ERP v1.0</span>
          </div>
        </div>
      </div>
    </footer>
  )
}

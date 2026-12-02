// src/app/layout.tsx — Root Layout
import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: {
    template: '%s | Beaconhouse Jalala Campus',
    default: 'Beaconhouse Jalala Campus — Official School Website & ERP Portal',
  },
  description:
    'Beaconhouse Jalala Campus — Official school website and integrated digital ERP portal for students, parents, faculty, and administration.',
  keywords: ['Beaconhouse', 'Jalala', 'Campus', 'Pakistan', 'Cambridge O-Levels', 'HomeBridge', 'School ERP'],
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=Poppins:wght@400;500;600;700;800;900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-sans antialiased bg-slate-900 text-slate-100">{children}</body>
    </html>
  )
}

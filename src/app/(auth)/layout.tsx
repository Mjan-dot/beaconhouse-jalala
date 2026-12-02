// src/app/(auth)/layout.tsx — Auth layout (no navbar/footer)
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen">
      {children}
    </div>
  )
}

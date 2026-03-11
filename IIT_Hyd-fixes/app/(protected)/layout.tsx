'use client'

import { ReactNode } from 'react'
import { useUser } from '@clerk/nextjs'
import { useRouter } from 'next/navigation'
import { InstitutionalSidebar } from '@/components/layout/institutional-sidebar'
import { InstitutionalTopBar } from '@/components/layout/institutional-topbar'
import { UserSync } from '@/components/auth/user-sync'

export default function ProtectedLayout({ children }: { children: ReactNode }) {
  const { isLoaded, isSignedIn } = useUser()
  const router = useRouter()

  // Redirect to sign-in if not authenticated
  if (isLoaded && !isSignedIn) {
    router.push('/sign-in')
    return null
  }

  if (!isLoaded) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#1a1f2e]">
        <div className="text-slate-400 text-sm font-mono">Initializing...</div>
      </div>
    )
  }

  return (
    <div className="flex h-screen bg-[#1a1f2e] overflow-hidden">
      <UserSync />
      
      {/* Subtle grid background */}
      <div className="fixed inset-0 bg-[linear-gradient(rgba(148,163,184,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(148,163,184,0.02)_1px,transparent_1px)] bg-[size:32px_32px] pointer-events-none" />
      
      <InstitutionalSidebar />
      
      <div className="flex flex-col flex-1 relative">
        <InstitutionalTopBar />
        
        <main className="flex-1 overflow-auto">
          <div className="h-full">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}

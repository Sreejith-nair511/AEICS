'use client'

import { useEffect, useState, useRef } from 'react'
import { Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import { useClerk } from '@clerk/nextjs'

function ForceRefreshContent() {
  const searchParams = useSearchParams()
  const { signOut, session } = useClerk()
  const [status, setStatus] = useState('Setting up your account...')
  const [error, setError] = useState('')
  const ran = useRef(false)

  useEffect(() => {
    if (ran.current) return
    ran.current = true

    async function provision() {
      try {
        // ── Step 1: Provision user in Supabase + write Clerk publicMetadata ───
        setStatus('Provisioning account...')
        const syncRes = await fetch('/api/sync-user', { method: 'POST' })
        const syncData = await syncRes.json()

        if (!syncRes.ok && !syncData.success && !syncData.action) {
          throw new Error(syncData.error || 'Provisioning failed')
        }

        // ── Step 2: Force Clerk to reload the session from its server ─────────
        // session.touch() tells Clerk's SDK to re-fetch the session object,
        // which pulls in the latest publicMetadata we just wrote.
        setStatus('Refreshing session token...')
        if (session) {
          await session.reload()
        }

        // Give Clerk a moment to propagate before the next request
        await new Promise(resolve => setTimeout(resolve, 800))

        setStatus('Done! Redirecting...')

        // ── Step 3: Hard navigate so the browser sends the refreshed cookie ───
        const redirectTo = searchParams.get('redirect_url') || '/'
        const safePath = redirectTo.startsWith('/') ? redirectTo : '/'
        window.location.replace(safePath)

      } catch (err: any) {
        console.error('Force refresh error:', err)
        setError(err.message || 'Something went wrong.')
        setStatus('')
      }
    }

    provision()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className="min-h-screen bg-[#1a1f2e] text-white flex items-center justify-center">
      <div className="text-center space-y-4">
        {!error && (
          <div className="flex justify-center">
            <div className="w-8 h-8 border-2 border-emerald-400 border-t-transparent rounded-full animate-spin" />
          </div>
        )}

        {status && (
          <div className="text-lg font-semibold text-white">{status}</div>
        )}

        {error && (
          <div className="space-y-4">
            <div className="text-red-400 text-sm max-w-sm mx-auto">{error}</div>
            <p className="text-slate-400 text-xs">
              Try signing out and back in. If this persists, contact your administrator.
            </p>
            <div className="flex gap-3 justify-center">
              <button
                onClick={() => signOut({ redirectUrl: '/sign-in' })}
                className="px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded text-sm transition-colors"
              >
                Sign Out
              </button>
              <button
                onClick={() => { ran.current = false; setError(''); setStatus('Retrying...'); }}
                className="px-4 py-2 bg-emerald-700 hover:bg-emerald-600 rounded text-sm transition-colors"
              >
                Retry
              </button>
            </div>
          </div>
        )}

        <div className="text-sm text-slate-400 font-mono">
          Aegis Credit Intelligence
        </div>
      </div>
    </div>
  )
}

export default function ForceRefreshPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#1a1f2e] flex items-center justify-center">
          <div className="w-8 h-8 border-2 border-emerald-400 border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <ForceRefreshContent />
    </Suspense>
  )
}

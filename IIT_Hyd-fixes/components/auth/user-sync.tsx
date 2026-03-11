'use client'

import { useEffect, useRef } from 'react'
import { useUser } from '@clerk/nextjs'

export function UserSync() {
  const { isLoaded, isSignedIn, user } = useUser()
  // Use a ref so it never triggers re-runs of the effect
  const hasSynced = useRef(false)

  useEffect(() => {
    // Only run once, and only when Clerk is fully loaded with a signed-in user
    if (!isLoaded || !isSignedIn || !user) return
    if (hasSynced.current) return
    hasSynced.current = true

    async function syncUser() {
      try {
        // Check if already synced — if yes, do nothing
        const checkRes  = await fetch('/api/sync-user')
        const checkData = await checkRes.json()
        if (checkData.synced) return

        // Not synced yet — call POST to provision/sync
        await fetch('/api/sync-user', { method: 'POST' })
      } catch (error) {
        console.error('[UserSync] sync error:', error)
      }
    }

    syncUser()
  }, [isLoaded, isSignedIn, user]) // NO syncing state in deps — that was the loop cause

  return null
}

import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server'
import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

const isPublicRoute = createRouteMatcher([
  '/sign-in(.*)',
  '/sign-up(.*)',
  '/api/webhooks(.*)',
  '/api/sync-user(.*)',
  '/setup-required(.*)',
  '/debug-auth(.*)',
  '/force-refresh(.*)',
])

const isAdminRoute       = createRouteMatcher(['/settings(.*)'])
const isUnderwriterRoute = createRouteMatcher(['/underwriting(.*)'])

// Supabase admin client for middleware fallback lookup
function getSupabaseAdmin() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false } }
  )
}

export default clerkMiddleware(async (auth, req) => {
  const { userId } = await auth()

  // Always allow public routes
  if (isPublicRoute(req)) {
    return NextResponse.next()
  }

  // Not signed in → redirect to sign-in
  if (!userId) {
    const signInUrl = new URL('/sign-in', req.url)
    signInUrl.searchParams.set('redirect_url', req.url)
    return NextResponse.redirect(signInUrl)
  }

  const { sessionClaims } = await auth()
  const metadata       = sessionClaims?.publicMetadata as any
  let role             = metadata?.role
  let organizationId   = metadata?.organizationId

  // ── JWT metadata missing (stale token) — check Supabase directly ─────────
  // This handles the window between when we write Clerk metadata and when
  // the JWT cookie is rotated by Clerk's servers.
  if (!role || !organizationId) {
    try {
      const supabase = getSupabaseAdmin()
      const { data: dbUser } = await supabase
        .from('users')
        .select('role, organization_id')
        .eq('clerk_user_id', userId)
        .single()

      if (dbUser) {
        role           = dbUser.role
        organizationId = dbUser.organization_id
      }
    } catch (e) {
      // Supabase lookup failed — fall through to /force-refresh
    }
  }

  // Still nothing — send to force-refresh to provision
  if (!role || !organizationId) {
    const refreshUrl = new URL('/force-refresh', req.url)
    const dest = req.nextUrl.pathname
    if (dest && dest !== '/force-refresh') {
      refreshUrl.searchParams.set('redirect_url', dest)
    }
    return NextResponse.redirect(refreshUrl)
  }

  // ── Role-based guards ─────────────────────────────────────────────────────
  if (isAdminRoute(req) && role !== 'admin') {
    return NextResponse.redirect(new URL('/', req.url))
  }

  if (isUnderwriterRoute(req) && !['admin', 'underwriter'].includes(role)) {
    return NextResponse.redirect(new URL('/', req.url))
  }

  return NextResponse.next()
})

export const config = {
  matcher: [
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    '/(api|trpc)(.*)',
  ],
}

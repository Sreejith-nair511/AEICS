import { NextRequest, NextResponse } from 'next/server'
import { auth, currentUser, clerkClient } from '@clerk/nextjs/server'
import { supabaseAdmin } from '@/lib/supabase/server'
import { createAuditLog } from '@/lib/audit/logger'

// ─── Default org for every new auto-provisioned user ─────────────────────────
const DEFAULT_ORG_ID   = '550e8400-e29b-41d4-a716-446655440001'
const DEFAULT_ORG_NAME = 'Test Bank'
const DEFAULT_ROLE     = 'viewer' as const

// ─── Ensure the default org exists in Supabase ───────────────────────────────
async function ensureDefaultOrg() {
  const { data: existing } = await supabaseAdmin
    .from('organizations')
    .select('id, name')
    .eq('id', DEFAULT_ORG_ID)
    .single()

  if (!existing) {
    const { error } = await supabaseAdmin
      .from('organizations')
      .insert({ id: DEFAULT_ORG_ID, name: DEFAULT_ORG_NAME })
    if (error) throw new Error(`Failed to create default org: ${error.message}`)
  }

  return { id: DEFAULT_ORG_ID, name: DEFAULT_ORG_NAME }
}

// ─── Write Clerk publicMetadata (always called when metadata is missing) ──────
async function setClerkMetadata(
  userId: string,
  role: string,
  orgId: string,
  orgName: string
) {
  const client = await clerkClient()
  await client.users.updateUserMetadata(userId, {
    publicMetadata: { role, organizationId: orgId, organizationName: orgName },
  })
}

// ─── POST: sync or auto-provision the current user ───────────────────────────
export async function POST(request: NextRequest) {
  try {
    const { userId } = await auth()
    const clerkUser  = await currentUser()

    if (!userId || !clerkUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const email      = clerkUser.emailAddresses[0]?.emailAddress || ''
    const metadata   = clerkUser.publicMetadata as {
      role?: string
      organizationId?: string
      organizationName?: string
    }

    // ── 1. Check Supabase first — source of truth ─────────────────────────────
    const { data: existingUser } = await supabaseAdmin
      .from('users')
      .select('*')
      .eq('clerk_user_id', userId)
      .single()

    if (existingUser) {
      // User row exists — use DB values as the authority
      const role   = existingUser.role
      const orgId  = existingUser.organization_id

      // Always sync Clerk metadata from DB (fixes stale JWT issue)
      const { data: org } = await supabaseAdmin
        .from('organizations')
        .select('name')
        .eq('id', orgId)
        .single()

      await setClerkMetadata(userId, role, orgId, org?.name ?? DEFAULT_ORG_NAME)

      // Keep DB row up to date
      const { data: updatedUser } = await supabaseAdmin
        .from('users')
        .update({
          email,
          first_name:  clerkUser.firstName,
          last_name:   clerkUser.lastName,
          updated_at:  new Date().toISOString(),
        })
        .eq('clerk_user_id', userId)
        .select()
        .single()

      await createAuditLog({
        userId,
        organizationId: orgId,
        actionType: 'user_updated',
        entityType: 'user',
        entityId:   updatedUser?.id ?? existingUser.id,
        details:    { email, role },
      })

      return NextResponse.json({
        success: true,
        user:    updatedUser ?? existingUser,
        action:  'synced',
      })
    }

    // ── 2. No DB row — auto-provision with defaults ───────────────────────────
    const org = await ensureDefaultOrg()

    // Write Clerk metadata
    await setClerkMetadata(userId, DEFAULT_ROLE, org.id, org.name)

    // Insert Supabase row
    const { data: newUser, error: insertError } = await supabaseAdmin
      .from('users')
      .insert({
        clerk_user_id:   userId,
        email,
        first_name:      clerkUser.firstName || null,
        last_name:       clerkUser.lastName  || null,
        role:            DEFAULT_ROLE,
        organization_id: org.id,
      })
      .select()
      .single()

    if (insertError) {
      console.error('Insert error:', insertError)
      return NextResponse.json(
        { error: `Failed to create user: ${insertError.message}` },
        { status: 500 }
      )
    }

    await createAuditLog({
      userId,
      organizationId: org.id,
      actionType: 'user_created',
      entityType: 'user',
      entityId:   newUser.id,
      details:    { email, role: DEFAULT_ROLE, auto_provisioned: true },
    })

    console.log(`[sync-user] Auto-provisioned ${email} → ${DEFAULT_ROLE} @ ${org.name}`)

    return NextResponse.json({
      success: true,
      user:    newUser,
      action:  'auto_provisioned',
    })

  } catch (error: any) {
    console.error('[sync-user] POST error:', error)
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    )
  }
}

// ─── GET: check sync status ───────────────────────────────────────────────────
export async function GET(request: NextRequest) {
  try {
    const { userId } = await auth()
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { data: user } = await supabaseAdmin
      .from('users')
      .select('*, organizations(name)')
      .eq('clerk_user_id', userId)
      .single()

    if (!user) {
      return NextResponse.json({ synced: false })
    }

    return NextResponse.json({
      synced: true,
      user: {
        id:               user.id,
        email:            user.email,
        firstName:        user.first_name,
        lastName:         user.last_name,
        role:             user.role,
        organizationId:   user.organization_id,
        organizationName: (user.organizations as any)?.name,
      },
    })
  } catch (error: any) {
    console.error('[sync-user] GET error:', error)
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    )
  }
}

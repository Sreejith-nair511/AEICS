import { auth } from '@clerk/nextjs/server'
import { supabaseAdmin } from '@/lib/supabase/server'
import { UserRole } from './roles'

export interface AuthUser {
  userId: string
  clerkUserId: string
  email: string
  firstName: string | null
  lastName: string | null
  role: UserRole
  organizationId: string
  organizationName?: string
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  const { userId } = await auth()
  
  if (!userId) {
    return null
  }

  // Fetch user from Supabase
  const { data: user, error } = await supabaseAdmin
    .from('users')
    .select('*, organizations(name)')
    .eq('clerk_user_id', userId)
    .single()

  if (error || !user) {
    return null
  }

  return {
    userId: user.id,
    clerkUserId: user.clerk_user_id,
    email: user.email,
    firstName: user.first_name,
    lastName: user.last_name,
    role: user.role as UserRole,
    organizationId: user.organization_id,
    organizationName: (user.organizations as any)?.name
  }
}

export async function requireAuth(): Promise<AuthUser> {
  const user = await getCurrentUser()
  
  if (!user) {
    throw new Error('Unauthorized')
  }

  return user
}

/**
 * @deprecated Use requireAuth() with requirePermission() instead
 * Require user to have one of the specified roles
 */
export async function requireRole(allowedRoles: UserRole[]): Promise<AuthUser> {
  const user = await requireAuth()
  
  if (!allowedRoles.includes(user.role)) {
    throw new Error('Forbidden: Insufficient permissions')
  }

  return user
}

export async function checkUserSynced(): Promise<boolean> {
  const { userId } = await auth()
  
  if (!userId) {
    return false
  }

  const { data: user } = await supabaseAdmin
    .from('users')
    .select('id')
    .eq('clerk_user_id', userId)
    .single()

  return !!user
}

import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { supabaseAdmin } from '@/lib/supabase/server'

export async function GET(request: NextRequest) {
  try {
    // Check Clerk auth
    const { userId } = await auth()
    
    if (!userId) {
      return NextResponse.json({
        status: 'error',
        message: 'Not authenticated with Clerk',
        clerkAuth: false,
        userSynced: false,
        organizationId: null,
        borrowerCount: 0
      })
    }
    
    // Check if user exists in Supabase
    const { data: user, error: userError } = await supabaseAdmin
      .from('users')
      .select('id, email, role, organization_id')
      .eq('clerk_user_id', userId)
      .single() as { data: any; error: any }
    
    if (userError || !user) {
      return NextResponse.json({
        status: 'error',
        message: 'User not synced to Supabase',
        clerkAuth: true,
        clerkUserId: userId,
        userSynced: false,
        syncError: userError?.message,
        organizationId: null,
        borrowerCount: 0
      })
    }
    
    // Check borrowers count
    const { count: borrowerCount, error: borrowerError } = await supabaseAdmin
      .from('borrowers')
      .select('*', { count: 'exact', head: true })
      .eq('organization_id', user.organization_id)
    
    // Check organization
    const { data: org, error: orgError } = await supabaseAdmin
      .from('organizations')
      .select('id, name')
      .eq('id', user.organization_id)
      .single() as { data: any; error: any }
    
    return NextResponse.json({
      status: 'success',
      message: 'All checks passed',
      clerkAuth: true,
      clerkUserId: userId,
      userSynced: true,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        organizationId: user.organization_id
      },
      organization: org ? {
        id: org.id,
        name: org.name
      } : null,
      borrowerCount: borrowerCount || 0,
      errors: {
        borrowerError: borrowerError?.message,
        orgError: orgError?.message
      }
    })
  } catch (error: any) {
    return NextResponse.json({
      status: 'error',
      message: error.message,
      stack: error.stack
    }, { status: 500 })
  }
}

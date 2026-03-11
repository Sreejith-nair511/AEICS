import { NextRequest, NextResponse } from 'next/server'
import { Webhook } from 'svix'
import { clerkClient } from '@clerk/nextjs/server'
import { supabaseAdmin } from '@/lib/supabase/server'

const DEFAULT_ORG_ID = '550e8400-e29b-41d4-a716-446655440001'
const DEFAULT_ORG_NAME = 'Test Bank'
const DEFAULT_ROLE = 'viewer'

export async function POST(request: NextRequest) {
  try {
    const webhookSecret = process.env.CLERK_WEBHOOK_SECRET

    if (!webhookSecret) {
      console.error('CLERK_WEBHOOK_SECRET is not set')
      return NextResponse.json({ error: 'Webhook secret not configured' }, { status: 500 })
    }

    // Get the headers
    const svix_id = request.headers.get('svix-id')
    const svix_timestamp = request.headers.get('svix-timestamp')
    const svix_signature = request.headers.get('svix-signature')

    if (!svix_id || !svix_timestamp || !svix_signature) {
      return NextResponse.json({ error: 'Missing svix headers' }, { status: 400 })
    }

    // Get raw body
    const body = await request.text()

    // Verify webhook signature
    const wh = new Webhook(webhookSecret)
    let event: any

    try {
      event = wh.verify(body, {
        'svix-id': svix_id,
        'svix-timestamp': svix_timestamp,
        'svix-signature': svix_signature,
      })
    } catch (err) {
      console.error('Webhook signature verification failed:', err)
      return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
    }

    // Only handle user.created event
    if (event.type !== 'user.created') {
      return NextResponse.json({ message: 'Event ignored' }, { status: 200 })
    }

    const { id: clerkUserId, email_addresses, first_name, last_name } = event.data
    const email = email_addresses?.[0]?.email_address || ''

    // Ensure default org exists in Supabase
    const { data: existingOrg } = await supabaseAdmin
      .from('organizations')
      .select('id, name')
      .eq('id', DEFAULT_ORG_ID)
      .single()

    if (!existingOrg) {
      // Create default org if it doesn't exist
      const { error: orgError } = await supabaseAdmin
        .from('organizations')
        .insert({
          id: DEFAULT_ORG_ID,
          name: DEFAULT_ORG_NAME,
        })

      if (orgError) {
        console.error('Failed to create default org:', orgError)
        return NextResponse.json({ error: 'Failed to create organization' }, { status: 500 })
      }
    }

    // Set publicMetadata on Clerk user automatically
    const client = await clerkClient()
    await client.users.updateUserMetadata(clerkUserId, {
      publicMetadata: {
        role: DEFAULT_ROLE,
        organizationId: DEFAULT_ORG_ID,
        organizationName: existingOrg?.name || DEFAULT_ORG_NAME,
      },
    })

    // Create user in Supabase
    const { data: newUser, error: insertError } = await supabaseAdmin
      .from('users')
      .insert({
        clerk_user_id: clerkUserId,
        email,
        first_name: first_name || null,
        last_name: last_name || null,
        role: DEFAULT_ROLE,
        organization_id: DEFAULT_ORG_ID,
      })
      .select()
      .single()

    if (insertError) {
      console.error('Failed to create user in Supabase:', insertError)
      return NextResponse.json({ error: 'Failed to create user' }, { status: 500 })
    }

    console.log(`New user auto-provisioned: ${email} → role: ${DEFAULT_ROLE}, org: ${DEFAULT_ORG_ID}`)

    return NextResponse.json({
      success: true,
      userId: newUser.id,
      role: DEFAULT_ROLE,
      organizationId: DEFAULT_ORG_ID,
    })
  } catch (error: any) {
    console.error('Webhook error:', error)
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 })
  }
}

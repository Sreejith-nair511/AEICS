# Clerk User Setup Script

## Setting User Metadata via Clerk Dashboard

### Step 1: Access Clerk Dashboard
1. Go to https://dashboard.clerk.com
2. Select your application
3. Navigate to "Users" section

### Step 2: Edit User Metadata
1. Click on the user you want to configure
2. Scroll to "Public metadata" section
3. Click "Edit"

### Step 3: Add Required Metadata

Paste this JSON (modify values as needed):

```json
{
  "role": "admin",
  "organizationId": "org_001",
  "organizationName": "HDFC Bank"
}
```

#### Role Options:
- `admin` - Full access including settings
- `underwriter` - Can underwrite and approve loans
- `analyst` - Can run analysis and stress tests
- `viewer` - Read-only access

### Step 4: Save
Click "Save" to apply changes.

## Setting Metadata via Clerk API

If you need to set metadata programmatically:

```typescript
import { clerkClient } from '@clerk/nextjs/server'

async function setupUser(userId: string) {
  const client = await clerkClient()
  
  await client.users.updateUserMetadata(userId, {
    publicMetadata: {
      role: 'underwriter',
      organizationId: 'org_001',
      organizationName: 'HDFC Bank'
    }
  })
}
```

## Bulk User Setup

For setting up multiple users:

```typescript
const users = [
  { userId: 'user_xxx1', role: 'admin', org: 'org_001', orgName: 'HDFC Bank' },
  { userId: 'user_xxx2', role: 'underwriter', org: 'org_001', orgName: 'HDFC Bank' },
  { userId: 'user_xxx3', role: 'analyst', org: 'org_002', orgName: 'ICICI Bank' },
]

async function bulkSetup() {
  const client = await clerkClient()
  
  for (const user of users) {
    await client.users.updateUserMetadata(user.userId, {
      publicMetadata: {
        role: user.role,
        organizationId: user.org,
        organizationName: user.orgName
      }
    })
    console.log(`✅ Set up ${user.userId}`)
  }
}
```

## Verification

After setting metadata, the user should:
1. Sign out and sign back in
2. Be automatically synced to Supabase
3. See their role in the top-right dropdown
4. Have appropriate permissions

## Troubleshooting

### User sees "Setup Required" page
- Metadata is missing or incomplete
- Check that both `role` and `organizationId` are set
- Verify organization exists in Supabase

### User cannot access certain features
- Check their role has the required permission
- See PRODUCTION_SECURITY_GUIDE.md for permission matrix

### User sees wrong organization data
- Verify `organizationId` matches Supabase organization
- Check RLS policies are enabled
- Ensure API routes filter by organization_id

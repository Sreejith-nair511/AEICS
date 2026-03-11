# Quick Test Setup Guide

## Problem: Redirect Loop

If you're seeing a redirect loop, it means your Clerk user doesn't have the required metadata set.

## Solution: Set Up Test User

### Step 1: Create Organization in Supabase

Run this in Supabase SQL Editor:

```sql
-- Create a test organization
INSERT INTO organizations (id, name) 
VALUES ('550e8400-e29b-41d4-a716-446655440001', 'Test Bank')
ON CONFLICT (id) DO NOTHING;

-- Verify it was created
SELECT * FROM organizations;
```

### Step 2: Set Clerk User Metadata

1. Go to [Clerk Dashboard](https://dashboard.clerk.com)
2. Navigate to **Users**
3. Click on your test user
4. Scroll to **Public metadata** section
5. Click **Edit**
6. Paste this JSON:

```json
{
  "role": "admin",
  "organizationId": "550e8400-e29b-41d4-a716-446655440001",
  "organizationName": "Test Bank"
}
```

7. Click **Save**

### Step 3: Sign Out and Sign Back In

1. Sign out of the application
2. Clear browser cookies (optional but recommended)
3. Sign back in
4. You should now be redirected to the dashboard

## Verify Setup

After signing in, check:

1. ✅ You're on the dashboard (not stuck in redirect loop)
2. ✅ Top-right shows your name and role
3. ✅ Organization name appears in dropdown
4. ✅ You can navigate to different pages

## Test Multi-Tenant Isolation

### Create Second Organization

```sql
INSERT INTO organizations (id, name) 
VALUES ('550e8400-e29b-41d4-a716-446655440002', 'Another Bank')
ON CONFLICT (id) DO NOTHING;
```

### Create Test Borrower for First Org

```sql
INSERT INTO borrowers (organization_id, company_name, industry, jurisdiction)
VALUES (
  '550e8400-e29b-41d4-a716-446655440001',
  'Test Company Ltd',
  'Technology',
  'India'
);
```

### Create Test Borrower for Second Org

```sql
INSERT INTO borrowers (organization_id, company_name, industry, jurisdiction)
VALUES (
  '550e8400-e29b-41d4-a716-446655440002',
  'Other Company Ltd',
  'Manufacturing',
  'India'
);
```

### Verify Isolation

1. Log in as user from Org 1
2. Go to Borrowers page
3. You should ONLY see "Test Company Ltd"
4. You should NOT see "Other Company Ltd"

## Test Different Roles

### Admin Role
```json
{
  "role": "admin",
  "organizationId": "550e8400-e29b-41d4-a716-446655440001",
  "organizationName": "Test Bank"
}
```
- Can access /settings
- Can see all features

### Underwriter Role
```json
{
  "role": "underwriter",
  "organizationId": "550e8400-e29b-41d4-a716-446655440001",
  "organizationName": "Test Bank"
}
```
- Cannot access /settings
- Can approve loans
- Can generate CAM

### Analyst Role
```json
{
  "role": "analyst",
  "organizationId": "550e8400-e29b-41d4-a716-446655440001",
  "organizationName": "Test Bank"
}
```
- Cannot access /settings
- Cannot approve loans
- Can run stress tests

### Viewer Role
```json
{
  "role": "viewer",
  "organizationId": "550e8400-e29b-41d4-a716-446655440001",
  "organizationName": "Test Bank"
}
```
- Cannot access /settings
- Cannot approve loans
- Cannot run stress tests
- Read-only access

## Troubleshooting

### Still Getting Redirect Loop?

1. **Clear browser cache and cookies**
   - Chrome: Ctrl+Shift+Delete
   - Firefox: Ctrl+Shift+Delete
   - Safari: Cmd+Option+E

2. **Verify Clerk metadata was saved**
   - Go back to Clerk Dashboard
   - Check user's public metadata
   - Ensure it matches exactly

3. **Check organization exists in Supabase**
   ```sql
   SELECT * FROM organizations 
   WHERE id = '550e8400-e29b-41d4-a716-446655440001';
   ```

4. **Sign out completely**
   - Click Sign Out in app
   - Close all browser tabs
   - Open new incognito/private window
   - Sign in again

### User Sync Not Working?

Check browser console for errors:
1. Open DevTools (F12)
2. Go to Console tab
3. Look for errors related to `/api/sync-user`

### Can't See Borrowers?

1. Verify borrowers have `organization_id` set
2. Check user's `organizationId` matches
3. Verify RLS policies are enabled:
   ```sql
   SELECT tablename, rowsecurity 
   FROM pg_tables 
   WHERE schemaname = 'public' 
   AND tablename = 'borrowers';
   ```

## Quick Test Commands

### Check User Sync Status
```bash
curl http://localhost:3000/api/sync-user \
  -H "Cookie: your-session-cookie"
```

### Check Borrowers API
```bash
curl http://localhost:3000/api/borrowers \
  -H "Cookie: your-session-cookie"
```

## Environment Variables Checklist

Ensure these are set in `.env.local`:

```bash
# Clerk
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...

# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...

# Groq
GROQ_API_KEY=gsk_...
```

## Success Indicators

When everything is working:

✅ No redirect loops
✅ Dashboard loads successfully
✅ User name and role displayed in top-right
✅ Can navigate between pages
✅ Borrowers list loads (if any exist)
✅ Settings page accessible (admin only)
✅ No console errors

## Next Steps

Once basic setup works:

1. Add financial metrics to borrowers
2. Run underwriting assessment
3. Generate CAM reports
4. Test stress scenarios
5. Review audit logs

## Support

If issues persist:

1. Check all environment variables are set
2. Verify Supabase connection
3. Check Clerk configuration
4. Review browser console for errors
5. Check server logs for API errors

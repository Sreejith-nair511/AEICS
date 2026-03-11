# Migration Guide: Upgrading to Production Security

## Overview

This guide helps you migrate from the demo/development setup to the production-grade multi-tenant system.

## Step-by-Step Migration

### Step 1: Update Database Schema

The audit_logs table structure has changed. Run this migration:

```sql
-- Backup existing audit logs (optional)
CREATE TABLE audit_logs_backup AS SELECT * FROM audit_logs;

-- Drop old audit logs table
DROP TABLE IF EXISTS audit_logs CASCADE;

-- Recreate with new structure
CREATE TABLE audit_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id TEXT NOT NULL,
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  action_type TEXT NOT NULL,
  entity_type TEXT,
  entity_id UUID,
  details JSONB,
  timestamp TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes
CREATE INDEX idx_audit_logs_user ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_org ON audit_logs(organization_id);
CREATE INDEX idx_audit_logs_entity ON audit_logs(entity_type, entity_id);
CREATE INDEX idx_audit_logs_timestamp ON audit_logs(timestamp DESC);

-- Enable RLS
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
CREATE POLICY "Users can view audit logs for their org"
  ON audit_logs FOR SELECT
  USING (
    organization_id IN (
      SELECT organization_id FROM users
      WHERE clerk_user_id = current_setting('request.jwt.claims', true)::json->>'sub'
    )
  );

CREATE POLICY "All authenticated users can insert audit logs"
  ON audit_logs FOR INSERT
  WITH CHECK (
    user_id = current_setting('request.jwt.claims', true)::json->>'sub' AND
    organization_id IN (
      SELECT organization_id FROM users
      WHERE clerk_user_id = current_setting('request.jwt.claims', true)::json->>'sub'
    )
  );
```

### Step 2: Create Organizations

```sql
-- Create your organizations
INSERT INTO organizations (id, name) VALUES
  (gen_random_uuid(), 'Your Organization Name');

-- Get the organization ID
SELECT id, name FROM organizations;
```

### Step 3: Configure Clerk Users

For each user in Clerk Dashboard:

1. Go to Users → Select user → Public metadata
2. Add this JSON (replace with actual values):

```json
{
  "role": "admin",
  "organizationId": "YOUR_ORG_UUID_HERE",
  "organizationName": "Your Organization Name"
}
```

### Step 4: Update Existing Borrowers

If you have existing borrowers without organization_id:

```sql
-- Assign all existing borrowers to an organization
UPDATE borrowers 
SET organization_id = 'YOUR_ORG_UUID_HERE'
WHERE organization_id IS NULL;
```

### Step 5: Verify RLS Policies

Ensure RLS is enabled on all tables:

```sql
-- Check RLS status
SELECT schemaname, tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public' 
AND tablename IN (
  'organizations', 'users', 'borrowers', 
  'financial_metrics', 'risk_outputs', 
  'stress_scenarios', 'audit_logs', 'cam_reports'
);

-- Should show rowsecurity = true for all
```

### Step 6: Test User Sync

1. Sign out of the application
2. Sign back in
3. Check browser console for sync messages
4. Verify user appears in Supabase `users` table:

```sql
SELECT * FROM users WHERE clerk_user_id = 'YOUR_CLERK_USER_ID';
```

### Step 7: Test Multi-Tenant Isolation

Create a test scenario:

```sql
-- Create second organization
INSERT INTO organizations (id, name) VALUES
  (gen_random_uuid(), 'Test Org 2');

-- Create borrower in second org
INSERT INTO borrowers (organization_id, company_name, industry)
VALUES ('TEST_ORG_2_UUID', 'Test Company', 'Technology');
```

Then:
1. Log in as user from Org 1
2. Try to access the borrower from Org 2 (should fail)
3. Verify you only see Org 1 borrowers in the list

### Step 8: Verify Audit Logging

Run an action (e.g., underwriting) and check:

```sql
SELECT 
  al.*,
  u.email,
  u.first_name,
  u.last_name
FROM audit_logs al
JOIN users u ON al.user_id = u.clerk_user_id
ORDER BY al.timestamp DESC
LIMIT 10;
```

### Step 9: Test Permission Guards

1. Create a viewer user (role: "viewer")
2. Log in as viewer
3. Verify:
   - Can see borrowers
   - Cannot see "Run Underwriting" button
   - Cannot access /settings
   - Cannot approve loans

### Step 10: Update Environment Variables

Ensure these are set:

```bash
# Clerk
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_...
CLERK_SECRET_KEY=sk_...

# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...  # Server-side only!

# Groq
GROQ_API_KEY=gsk_...
```

## Breaking Changes

### API Routes

All API routes now require:
- Authentication via Clerk
- Organization filtering
- Permission checks

If you have custom API routes, update them:

```typescript
// Before
const { data } = await supabase.from('borrowers').select('*')

// After
import { requireAuth } from '@/lib/auth/utils'
import { requirePermission } from '@/lib/auth/permissions'

const user = await requireAuth()
requirePermission(user.role, 'canViewAll')

const { data } = await supabaseAdmin
  .from('borrowers')
  .select('*')
  .eq('organization_id', user.organizationId)
```

### Audit Logs

Old audit log structure:
```typescript
{
  user_id: string
  role: string
  borrower_id: string
  action_type: string
  details: object
}
```

New structure:
```typescript
{
  user_id: string
  organization_id: string
  action_type: string
  entity_type: string
  entity_id: string
  details: object
}
```

Use the new audit logger:

```typescript
import { createAuditLog } from '@/lib/audit/logger'

await createAuditLog({
  userId: user.clerkUserId,
  organizationId: user.organizationId,
  actionType: 'underwriting_run',
  entityType: 'risk_output',
  entityId: riskOutput.id,
  details: { /* ... */ }
})
```

## Rollback Plan

If you need to rollback:

1. Restore old audit_logs table:
```sql
DROP TABLE audit_logs;
ALTER TABLE audit_logs_backup RENAME TO audit_logs;
```

2. Revert code changes via git:
```bash
git revert HEAD
```

3. Remove organization_id filters from API routes

## Common Issues

### Issue: User sees "Setup Required" page

**Solution**: Set Clerk publicMetadata with role and organizationId

### Issue: User cannot see any borrowers

**Solution**: 
1. Verify borrowers have organization_id set
2. Check user's organizationId matches
3. Verify RLS policies are enabled

### Issue: Audit logs not appearing

**Solution**:
1. Check audit_logs table exists
2. Verify organization_id is being passed
3. Check console for errors

### Issue: Permission denied errors

**Solution**:
1. Verify user role in Clerk metadata
2. Check permission matrix in PRODUCTION_SECURITY_GUIDE.md
3. Ensure requirePermission() is using correct permission name

## Verification Checklist

After migration, verify:

- [ ] All users have Clerk metadata set
- [ ] Users can sign in successfully
- [ ] Users are synced to Supabase
- [ ] Borrowers are visible (only from user's org)
- [ ] Cross-tenant access is blocked
- [ ] Audit logs are being created
- [ ] Permission guards work in UI
- [ ] API routes enforce permissions
- [ ] Metric validation is active
- [ ] Settings page is admin-only

## Support

If you encounter issues:

1. Check browser console for errors
2. Check server logs for API errors
3. Verify Supabase RLS policies
4. Review Clerk user metadata
5. Test with a fresh user account

## Next Steps

After successful migration:

1. Review PRODUCTION_SECURITY_GUIDE.md
2. Set up monitoring for security events
3. Configure backup strategy
4. Document your organization structure
5. Train users on new permission system
6. Set up audit log retention policy

## Timeline

Estimated migration time:
- Small deployment (<10 users): 1-2 hours
- Medium deployment (10-50 users): 2-4 hours
- Large deployment (>50 users): 4-8 hours

Plan for:
- Database migration: 30 minutes
- User setup: 5 minutes per user
- Testing: 1-2 hours
- Documentation: 30 minutes

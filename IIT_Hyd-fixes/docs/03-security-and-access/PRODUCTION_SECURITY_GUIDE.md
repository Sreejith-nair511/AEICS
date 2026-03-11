# Production Security & Multi-Tenant Setup Guide

## Overview

Aegis Credit Intelligence implements enterprise-grade security with:
- ✅ Clerk authentication with role-based access control (RBAC)
- ✅ Multi-tenant data isolation via Supabase RLS
- ✅ Comprehensive audit logging
- ✅ Metric validation and integrity checks
- ✅ Server-side enforcement of permissions

## Architecture

### Authentication Flow

```
User Login (Clerk)
    ↓
Middleware validates session
    ↓
Check publicMetadata (role, organizationId)
    ↓
Sync user to Supabase
    ↓
Grant access to dashboard
```

### Data Isolation

Every query enforces `organization_id` filtering:
- Middleware checks user metadata
- API routes verify organization ownership
- Supabase RLS policies provide defense-in-depth
- No cross-tenant data leakage possible

## Setup Instructions

### 1. Create Organizations

First, create organizations in Supabase:

```sql
INSERT INTO organizations (id, name) VALUES
  ('org_001', 'HDFC Bank'),
  ('org_002', 'ICICI Bank'),
  ('org_003', 'Axis Bank');
```

### 2. Configure Clerk Users

For each user in Clerk Dashboard, set `publicMetadata`:

```json
{
  "role": "admin",
  "organizationId": "org_001",
  "organizationName": "HDFC Bank"
}
```

#### Role Types

- `admin`: Full access, can modify model parameters
- `underwriter`: Can underwrite, approve loans, generate CAM
- `analyst`: Can run stress tests, view data
- `viewer`: Read-only access

### 3. Environment Variables

Required environment variables:

```bash
# Clerk
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up

# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...

# Groq (for CAM generation)
GROQ_API_KEY=gsk_...
```

### 4. Database Setup

Run the schema:

```bash
psql -h db.xxx.supabase.co -U postgres -d postgres -f supabase/schema.sql
```

Or use Supabase Dashboard SQL Editor.

## Security Features

### 1. Middleware Protection

All routes except `/sign-in`, `/sign-up` require authentication.

Routes like `/settings` require specific roles (admin only).

### 2. API Route Security

Every API route:
1. Calls `requireAuth()` to get authenticated user
2. Calls `requirePermission(role, permission)` to check RBAC
3. Filters queries by `organization_id`
4. Logs actions to `audit_logs` table

Example:

```typescript
const user = await requireAuth()
requirePermission(user.role, 'canRunUnderwriting')

const { data } = await supabaseAdmin
  .from('borrowers')
  .select('*')
  .eq('organization_id', user.organizationId) // ← Multi-tenant filter
```

### 3. Row Level Security (RLS)

Supabase RLS policies enforce:
- Users can only see data from their organization
- Admins/underwriters can insert/update
- Analysts can run assessments
- Viewers are read-only

### 4. Audit Logging

All critical actions are logged:
- User creation/updates
- Borrower operations
- Underwriting runs
- Loan approvals/rejections
- Stress tests
- CAM generation
- Settings changes

View audit logs:

```typescript
GET /api/audit-logs/[borrowerId]
```

### 5. Metric Validation

All risk metrics are validated before saving:
- PD must be 0-100%
- LGD must be 0-100%
- Capital utilization cannot exceed 100%
- Expected Loss = PD × LGD × EAD (formula enforced)
- DSCR warnings if < 1.25

Invalid metrics are rejected with detailed error messages.

## Permission Matrix

| Action | Admin | Underwriter | Analyst | Viewer |
|--------|-------|-------------|---------|--------|
| View borrowers | ✅ | ✅ | ✅ | ✅ |
| Edit borrowers | ✅ | ✅ | ❌ | ❌ |
| Run underwriting | ✅ | ✅ | ✅ | ❌ |
| Approve loans | ✅ | ✅ | ❌ | ❌ |
| Run stress tests | ✅ | ✅ | ✅ | ❌ |
| Generate CAM | ✅ | ✅ | ❌ | ❌ |
| Change model params | ✅ | ❌ | ❌ | ❌ |
| Manage users | ✅ | ❌ | ❌ | ❌ |

## UI Permission Guards

Use `PermissionGuard` to conditionally render UI:

```tsx
import { PermissionGuard } from '@/components/auth/permission-guard'

<PermissionGuard permission="canApproveLoans">
  <Button>Approve Loan</Button>
</PermissionGuard>
```

Or use the hook:

```tsx
import { usePermissions } from '@/hooks/use-permissions'

const { canApproveLoans } = usePermissions()

{canApproveLoans && <Button>Approve</Button>}
```

## Production Checklist

- [ ] All users have `role` and `organizationId` in Clerk metadata
- [ ] Organizations created in Supabase
- [ ] RLS policies enabled on all tables
- [ ] Service role key stored securely (never exposed to client)
- [ ] All API routes use `requireAuth()` and `requirePermission()`
- [ ] All queries filter by `organization_id`
- [ ] Audit logging enabled
- [ ] Metric validation active
- [ ] Error handling in place
- [ ] HTTPS enforced in production
- [ ] Environment variables secured

## Testing Multi-Tenancy

1. Create two organizations
2. Create users in each organization
3. Add borrowers to each organization
4. Log in as user from org A
5. Verify you cannot see org B's borrowers
6. Attempt to access org B borrower by ID (should fail)
7. Check audit logs show only your organization's actions

## Monitoring

Monitor these metrics:
- Failed authentication attempts
- Permission denied errors (403s)
- Metric validation failures
- Audit log volume
- Cross-tenant access attempts (should be zero)

## Support

For issues:
1. Check Clerk Dashboard for user metadata
2. Verify organization exists in Supabase
3. Check browser console for errors
4. Review server logs for permission errors
5. Verify RLS policies are enabled

## Compliance

This system is designed for:
- SOC 2 compliance (audit logging)
- GDPR compliance (data isolation)
- Financial regulations (metric validation)
- Multi-tenant SaaS requirements

All actions are logged with:
- User ID
- Organization ID
- Timestamp
- Action type
- Entity affected
- Details (JSON)

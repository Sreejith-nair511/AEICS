# Developer Quick Reference

## Common Patterns

### 1. Protecting an API Route

```typescript
import { requireAuth } from '@/lib/auth/utils'
import { requirePermission } from '@/lib/auth/permissions'
import { supabaseAdmin } from '@/lib/supabase/server'
import { createAuditLog } from '@/lib/audit/logger'

export async function POST(request: NextRequest) {
  try {
    // 1. Authenticate
    const user = await requireAuth()
    
    // 2. Check permission
    requirePermission(user.role, 'canEditBorrowers')
    
    // 3. Get data with org filter
    const { data } = await supabaseAdmin
      .from('borrowers')
      .select('*')
      .eq('organization_id', user.organizationId)
    
    // 4. Log action
    await createAuditLog({
      userId: user.clerkUserId,
      organizationId: user.organizationId,
      actionType: 'borrower_created',
      entityType: 'borrower',
      entityId: data.id,
      details: { /* ... */ }
    })
    
    return NextResponse.json(data)
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message },
      { status: error.message === 'Unauthorized' ? 401 : 403 }
    )
  }
}
```

### 2. Permission Guard in UI

```tsx
import { PermissionGuard } from '@/components/auth/permission-guard'

function MyComponent() {
  return (
    <PermissionGuard permission="canApproveLoans">
      <Button>Approve Loan</Button>
    </PermissionGuard>
  )
}
```

### 3. Using Permission Hook

```tsx
import { usePermissions } from '@/hooks/use-permissions'

function MyComponent() {
  const { canApproveLoans, canEditBorrowers } = usePermissions()
  
  return (
    <>
      {canEditBorrowers && <EditButton />}
      {canApproveLoans && <ApproveButton />}
    </>
  )
}
```

### 4. Validating Metrics

```typescript
import { validateRiskMetrics, logValidationErrors } from '@/lib/validation/metrics'

const validationResult = validateRiskMetrics({
  pd: 5.2,
  lgd: 45,
  ead: 1000000,
  expectedLoss: 23400
})

if (!validationResult.valid) {
  logValidationErrors('Context', validationResult)
  return NextResponse.json({
    error: 'Validation failed',
    details: validationResult.errors
  }, { status: 400 })
}
```

### 5. Creating Audit Log

```typescript
import { createAuditLog } from '@/lib/audit/logger'

await createAuditLog({
  userId: user.clerkUserId,
  organizationId: user.organizationId,
  actionType: 'underwriting_run',
  entityType: 'risk_output',
  entityId: riskOutput.id,
  details: {
    borrower_id: borrowerId,
    borrower_name: borrower.company_name,
    pd: assessment.pd,
    risk_rating: assessment.risk_rating
  }
})
```

### 6. Fetching Audit Logs

```typescript
import { getEntityAuditLogs } from '@/lib/audit/logger'

const logs = await getEntityAuditLogs(
  'borrower',
  borrowerId,
  user.organizationId
)
```

## Available Permissions

```typescript
type Permission =
  | 'canViewAll'
  | 'canEditBorrowers'
  | 'canRunUnderwriting'
  | 'canApproveLoans'
  | 'canRunStressTests'
  | 'canGenerateCAM'
  | 'canChangeModelParams'
  | 'canManageUsers'
```

## Available Roles

```typescript
type UserRole = 'admin' | 'underwriter' | 'analyst' | 'viewer'
```

## Audit Action Types

```typescript
type AuditAction =
  | 'user_created'
  | 'user_updated'
  | 'borrower_created'
  | 'borrower_updated'
  | 'borrower_deleted'
  | 'underwriting_run'
  | 'loan_approved'
  | 'loan_rejected'
  | 'stress_test_run'
  | 'cam_generated'
  | 'model_params_changed'
  | 'settings_updated'
```

## Entity Types

```typescript
type EntityType = 
  | 'user'
  | 'borrower'
  | 'risk_output'
  | 'stress_scenario'
  | 'cam_report'
  | 'settings'
```

## Common Queries

### Get user's organization

```typescript
const user = await requireAuth()
console.log(user.organizationId)
console.log(user.organizationName)
```

### Check if user has permission

```typescript
import { checkPermission } from '@/lib/auth/permissions'

if (checkPermission(user.role, 'canApproveLoans')) {
  // User can approve loans
}
```

### Get all borrowers for organization

```typescript
const { data: borrowers } = await supabaseAdmin
  .from('borrowers')
  .select('*')
  .eq('organization_id', user.organizationId)
```

### Verify borrower belongs to organization

```typescript
const { data: borrower } = await supabaseAdmin
  .from('borrowers')
  .select('*')
  .eq('id', borrowerId)
  .eq('organization_id', user.organizationId)
  .single()

if (!borrower) {
  return NextResponse.json({ error: 'Not found' }, { status: 404 })
}
```

## Error Handling

```typescript
try {
  const user = await requireAuth()
  requirePermission(user.role, 'canEditBorrowers')
  // ... your code
} catch (error: any) {
  console.error('Error:', error)
  
  const status = 
    error.message === 'Unauthorized' ? 401 :
    error.message.startsWith('Forbidden') ? 403 :
    500
  
  return NextResponse.json(
    { error: error.message || 'Internal server error' },
    { status }
  )
}
```

## Testing

### Test multi-tenant isolation

```typescript
// Should return 404 for borrower from different org
const response = await fetch(`/api/borrowers/${otherOrgBorrowerId}`)
expect(response.status).toBe(404)
```

### Test permission enforcement

```typescript
// Viewer should not be able to approve loans
const response = await fetch('/api/loans/approve', {
  method: 'POST',
  headers: { /* viewer auth */ }
})
expect(response.status).toBe(403)
```

### Test audit logging

```typescript
// After action, check audit log was created
const logs = await getEntityAuditLogs('borrower', borrowerId, orgId)
expect(logs[0].action_type).toBe('underwriting_run')
```

## Environment Variables

```bash
# Required for auth
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...

# Required for database
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...  # Server-side only!

# Required for CAM generation
GROQ_API_KEY=gsk_...
```

## Debugging

### Check user metadata

```typescript
import { currentUser } from '@clerk/nextjs/server'

const user = await currentUser()
console.log('Metadata:', user?.publicMetadata)
```

### Check if user is synced

```typescript
const { data: user } = await supabaseAdmin
  .from('users')
  .select('*')
  .eq('clerk_user_id', clerkUserId)
  .single()

console.log('Synced user:', user)
```

### Check RLS policies

```sql
-- In Supabase SQL Editor
SELECT * FROM borrowers; -- Should only show your org's borrowers
```

### View audit logs

```sql
SELECT 
  al.*,
  u.email,
  u.first_name || ' ' || u.last_name as user_name
FROM audit_logs al
JOIN users u ON al.user_id = u.clerk_user_id
WHERE al.organization_id = 'YOUR_ORG_ID'
ORDER BY al.timestamp DESC
LIMIT 20;
```

## Best Practices

1. **Always filter by organization_id** in queries
2. **Always call requireAuth()** at the start of API routes
3. **Always check permissions** before sensitive operations
4. **Always log critical actions** to audit_logs
5. **Always validate metrics** before saving
6. **Never expose service role key** to client
7. **Never trust client-side data** - validate server-side
8. **Always handle errors** gracefully

## Quick Links

- [Production Security Guide](./PRODUCTION_SECURITY_GUIDE.md)
- [Migration Guide](./MIGRATION_GUIDE.md)
- [Security Implementation Summary](./SECURITY_IMPLEMENTATION_SUMMARY.md)
- [Clerk User Setup](./scripts/setup-clerk-user.md)

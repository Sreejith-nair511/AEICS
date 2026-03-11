# Quick Fix for Internal Server Error

## Step 1: Check What's Wrong

Visit this URL in your browser (while logged in):
```
http://localhost:3000/api/debug/status
```

This will tell you exactly what the problem is.

---

## Step 2: Fix Based on the Response

### If you see: `"clerkAuth": false`
**Problem**: Not logged in

**Fix**: Go to http://localhost:3000/sign-in and sign in

---

### If you see: `"userSynced": false`
**Problem**: Your Clerk user isn't in the Supabase database

**Fix**: Go to http://localhost:3000/force-refresh

This will sync your user to Supabase.

---

### If you see: `"organizationId": null`
**Problem**: Your user doesn't have an organization assigned

**Fix**: Run this in Supabase SQL Editor:

```sql
-- 1. Create an organization
INSERT INTO organizations (name) 
VALUES ('My Organization')
RETURNING id;

-- 2. Copy the ID from above, then run this (replace the IDs):
UPDATE users 
SET organization_id = 'PASTE_ORG_ID_HERE'
WHERE clerk_user_id = 'YOUR_CLERK_USER_ID_FROM_DEBUG';
```

Or use the quick script in `create-test-org.sql`

---

### If you see: `"borrowerCount": 0`
**Problem**: No borrowers in your organization (this is actually OK!)

The dashboard will show empty state with all zeros. This is normal for a new setup.

**Optional**: Add test data using the SQL in `DEBUG_INTERNAL_ERROR.md`

---

## Step 3: Reload the Dashboard

After fixing the issue, go back to:
```
http://localhost:3000
```

The dashboard should now load!

---

## Still Having Issues?

1. **Clear cache and restart**:
```powershell
Remove-Item -Recurse -Force .next
```

2. **Check your `.env.local` file** has all these variables:
```
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=...
CLERK_SECRET_KEY=...
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
```

3. **Check browser console** (F12) for error messages

4. **Check server terminal** for error logs

---

## Most Common Issue

The most common issue is that your user isn't synced to Supabase yet.

**Quick fix**:
1. Go to http://localhost:3000/force-refresh
2. Wait for "User synced successfully"
3. Go back to http://localhost:3000

That should fix it!

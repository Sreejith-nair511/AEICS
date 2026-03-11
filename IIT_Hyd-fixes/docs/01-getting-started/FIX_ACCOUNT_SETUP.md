# Fix "Account Setup Required" Error

You're seeing this error because your Clerk user account doesn't have the required metadata (role and organization).

## Quick Fix (5 minutes)

### Step 1: Create Organization in Supabase

1. Go to your Supabase project dashboard
2. Click on **SQL Editor** in the left sidebar
3. Click **New Query**
4. Paste this SQL and click **Run**:

```sql
-- Create a test organization
INSERT INTO organizations (id, name, created_at) 
VALUES (
  '550e8400-e29b-41d4-a716-446655440001', 
  'Test Bank',
  NOW()
)
ON CONFLICT (id) DO NOTHING;

-- Verify it was created
SELECT * FROM organizations;
```

You should see "Test Bank" in the results.

---

### Step 2: Add Metadata to Your Clerk User

1. Go to [Clerk Dashboard](https://dashboard.clerk.com)
2. Click on **Users** in the left sidebar
3. Find and click on YOUR user account (the one you're signed in with)
4. Scroll down to the **Public metadata** section
5. Click the **Edit** button
6. **Delete everything** in the text box
7. Paste this JSON exactly:

```json
{
  "role": "admin",
  "organizationId": "550e8400-e29b-41d4-a716-446655440001",
  "organizationName": "Test Bank"
}
```

8. Click **Save**

---

### Step 3: Sign Out and Back In

1. Go back to your application
2. Click **Sign Out** button
3. **Close the browser tab completely**
4. Open a **new browser tab** (or use incognito/private mode)
5. Go to your application URL (e.g., `http://localhost:3000`)
6. Sign in again with the same account

---

## ✅ Success!

You should now see the dashboard instead of the "Account Setup Required" page.

---

## Still Not Working?

### Option 1: Clear Browser Data

1. **Chrome/Edge**: Press `Ctrl+Shift+Delete` (Windows) or `Cmd+Shift+Delete` (Mac)
2. Select "Cookies and other site data"
3. Click "Clear data"
4. Try signing in again

### Option 2: Use Incognito/Private Mode

1. Open an incognito/private browser window
2. Go to your application
3. Sign in
4. This bypasses any cached data

### Option 3: Verify Clerk Metadata Was Saved

1. Go back to Clerk Dashboard → Users → Your User
2. Check the **Public metadata** section
3. Make sure it shows:
   ```json
   {
     "role": "admin",
     "organizationId": "550e8400-e29b-41d4-a716-446655440001",
     "organizationName": "Test Bank"
   }
   ```

### Option 4: Check Browser Console

1. Press `F12` to open Developer Tools
2. Go to the **Console** tab
3. Look for any red error messages
4. Share those errors if you need help

---

## What This Does

- **role**: Gives you admin permissions (full access)
- **organizationId**: Links you to the "Test Bank" organization
- **organizationName**: Display name for the organization

The application checks for these values when you sign in. Without them, it redirects you to the setup page.

---

## Test Different Roles Later

Once you're in, you can test different roles by changing the metadata:

**Underwriter** (can approve loans, generate CAM):
```json
{
  "role": "underwriter",
  "organizationId": "550e8400-e29b-41d4-a716-446655440001",
  "organizationName": "Test Bank"
}
```

**Analyst** (can run stress tests, view data):
```json
{
  "role": "analyst",
  "organizationId": "550e8400-e29b-41d4-a716-446655440001",
  "organizationName": "Test Bank"
}
```

**Viewer** (read-only access):
```json
{
  "role": "viewer",
  "organizationId": "550e8400-e29b-41d4-a716-446655440001",
  "organizationName": "Test Bank"
}
```

Remember to sign out and back in after changing the role!

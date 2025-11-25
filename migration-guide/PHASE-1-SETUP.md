# Phase 1: New Supabase Project Setup

## Step 1: Create Supabase Account (5 minutes)

### Actions Required:
1. Go to https://supabase.com
2. Sign up with your email
3. Click "New Project"
4. Fill in:
   - **Project Name**: `timeworld-production` (ya koi bhi naam)
   - **Database Password**: Strong password (save it securely!)
   - **Region**: `Asia Pacific (Mumbai)` or `Southeast Asia (Singapore)`
   - **Plan**: Select **Pro Plan** ($25/month)
5. Wait 2-3 minutes for project to initialize

## Step 2: Get Your New Credentials

Once project is ready:

1. Go to **Project Settings** → **API**
2. Copy these values:
   ```
   Project URL: https://xxxxx.supabase.co
   anon/public key: eyJhbG...
   Project Reference ID: xxxxx
   ```
3. Keep these safe - you'll need them in Phase 3

## Step 3: Run Database Migration Scripts

### 3.1 Open SQL Editor
- In your new Supabase project
- Go to **SQL Editor**
- You'll run multiple scripts

### 3.2 Execute Migration Scripts
Run these scripts **in order** (files provided in this folder):

1. `01-schema-core.sql` - Core tables and enums
2. `02-functions.sql` - Database functions
3. `03-triggers.sql` - Database triggers
4. `04-rls-policies.sql` - Security policies
5. `05-storage-buckets.sql` - File storage setup

**How to run:**
- Copy entire SQL file content
- Paste in SQL Editor
- Click "Run"
- Wait for "Success" message
- Move to next file

## Step 4: Configure Authentication

1. Go to **Authentication** → **Providers**
2. Enable these:
   - ✅ Email (already enabled)
   - ✅ Google (if you use it - requires OAuth credentials)

3. Go to **Authentication** → **URL Configuration**
   - Set **Site URL**: `https://your-domain.com` (your production URL)
   - Add **Redirect URLs**: 
     - `https://your-domain.com/**`
     - `http://localhost:5173/**` (for local testing)

4. Go to **Authentication** → **Email Templates**
   - Customize if needed (optional for now)

5. **IMPORTANT - Disable Email Confirmation for Testing:**
   - Go to **Authentication** → **Providers** → **Email**
   - Toggle OFF: "Confirm email"
   - This allows instant signups during testing

## Step 5: Verify Setup

Run this verification query in SQL Editor:
```sql
-- Should show all your tables
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public'
ORDER BY table_name;

-- Should show ~30+ tables
```

---

## ✅ Phase 1 Complete Checklist:

- [ ] Supabase Pro account created
- [ ] Project initialized (Mumbai/Singapore region)
- [ ] Project credentials copied and saved
- [ ] All 5 SQL migration scripts executed successfully
- [ ] Email auth configured
- [ ] Site URL and redirect URLs configured
- [ ] Email confirmation disabled for testing
- [ ] Verification query shows all tables

---

## 🚨 Common Issues:

### Issue: "permission denied for schema public"
**Fix:** Make sure you're logged in as the project owner

### Issue: "relation already exists"
**Fix:** You might have run a script twice. Check which tables exist:
```sql
SELECT table_name FROM information_schema.tables 
WHERE table_schema = 'public';
```

### Issue: "function does not exist"
**Fix:** Make sure you ran `02-functions.sql` before `03-triggers.sql`

---

## Next Step:
Once Phase 1 is complete, move to **Phase 2: Data Migration**

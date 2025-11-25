# Phase 3: Code Configuration Update

**Status:** Ready to Execute  
**Duration:** 30-45 minutes  
**Prerequisites:** Phase 1 and Phase 2 completed successfully

## Overview

This phase updates your application code to point to the NEW Supabase project and configures all necessary secrets and edge functions.

---

## Pre-Flight Checklist

Before starting, ensure you have:

- [ ] NEW Supabase project credentials from Phase 1:
  - Project ID
  - Project URL
  - Anon (public) key
  - Service role key
- [ ] All payment provider credentials:
  - PhonePe: Client ID, Client Secret, Merchant ID, Salt Key, Salt Index
  - PayPal: Client ID, Client Secret, Environment
- [ ] Shipping provider credentials:
  - Velocity: Username, Password, Merchant ID, Client ID, API Key
- [ ] Google Places API Key
- [ ] Access to Lovable Cloud dashboard
- [ ] Phase 2 data migration completed and verified

---

## Step 1: Update Environment Configuration

### 1.1 Update `.env` File

**File:** `.env`

Replace the existing values with your NEW project credentials:

```env
VITE_SUPABASE_PROJECT_ID="YOUR_NEW_PROJECT_ID"
VITE_SUPABASE_PUBLISHABLE_KEY="YOUR_NEW_ANON_KEY"
VITE_SUPABASE_URL="https://YOUR_NEW_PROJECT_ID.supabase.co"
```

**Example:**
```env
VITE_SUPABASE_PROJECT_ID="xyzabc123456"
VITE_SUPABASE_PUBLISHABLE_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
VITE_SUPABASE_URL="https://xyzabc123456.supabase.co"
```

### 1.2 Update Supabase Config

**File:** `supabase/config.toml`

Update the first line with your NEW project ID:

```toml
project_id = "YOUR_NEW_PROJECT_ID"
```

**⚠️ CRITICAL:** Keep all existing function configurations intact. Only change the project_id line.

### 1.3 Update Supabase Client

**File:** `src/integrations/supabase/client.ts`

Update lines 5-6 with your NEW credentials:

```typescript
const SUPABASE_URL = "https://YOUR_NEW_PROJECT_ID.supabase.co";
const SUPABASE_ANON_KEY = "YOUR_NEW_ANON_KEY";
```

---

## Step 2: Configure Secrets in New Project

### 2.1 Access Lovable Cloud Dashboard

1. Open your Lovable project
2. Navigate to: **Settings → Integrations → Lovable Cloud**
3. Click **"Manage Secrets"** or **"View Backend"**

### 2.2 Add Payment Provider Secrets

#### PhonePe Configuration

Add the following secrets:

| Secret Name | Description | Example Value |
|-------------|-------------|---------------|
| `PHONEPE_CLIENT_ID` | PhonePe Client ID | `PHONEPECLIENTPROD123` |
| `PHONEPE_CLIENT_SECRET` | PhonePe Client Secret | `secret_key_here` |
| `PHONEPE_MERCHANT_ID` | PhonePe Merchant ID | `M123456789` |
| `PHONEPE_SALT_KEY` | PhonePe Salt Key | `abc123xyz456` |
| `PHONEPE_SALT_INDEX` | PhonePe Salt Index | `1` |

#### PayPal Configuration

| Secret Name | Description | Example Value |
|-------------|-------------|---------------|
| `PAYPAL_CLIENT_ID` | PayPal Client ID | `AYourPayPalClientID` |
| `PAYPAL_CLIENT_SECRET` | PayPal Client Secret | `EYourPayPalSecret` |
| `PAYPAL_ENVIRONMENT` | Environment | `sandbox` or `production` |

### 2.3 Add Shipping Provider Secrets

#### Velocity Configuration

| Secret Name | Description | Example Value |
|-------------|-------------|---------------|
| `VELOCITY_USERNAME` | Velocity Username | `your_username` |
| `VELOCITY_PASSWORD` | Velocity Password | `your_password` |
| `VELOCITY_MERCHANT_ID` | Velocity Merchant ID | `MERCHANT123` |
| `VELOCITY_CLIENT_ID` | Velocity Client ID | `CLIENT123` |
| `VELOCITY_API_KEY` | Velocity API Key | `api_key_here` |

### 2.4 Add Google Services Secret

| Secret Name | Description | Example Value |
|-------------|-------------|---------------|
| `GOOGLE_PLACES_API_KEY` | Google Places API Key | `AIzaSyAbc123...` |

### 2.5 Add Supabase Internal Secrets

These are automatically available but verify they're set:

| Secret Name | Description | Source |
|-------------|-------------|--------|
| `SUPABASE_URL` | Project URL | Auto-configured by Lovable |
| `SUPABASE_ANON_KEY` | Anon Key | Auto-configured by Lovable |
| `SUPABASE_SERVICE_ROLE_KEY` | Service Role Key | Auto-configured by Lovable |
| `SUPABASE_DB_URL` | Database URL | Auto-configured by Lovable |
| `SUPABASE_PUBLISHABLE_KEY` | Same as Anon Key | Auto-configured by Lovable |

---

## Step 3: Deploy Edge Functions

### 3.1 Edge Functions to Deploy

Your project has 19 edge functions that need deployment:

#### Payment Functions
1. `phonepe-initiate-payment`
2. `phonepe-verify-payment`
3. `phonepe-webhook`
4. `phonepe-get-auth-token`
5. `paypal-create-order`
6. `paypal-capture-payment`
7. `paypal-webhook`

#### Shipping Functions
8. `velocity-create-shipment`
9. `velocity-track-shipment`
10. `velocity-webhook`
11. `velocity-check-serviceability`
12. `velocity-get-auth-token`

#### Admin Functions
13. `admin-statistics`
14. `bulk-update-products`
15. `permanent-delete-products`
16. `fix-product-brands`
17. `import-csv-products`

#### Utility Functions
18. `detect-country`
19. `validate-coupon`

#### Storage Functions
20. `browse-storage`
21. `bulk-delete-images`
22. `delete-orphaned-images`
23. `delete-storage-files`
24. `find-orphaned-images`

#### External Integration Functions
25. `fetch-google-reviews`
26. `get-exchange-rate`
27. `migrate-external-images`
28. `send-contact-confirmation`

### 3.2 Automatic Deployment

**Good News:** Edge functions deploy automatically when you build your Lovable preview!

1. **Save all configuration files** (`.env`, `config.toml`, `client.ts`)
2. **Wait for preview rebuild** (happens automatically)
3. **Edge functions will deploy** during the build process

### 3.3 Manual Deployment Verification

To verify functions deployed:

1. Open Lovable Cloud Dashboard
2. Navigate to: **Edge Functions** section
3. Check that all 28 functions are listed
4. Verify status is **"Active"** or **"Deployed"**

### 3.4 Function Configuration Check

Verify JWT settings in `supabase/config.toml`:

```toml
# Public functions (no JWT required)
[functions.phonepe-webhook]
verify_jwt = false

[functions.velocity-webhook]
verify_jwt = false

[functions.velocity-check-serviceability]
verify_jwt = false

[functions.velocity-get-auth-token]
verify_jwt = false

[functions.phonepe-get-auth-token]
verify_jwt = false

# Protected functions (JWT required)
[functions.admin-statistics]
verify_jwt = true

[functions.phonepe-initiate-payment]
verify_jwt = true

[functions.phonepe-verify-payment]
verify_jwt = true

[functions.import-csv-products]
verify_jwt = true

[functions.velocity-create-shipment]
verify_jwt = true

[functions.velocity-track-shipment]
verify_jwt = true

[functions.fix-product-brands]
verify_jwt = true

[functions.bulk-update-products]
verify_jwt = true

[functions.permanent-delete-products]
verify_jwt = true
```

---

## Step 4: Testing and Verification

### 4.1 Frontend Connectivity Test

1. **Open your application** in browser
2. **Open Browser Console** (F12 → Console tab)
3. **Check for errors** - should see no Supabase connection errors
4. **Test basic features:**
   - Browse products
   - View product details
   - Search functionality
   - Category filters

### 4.2 Authentication Test

1. **Try to log in** with existing credentials
2. **Verify user session** persists on page refresh
3. **Test sign out** and sign in again
4. **Check admin access** (if applicable)

### 4.3 Database Operations Test

Test CRUD operations:

1. **Create:** Add item to cart
2. **Read:** View cart items
3. **Update:** Change cart quantity
4. **Delete:** Remove cart item

### 4.4 Payment Provider Test

#### PhonePe Test (Domestic Orders)
1. Add product to cart
2. Proceed to checkout
3. Select PhonePe payment
4. Verify redirect to PhonePe sandbox
5. Complete test payment
6. Check order status updates

#### PayPal Test (International Orders)
1. Add product to cart
2. Proceed to checkout (international address)
3. Select PayPal payment
4. Verify PayPal modal opens
5. Complete sandbox payment
6. Check order confirmation

### 4.5 Shipping Provider Test

#### Velocity Integration
1. Create test order
2. Go to admin panel → Orders
3. Create shipment for order
4. Verify AWB number generated
5. Test tracking functionality
6. Check shipment status updates

### 4.6 Edge Function Health Check

Test critical functions:

```bash
# Test country detection (public)
curl https://YOUR_NEW_PROJECT_ID.supabase.co/functions/v1/detect-country

# Test admin statistics (requires auth)
# Login to your app first, then check Network tab for successful calls
```

### 4.7 Storage and Media Test

1. **Upload product image** (admin panel)
2. **Verify image displays** on frontend
3. **Test image download** functionality
4. **Check storage bucket** in Lovable Cloud

---

## Step 5: Post-Migration Cleanup

### 5.1 Update Production Domain (if applicable)

If you have a custom domain:

1. Open Lovable Cloud Dashboard
2. Navigate to: **Settings → Domains**
3. Update DNS records if needed
4. Wait for SSL certificate provisioning

### 5.2 Environment-Specific Settings

#### For Production:

1. **PayPal:** Change `PAYPAL_ENVIRONMENT` from `sandbox` to `production`
2. **PhonePe:** Update to production credentials
3. **Velocity:** Update to production API endpoints if different

### 5.3 Update Auth Redirect URLs

1. Open Lovable Cloud Dashboard
2. Navigate to: **Auth → Settings**
3. Add your domains to **Redirect URLs**:
   ```
   https://your-preview.lovable.app
   https://your-production-domain.com
   ```

### 5.4 Configure Email Settings

1. **Auth Settings → Email Templates**
2. Customize:
   - Confirmation email
   - Reset password email
   - Magic link email
3. Update sender email/name

---

## Step 6: Monitoring and Logs

### 6.1 Enable Logging

Monitor your application through Lovable Cloud Dashboard:

1. **Edge Function Logs**
   - View real-time function invocations
   - Check for errors and warnings
   - Monitor performance metrics

2. **Database Logs**
   - Query performance
   - Connection errors
   - RLS policy violations

3. **Auth Logs**
   - Login attempts
   - Failed authentications
   - Session management

### 6.2 Set Up Alerts (Optional)

Configure notifications for:
- Edge function errors
- Database connection issues
- High-volume API calls
- Storage quota warnings

---

## Troubleshooting

### Issue: "Invalid API Key" Error

**Cause:** Old credentials in code  
**Fix:** 
1. Double-check `.env` file has NEW credentials
2. Clear browser cache and localStorage
3. Hard refresh (Ctrl+Shift+R)
4. Restart Lovable preview

### Issue: Edge Functions Not Working

**Cause:** Functions not deployed or secrets missing  
**Fix:**
1. Check function deployment status in Lovable Cloud
2. Verify all secrets are configured
3. Check function logs for specific errors
4. Redeploy by triggering preview rebuild

### Issue: Authentication Fails

**Cause:** Auth configuration mismatch  
**Fix:**
1. Verify Site URL in Auth settings matches your domain
2. Check Redirect URLs include all your domains
3. Clear auth cookies and try again
4. Check Auth logs in Lovable Cloud

### Issue: Payment Integration Broken

**Cause:** Payment provider secrets not configured  
**Fix:**
1. Re-add all payment provider secrets
2. Verify secret names match exactly (case-sensitive)
3. Check edge function logs for API errors
4. Test in sandbox mode first

### Issue: Database Queries Fail

**Cause:** RLS policies or missing data  
**Fix:**
1. Verify Phase 2 data migration completed
2. Check RLS policies allow authenticated access
3. Test queries in SQL editor
4. Review database logs

---

## Rollback Plan

If critical issues occur:

### Option 1: Quick Rollback (Keep New Project)

1. Revert `.env` to OLD credentials temporarily
2. Revert `supabase/config.toml` to OLD project_id
3. Revert `client.ts` to OLD values
4. Rebuild preview
5. Debug issues in NEW project
6. Re-attempt Phase 3 when ready

### Option 2: Full Rollback (Abandon Migration)

**⚠️ LAST RESORT ONLY**

1. Restore database backup of OLD project
2. Point code back to OLD project (as in Option 1)
3. Notify users of service restoration
4. Plan re-migration with lessons learned

---

## Success Criteria Checklist

Mark as complete when verified:

- [ ] All configuration files updated with NEW credentials
- [ ] All 18 secrets configured in NEW project
- [ ] All 28 edge functions deployed successfully
- [ ] Frontend loads without console errors
- [ ] User authentication works (login/logout)
- [ ] Product browsing and search functional
- [ ] Cart operations work (add/update/remove)
- [ ] Admin panel accessible
- [ ] PhonePe payment flow completes
- [ ] PayPal payment flow completes
- [ ] Velocity shipment creation works
- [ ] Order tracking functional
- [ ] Image uploads work
- [ ] Email notifications send
- [ ] All edge function logs show no errors
- [ ] Performance metrics acceptable

---

## Next Steps After Phase 3

Once Phase 3 is complete:

1. **Monitor for 24-48 hours**
   - Watch error logs closely
   - Monitor user feedback
   - Track payment success rates
   - Check order fulfillment flow

2. **Optimize Performance**
   - Review slow queries
   - Optimize edge functions
   - Configure caching
   - Add indexes if needed

3. **Update Documentation**
   - Document any custom configurations
   - Update deployment runbook
   - Train team on new setup

4. **Plan OLD Project Decommission**
   - After 2 weeks of stable operation
   - Export final backup of OLD project
   - Archive for compliance
   - Cancel OLD project subscription

---

## Support Resources

- **Lovable Cloud Documentation:** [docs.lovable.dev](https://docs.lovable.dev)
- **Supabase Documentation:** [supabase.com/docs](https://supabase.com/docs)
- **PhonePe Developer Docs:** [developer.phonepe.com](https://developer.phonepe.com)
- **PayPal Developer Docs:** [developer.paypal.com](https://developer.paypal.com)
- **Velocity Shipping API:** Contact Velocity support

---

## Final Notes

- **Backup Everything:** Keep OLD project credentials safe for 30 days
- **Document Changes:** Note any deviations from this guide
- **Test Thoroughly:** Don't rush to production
- **Monitor Closely:** First 48 hours are critical
- **Have Rollback Ready:** Be prepared to revert if needed

**You're almost there!** Phase 3 is the final step. Take your time, follow each step carefully, and verify thoroughly.

---

**Phase 3 Status:** ⏳ Awaiting Execution  
**Last Updated:** 2025-11-24  
**Guide Version:** 1.0

# PhonePe Sandbox Integration - Testing Guide

## Overview
This document outlines the complete testing steps for PhonePe Sandbox (v2 API) integration in the checkout flow.

## Prerequisites
Before testing, ensure:
1. ✅ `PHONEPE_CLIENT_ID` secret is configured
2. ✅ `PHONEPE_CLIENT_SECRET` secret is configured
3. ✅ All edge functions are deployed:
   - `phonepe-get-auth-token`
   - `phonepe-initiate-payment`
   - `phonepe-verify-payment`
   - `phonepe-webhook`

## Test Environment
- **API Base URL**: `https://api-preprod.phonepe.com/apis/pg-sandbox`
- **Environment**: Pre-production (UAT)
- **Authentication**: OAuth 2.0 Bearer Token

---

## Test Case 1: OAuth Token Generation

### Steps:
1. Open browser console
2. Call the OAuth function manually:
```javascript
const response = await fetch('YOUR_SUPABASE_URL/functions/v1/phonepe-get-auth-token', {
  headers: {
    'Authorization': 'Bearer YOUR_ANON_KEY'
  }
});
const data = await response.json();
console.log('OAuth Token:', data);
```

### Expected Result:
```json
{
  "success": true,
  "access_token": "eyJhbGciOiJ...",
  "expires_at": "2025-11-04T12:00:00Z",
  "cached": false
}
```

### What to Check:
- ✅ Status code: 200
- ✅ `success: true`
- ✅ Valid `access_token` present
- ✅ `expires_at` is in future (3600 seconds from now)
- ✅ Token is cached in `velocity_auth_tokens` table

---

## Test Case 2: End-to-End Checkout Flow

### Steps:

#### Step 1: Add Products to Cart
1. Login to the application
2. Add 2-3 products to cart
3. Verify cart total is calculated correctly

#### Step 2: Navigate to Checkout
1. Click "Proceed to Checkout"
2. Select/Add delivery address
3. Click "Next" to go to Payment step

#### Step 3: Configure Payment Method
1. Select "Advance + COD" payment option
2. Choose advance amount:
   - **Test 1**: 5% advance (₹330.16 in your case)
   - **Test 2**: 100% online payment
   - **Test 3**: Custom percentage (e.g., 50%)
3. Verify advance and COD amounts are calculated correctly

#### Step 4: Review Order
1. Click "Next" to Review step
2. Verify all details:
   - ✅ Delivery address correct
   - ✅ Payment method shown correctly
   - ✅ Order items and quantities correct
   - ✅ Total amount matches

#### Step 5: Place Order
1. Click "Place Order" button
2. **Monitor Console Logs** for:
```
Creating order...
Order created: {orderId: "..."}
Initiating PhonePe payment...
Payment initiated: {transactionId: "TXN..."}
```

### Expected Backend Flow:
1. ✅ Order created in `orders` table with status `pending`
2. ✅ Order items added to `order_items` table
3. ✅ OAuth token fetched/cached
4. ✅ PhonePe payment API called successfully
5. ✅ Transaction created in `transactions` table
6. ✅ User redirected to PhonePe sandbox payment page

### Expected Response:
```json
{
  "success": true,
  "data": {
    "transactionId": "TXN1730709123abc",
    "redirectUrl": "https://mercury-uat.phonepe.com/transact/uat_v2?token=...",
    "phonepeTransactionId": "OMO2511041124319584837383",
    "state": "PENDING",
    "expireAt": 1730709323000
  }
}
```

---

## Test Case 3: PhonePe Sandbox Payment Page

### Steps:
1. After clicking "Place Order", you should be redirected to PhonePe sandbox
2. On PhonePe page, you'll see:
   - Order amount
   - Merchant name: TEST-TAWAKKALPGONLINE
   - Payment options

### Testing Scenarios:

#### Scenario A: Successful Payment
1. Complete the payment on sandbox
2. You'll be redirected back to: `/payment-success?txnId=TXN...`
3. Verify:
   - ✅ Success message shown
   - ✅ Order number displayed
   - ✅ Transaction ID displayed
   - ✅ Amount charged correctly

#### Scenario B: Failed Payment
1. Cancel/fail the payment on sandbox
2. You'll be redirected back to: `/payment-failure?txnId=TXN...`
3. Verify:
   - ✅ Failure message shown
   - ✅ "Retry Payment" button visible
   - ✅ Transaction marked as FAILED

#### Scenario C: Pending Payment
1. Don't complete payment (let it timeout)
2. Status should remain PENDING
3. Verify timeout handling

---

## Test Case 4: Webhook Processing

### What Happens:
When payment completes on PhonePe, they send a webhook to:
`YOUR_SUPABASE_URL/functions/v1/phonepe-webhook`

### To Test:
1. Check `webhook_logs` table after payment:
```sql
SELECT * FROM webhook_logs 
WHERE provider = 'phonepe' 
ORDER BY created_at DESC 
LIMIT 5;
```

2. Verify webhook data:
   - ✅ `payload` contains PhonePe response
   - ✅ `processed: true`
   - ✅ No `error_message`

### Database Updates After Webhook:
1. **transactions table**:
   - ✅ `status` updated to 'SUCCESS' or 'FAILED'
   - ✅ `phonepe_transaction_id` populated
   - ✅ `response_data` contains full PhonePe response

2. **orders table**:
   - ✅ `payment_status` updated ('advance_paid' or 'paid')
   - ✅ `status` updated to 'confirmed' (if payment success)

---

## Test Case 5: Payment Verification

### Steps:
1. After being redirected back from PhonePe
2. Application calls: `phonepe-verify-payment`
3. This double-checks status with PhonePe

### To Monitor:
Check console logs on success/failure page:
```
Verifying payment for transaction: TXN...
PhonePe status response: {...}
```

### Expected Database Updates:
- ✅ Final status confirmed
- ✅ All transaction details saved
- ✅ Order status reflects payment outcome

---

## Common Issues & Debugging

### Issue 1: "Failed to get OAuth token"
**Cause**: Invalid `PHONEPE_CLIENT_ID` or `PHONEPE_CLIENT_SECRET`

**Solution**:
1. Verify secrets in Supabase dashboard
2. Check edge function logs:
```bash
supabase functions logs phonepe-get-auth-token
```

### Issue 2: "PhonePe payment initiation failed"
**Possible Causes**:
- Invalid payload structure
- Amount in wrong format (should be in paise)
- Expired OAuth token

**Debug Steps**:
1. Check `phonepe-initiate-payment` logs
2. Verify payload being sent to PhonePe
3. Check PhonePe response for error details

### Issue 3: Webhook not received
**Possible Causes**:
- Webhook URL not accessible
- Firewall/CORS issues

**Verification**:
```sql
SELECT COUNT(*) FROM webhook_logs 
WHERE provider = 'phonepe' 
AND created_at > NOW() - INTERVAL '1 hour';
```

### Issue 4: Redirect not working
**Check**:
1. `redirectUrl` in initiate response
2. Should be: `https://dev.tawakkalwatches.com/payment-success?txnId=...`
3. Verify domain is accessible

---

## Database Verification Queries

### Check Recent Orders:
```sql
SELECT 
  o.order_number,
  o.total,
  o.payment_status,
  o.status,
  o.advance_amount,
  o.cod_amount,
  o.created_at
FROM orders o
ORDER BY o.created_at DESC
LIMIT 10;
```

### Check Recent Transactions:
```sql
SELECT 
  t.transaction_id,
  t.phonepe_transaction_id,
  t.amount,
  t.status,
  o.order_number,
  t.created_at
FROM transactions t
JOIN orders o ON t.order_id = o.id
ORDER BY t.created_at DESC
LIMIT 10;
```

### Check OAuth Token Cache:
```sql
SELECT 
  token_type,
  expires_at,
  created_at,
  (expires_at > NOW()) as is_valid
FROM velocity_auth_tokens
WHERE token_type = 'PhonePe'
ORDER BY created_at DESC
LIMIT 5;
```

---

## Performance Testing

### Test Scenarios:
1. **Token Caching**:
   - First request: New token generated (~2-3 seconds)
   - Subsequent requests: Cached token used (~100-200ms)

2. **Payment Flow**:
   - Order creation: < 1 second
   - Payment initiation: < 2 seconds
   - Total redirect time: < 5 seconds

3. **Webhook Processing**:
   - Should process within 1 second of receiving

---

## Security Checklist

- ✅ OAuth tokens are encrypted and cached securely
- ✅ PhonePe credentials stored in Supabase secrets (not in code)
- ✅ Webhook signature verification (if required by v2 API)
- ✅ Amount tampering prevention (server-side validation)
- ✅ Transaction ID is cryptographically unique
- ✅ RLS policies protect transaction data

---

## Production Readiness Checklist

Before going live:
- [ ] Switch to production PhonePe credentials
- [ ] Update API URLs from sandbox to production
- [ ] Test with real payment methods
- [ ] Verify production webhook URL is accessible
- [ ] Set up monitoring and alerts
- [ ] Test refund flow (if applicable)
- [ ] Load test payment flow
- [ ] Document escalation process for payment failures

---

## Support & Logs

### Where to Check Logs:

1. **Edge Function Logs** (Supabase Dashboard):
   - Functions → Select function → Logs tab

2. **Browser Console**:
   - Open DevTools (F12)
   - Console tab
   - Network tab (for API calls)

3. **Database Tables**:
   - `webhook_logs`: All webhook events
   - `transactions`: Payment transactions
   - `orders`: Order status

### Contact Information:
- PhonePe Support: [sandbox support docs]
- Internal Team: [your team contact]

---

## Appendix: API Endpoints

### Sandbox URLs:
- OAuth Token: `POST /v1/oauth/token`
- Initiate Payment: `POST /checkout/v2/pay`
- Check Status: `GET /checkout/v2/status/{orderId}`

### Our Edge Functions:
- `phonepe-get-auth-token` (public, no JWT)
- `phonepe-initiate-payment` (requires JWT)
- `phonepe-verify-payment` (requires JWT)
- `phonepe-webhook` (public, no JWT)

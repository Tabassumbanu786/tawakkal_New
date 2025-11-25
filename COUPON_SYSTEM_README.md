# Coupon/Offers System Documentation

## Overview

A production-ready coupon and offers management system with admin controls, user application, real-time validation, and comprehensive backend APIs.

## Features

### Admin Features
- **Create & Manage Coupons**: Full CRUD operations for discount coupons
- **Real-time Enable/Disable**: Toggle coupon status instantly
- **Flexible Discount Types**: 
  - Percentage-based discounts (e.g., 20% off)
  - Fixed amount discounts (e.g., ₹500 off)
- **Usage Controls**:
  - Total usage limits
  - Per-user usage limits
  - Start and expiry dates
- **Advanced Rules**:
  - Minimum cart value requirements
  - Maximum discount caps
  - Coupon combinability settings

### User Features
- **Easy Application**: Simple coupon code input with instant validation
- **Multiple Coupons**: Apply multiple coupons if they're combinable
- **Real-time Discount**: See savings immediately
- **Cart Integration**: Coupons persist from cart to checkout
- **Visual Feedback**: Clear display of applied discounts

### Backend Features
- **Server-side Validation**: All coupon rules validated via edge function
- **Security**: Row-level security policies protect data
- **Usage Tracking**: Full audit trail of coupon usage
- **Automatic Updates**: Usage counts increment automatically

## Database Schema

### Tables

#### `coupons`
- `id`: UUID (primary key)
- `code`: Text (unique, uppercase)
- `description`: Text (optional)
- `discount_type`: 'percentage' | 'fixed'
- `discount_value`: Numeric
- `min_cart_value`: Numeric (default 0)
- `max_discount_amount`: Numeric (optional)
- `starts_at`: Timestamp
- `expires_at`: Timestamp (optional)
- `is_active`: Boolean
- `usage_limit`: Integer (optional)
- `usage_count`: Integer (default 0)
- `per_user_limit`: Integer (default 1)
- `can_combine_with_others`: Boolean

#### `coupon_usage`
- `id`: UUID (primary key)
- `coupon_id`: UUID (foreign key)
- `user_id`: UUID (foreign key)
- `order_id`: UUID (foreign key)
- `used_at`: Timestamp
- `discount_applied`: Numeric

#### `user_roles`
- `id`: UUID (primary key)
- `user_id`: UUID (foreign key)
- `role`: app_role enum ('admin' | 'user')

## Usage

### For Admins

#### Creating an Admin User
After signing up, run this SQL in your Lovable Cloud backend:

```sql
-- Replace 'your-email@example.com' with the actual user's email
INSERT INTO public.user_roles (user_id, role)
SELECT id, 'admin'::app_role
FROM auth.users
WHERE email = 'your-email@example.com'
ON CONFLICT (user_id, role) DO NOTHING;
```

#### Accessing Admin Panel
Navigate to `/admin/coupons` to manage coupons.

#### Creating a Coupon
1. Click "Create Coupon"
2. Fill in the form:
   - **Code**: Unique identifier (auto-converts to uppercase)
   - **Description**: User-facing description
   - **Discount Type**: Percentage or Fixed amount
   - **Discount Value**: Amount or percentage
   - **Min Cart Value**: Minimum order value required
   - **Max Discount**: Cap for percentage discounts (optional)
   - **Start/End Dates**: Validity period
   - **Usage Limits**: Total and per-user restrictions
   - **Combinable**: Allow use with other coupons
   - **Active**: Enable/disable the coupon
3. Click "Create Coupon"

#### Managing Coupons
- **Edit**: Click the edit icon to modify coupon details
- **Toggle Active**: Click the toggle icon to enable/disable instantly
- **Delete**: Click the trash icon (requires confirmation)

### For Users

#### Applying Coupons in Cart
1. View your cart at `/cart`
2. Enter coupon code in the "Apply Coupon" section
3. Click "Apply"
4. See discount reflected in order summary
5. Remove coupons by clicking the X icon

#### Applying at Checkout
- Coupons applied in cart automatically carry over to checkout
- Discount is applied before tax calculation
- Final amount reflects all applied discounts

## Validation Rules

The system validates:
1. ✅ Coupon is active (`is_active = true`)
2. ✅ Current date is within validity period
3. ✅ Total usage hasn't exceeded limit
4. ✅ User hasn't exceeded per-user limit
5. ✅ Cart total meets minimum value
6. ✅ Coupon can be combined with others (if multiple)

## API Endpoints

### Validate Coupon
**Edge Function**: `validate-coupon`

**Request**:
```json
{
  "couponCode": "SAVE20",
  "cartTotal": 5000,
  "appliedCoupons": ["coupon-id-1"]
}
```

**Response (Success)**:
```json
{
  "valid": true,
  "coupon": {
    "id": "uuid",
    "code": "SAVE20",
    "description": "Save 20% on all products",
    "discount_type": "percentage",
    "discount_value": 20,
    "discount_amount": 1000,
    "can_combine_with_others": false
  }
}
```

**Response (Error)**:
```json
{
  "valid": false,
  "error": "This coupon has expired"
}
```

## Security

### Row-Level Security (RLS)
- **Coupons**: Only active coupons visible to users; admins can manage all
- **Coupon Usage**: Users see only their own usage; admins see all
- **User Roles**: Users see only their roles; admins manage all roles

### Server-side Validation
All coupon validations happen server-side in the edge function to prevent:
- Tampering with discount amounts
- Bypassing usage limits
- Applying expired/inactive coupons

### Admin Access Control
Admin routes should implement role checking:
```typescript
import { useUserRole } from '@/hooks/useUserRole';

function AdminCoupons() {
  const { isAdmin, isLoading } = useUserRole();
  
  if (isLoading) return <div>Loading...</div>;
  if (!isAdmin) return <Navigate to="/" />;
  
  // ... admin UI
}
```

## Example Coupons

### Summer Sale
```
Code: SUMMER20
Type: Percentage
Value: 20%
Min Cart: ₹2000
Max Discount: ₹1000
Expires: 2025-08-31
```

### First Order
```
Code: FIRST500
Type: Fixed
Value: ₹500
Min Cart: ₹3000
Per User: 1
```

### Premium Member
```
Code: PREMIUM
Type: Percentage
Value: 15%
Combinable: Yes
No Expiry
```

## Troubleshooting

### Coupon Not Applying
1. Check if coupon is active
2. Verify cart meets minimum value
3. Confirm user hasn't exceeded usage limit
4. Check expiry dates
5. Review combinability if other coupons applied

### Admin Can't Access
1. Verify user has admin role in `user_roles` table
2. Check RLS policies are enabled
3. Ensure user is logged in

### Discount Not Reflected in Order
1. Check order's `coupon_discount` column
2. Verify `coupon_code` field is populated
3. Check `coupon_usage` table for records

## Best Practices

1. **Use clear coupon codes**: Make them memorable and descriptive
2. **Set expiry dates**: Prevent indefinite validity
3. **Test before launching**: Apply coupons in different scenarios
4. **Monitor usage**: Track which coupons perform best
5. **Disable don't delete**: Preserve usage history
6. **Communicate clearly**: Include terms in description
7. **Cap percentage discounts**: Prevent excessive discounts on high-value orders

## Future Enhancements

Potential additions:
- Category-specific coupons
- Product-specific coupons
- BOGO (Buy One Get One) offers
- Referral codes
- Automatic coupons (cart-based triggers)
- Coupon scheduling (automatic activation)
- Analytics dashboard
- Email marketing integration

## Support

For issues or questions:
1. Check validation messages in the UI
2. Review console logs for detailed errors
3. Check edge function logs in Lovable Cloud backend
4. Verify RLS policies are correctly configured

# Important URLs and Fixes

## Application URLs

### Main Pages
- **Homepage**: `/`
- **Login/Register**: `/login`
- **User Account**: `/account`
- **Shopping Cart**: `/cart`
- **Checkout**: `/checkout`

### Product Pages
- **Men's Watches**: `/mens-watches`
- **Women's Watches**: `/womens-watches`
- **Smartwatches**: `/smartwatches`
- **Accessories**: `/accessories`

### Special Pages
- **Offers**: `/offers`
- **Gifting**: `/gifting`
- **JIT Boutique**: `/jit-boutique`
- **Admin Panel**: `/admin`

### Product Detail
- **Single Product**: `/product/:id` (replace :id with actual product ID)

---

## Admin Panel Access

### How to Access Admin Panel:

1. **Login first** at `/login`
2. Click on your **User Icon** (top right)
3. In the dropdown menu, click **"Admin Panel"**
4. Or directly go to: `/admin`

### Admin Panel Features:
- View and manage products
- View brands and categories
- Manage orders (coming soon)
- Product inventory management
- Add/Edit/Delete products

---

## Logout Functionality

### How to Logout:

1. Click on the **User Icon** (top right corner)
2. A dropdown menu will appear with options:
   - Profile
   - Admin Panel
   - **Logout** (in red)
3. Click **Logout** to sign out

### What happens on logout:
- Session cleared from localStorage
- Redirected to homepage
- Success toast notification shown

---

## Recent Fixes Applied

### 1. Category Filtering Fix
**File**: `src/hooks/useProducts.ts`
**Issue**: Men's watches page not loading products
**Fix**: Changed category filtering to first fetch category ID, then filter products by category_id instead of directly filtering on joined table

### 2. Logout Functionality
**File**: `src/components/Header.tsx`
**Added**:
- Dropdown menu for logged-in users
- Logout button with proper signOut function
- Navigation to admin panel
- Toast notifications for success/error

### 3. User Menu Enhancement
**Added Features**:
- User dropdown menu (only visible when logged in)
- Profile link
- Admin Panel quick access
- Logout option

---

## Database Setup Steps (Manual)

1. Go to Supabase Dashboard: https://supabase.com/dashboard
2. Open SQL Editor (left sidebar)
3. Run migration: `supabase/migrations/20251001044239_heavy_cottage.sql`
4. Run sample data: `supabase/migrations/20251001044329_patient_manor.sql`
5. Disable email confirmation in Authentication settings

---

## Testing Checklist

- [ ] Login with new account
- [ ] Navigate to Men's Watches page - should load products
- [ ] Click User icon - dropdown menu should appear
- [ ] Click Logout - should redirect to homepage with toast
- [ ] Access Admin Panel from user dropdown
- [ ] View products in admin panel
- [ ] Test Women's Watches page
- [ ] Test Smartwatches page
- [ ] Test cart functionality

---

## Important Notes

1. **Admin Access**: Currently any logged-in user can access admin panel. You may want to add role-based access control later.

2. **Database Required**: All pages that show products require the database to be set up with the migrations.

3. **Sample Data**: The sample data includes:
   - 8 brands (Rolex, Omega, TAG Heuer, Seiko, Casio, Citizen, Tissot, Apple)
   - 6 categories (Men's, Women's, Smartwatches, Sports, Dress, Dive watches)
   - 3 sample products with images and inventory

4. **Environment Variables**: Make sure `.env` file has correct Supabase credentials:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`

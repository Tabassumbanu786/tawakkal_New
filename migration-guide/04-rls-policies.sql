-- =============================================
-- PHASE 1 MIGRATION: ROW LEVEL SECURITY POLICIES
-- TimeWorld Watch Store - Supabase Migration
-- =============================================

-- =============================================
-- PROFILES
-- =============================================

CREATE POLICY "Users can view own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Admins can view all profiles"
  ON public.profiles FOR SELECT
  USING (has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'super_admin'));

-- =============================================
-- USER ROLES
-- =============================================

CREATE POLICY "Users can view own roles"
  ON public.user_roles FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Super admins can manage all roles"
  ON public.user_roles FOR ALL
  USING (has_role(auth.uid(), 'super_admin'));

CREATE POLICY "Service role can manage all roles"
  ON public.user_roles FOR ALL
  USING (true)
  WITH CHECK (true);

-- =============================================
-- ADDRESSES
-- =============================================

CREATE POLICY "Users can view own addresses"
  ON public.addresses FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own addresses"
  ON public.addresses FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own addresses"
  ON public.addresses FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own addresses"
  ON public.addresses FOR DELETE
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all addresses"
  ON public.addresses FOR SELECT
  USING (has_role_or_higher(auth.uid(), 'admin'));

-- =============================================
-- BRANDS & CATEGORIES
-- =============================================

CREATE POLICY "Anyone can view active brands"
  ON public.brands FOR SELECT
  USING (is_active = true);

CREATE POLICY "Authenticated users can insert brands"
  ON public.brands FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update brands"
  ON public.brands FOR UPDATE
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete brands"
  ON public.brands FOR DELETE
  USING (true);

CREATE POLICY "Anyone can view active categories"
  ON public.categories FOR SELECT
  USING (is_active = true);

CREATE POLICY "Authenticated users can insert categories"
  ON public.categories FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update categories"
  ON public.categories FOR UPDATE
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete categories"
  ON public.categories FOR DELETE
  USING (true);

-- =============================================
-- PRODUCTS
-- =============================================

CREATE POLICY "Anyone can view active non-deleted products"
  ON public.products FOR SELECT
  USING (is_active = true AND deleted_at IS NULL);

CREATE POLICY "Admins and super_admins can view all products including deleted"
  ON public.products FOR SELECT
  USING (has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'super_admin'));

CREATE POLICY "Admins and super_admins can insert products"
  ON public.products FOR INSERT
  WITH CHECK (has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'super_admin'));

CREATE POLICY "Admins and super_admins can update products"
  ON public.products FOR UPDATE
  USING (has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'super_admin'))
  WITH CHECK (has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'super_admin'));

CREATE POLICY "Admins and super_admins can delete products"
  ON public.products FOR DELETE
  USING (has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'super_admin'));

-- =============================================
-- PRODUCT IMAGES
-- =============================================

CREATE POLICY "Anyone can view product images"
  ON public.product_images FOR SELECT
  USING (true);

CREATE POLICY "Admins can insert product images"
  ON public.product_images FOR INSERT
  WITH CHECK (has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'super_admin'));

CREATE POLICY "Admins can update product images"
  ON public.product_images FOR UPDATE
  USING (has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'super_admin'))
  WITH CHECK (has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'super_admin'));

CREATE POLICY "Admins can delete product images"
  ON public.product_images FOR DELETE
  USING (has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'super_admin'));

-- =============================================
-- PRODUCT VARIANTS
-- =============================================

CREATE POLICY "Anyone can view active variants"
  ON public.product_variants FOR SELECT
  USING (is_active = true);

-- =============================================
-- PRODUCT RELATIONSHIPS
-- =============================================

CREATE POLICY "Anyone can view product relationships"
  ON public.product_relationships FOR SELECT
  USING (true);

CREATE POLICY "Admins can manage product relationships"
  ON public.product_relationships FOR ALL
  USING (has_role(auth.uid(), 'admin'));

-- =============================================
-- INVENTORY
-- =============================================

CREATE POLICY "Anyone can view inventory"
  ON public.inventory FOR SELECT
  USING (true);

CREATE POLICY "Admins and super_admins can insert inventory"
  ON public.inventory FOR INSERT
  WITH CHECK (has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'super_admin'));

CREATE POLICY "Admins and super_admins can update inventory"
  ON public.inventory FOR UPDATE
  USING (has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'super_admin'))
  WITH CHECK (has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'super_admin'));

CREATE POLICY "Admins and super_admins can delete inventory"
  ON public.inventory FOR DELETE
  USING (has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'super_admin'));

-- =============================================
-- CART & WISHLIST
-- =============================================

CREATE POLICY "Users can view own cart items"
  ON public.cart_items FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own cart items"
  ON public.cart_items FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own cart items"
  ON public.cart_items FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own cart items"
  ON public.cart_items FOR DELETE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can view own wishlist"
  ON public.wishlist FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own wishlist"
  ON public.wishlist FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own wishlist"
  ON public.wishlist FOR DELETE
  USING (auth.uid() = user_id);

-- =============================================
-- ORDERS
-- =============================================

CREATE POLICY "Users can view own orders"
  ON public.orders FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own orders"
  ON public.orders FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can view all orders"
  ON public.orders FOR SELECT
  USING (has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'super_admin'));

CREATE POLICY "Admins can update orders"
  ON public.orders FOR UPDATE
  USING (has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'super_admin'))
  WITH CHECK (has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'super_admin'));

CREATE POLICY "Service role can update orders"
  ON public.orders FOR UPDATE
  USING (true);

-- =============================================
-- ORDER ITEMS
-- =============================================

CREATE POLICY "Users can view own order items"
  ON public.order_items FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM orders
    WHERE orders.id = order_items.order_id
      AND orders.user_id = auth.uid()
  ));

CREATE POLICY "Users can insert own order items"
  ON public.order_items FOR INSERT
  WITH CHECK (EXISTS (
    SELECT 1 FROM orders
    WHERE orders.id = order_items.order_id
      AND orders.user_id = auth.uid()
  ));

CREATE POLICY "Admins can view all order items"
  ON public.order_items FOR SELECT
  USING (has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'super_admin'));

-- =============================================
-- TRANSACTIONS
-- =============================================

CREATE POLICY "Users can view own transactions"
  ON public.transactions FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM orders
    WHERE orders.id = transactions.order_id
      AND orders.user_id = auth.uid()
  ));

CREATE POLICY "Service role can insert transactions"
  ON public.transactions FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Service role can update transactions"
  ON public.transactions FOR UPDATE
  USING (true);

-- =============================================
-- SHIPMENT TRACKING
-- =============================================

CREATE POLICY "Users can view own shipment tracking"
  ON public.shipment_tracking FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM orders
    WHERE orders.id = shipment_tracking.order_id
      AND orders.user_id = auth.uid()
  ));

CREATE POLICY "Service role can insert shipment tracking"
  ON public.shipment_tracking FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Service role can update shipment tracking"
  ON public.shipment_tracking FOR UPDATE
  USING (true);

CREATE POLICY "Admins can manage shipment tracking"
  ON public.shipment_tracking FOR ALL
  USING (has_role(auth.uid(), 'admin'));

-- =============================================
-- REVIEWS
-- =============================================

CREATE POLICY "Anyone can view approved reviews"
  ON public.reviews FOR SELECT
  USING (is_approved = true);

CREATE POLICY "Users can view own reviews"
  ON public.reviews FOR SELECT
  USING (auth.uid() = user_id OR is_approved = true);

CREATE POLICY "Users can insert own reviews"
  ON public.reviews FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own reviews"
  ON public.reviews FOR UPDATE
  USING (auth.uid() = user_id);

-- =============================================
-- COUPONS
-- =============================================

CREATE POLICY "Anyone can view active coupons"
  ON public.coupons FOR SELECT
  USING (is_active = true);

CREATE POLICY "Admins can manage coupons"
  ON public.coupons FOR ALL
  USING (has_role(auth.uid(), 'admin'));

CREATE POLICY "Anyone can view active coupon usage"
  ON public.coupon_usage FOR SELECT
  USING (has_role(auth.uid(), 'admin'));

CREATE POLICY "Users can view own coupon usage"
  ON public.coupon_usage FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "System can insert coupon usage"
  ON public.coupon_usage FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- =============================================
-- PAYMENT & SHIPPING
-- =============================================

CREATE POLICY "Anyone can view active payment providers"
  ON public.payment_providers FOR SELECT
  USING (is_active = true);

CREATE POLICY "Admins can manage payment providers"
  ON public.payment_providers FOR ALL
  USING (has_role(auth.uid(), 'admin'));

CREATE POLICY "Anyone can view active shipping providers"
  ON public.shipping_providers FOR SELECT
  USING (is_active = true);

CREATE POLICY "Admins can manage shipping providers"
  ON public.shipping_providers FOR ALL
  USING (has_role(auth.uid(), 'admin'));

CREATE POLICY "Anyone can read enabled shipping countries"
  ON public.shipping_countries FOR SELECT
  USING (is_enabled = true);

CREATE POLICY "Admins can manage shipping countries"
  ON public.shipping_countries FOR ALL
  USING (EXISTS (
    SELECT 1 FROM user_roles
    WHERE user_roles.user_id = auth.uid()
      AND user_roles.role = 'admin'
  ));

CREATE POLICY "Anyone can view active COD ranges"
  ON public.cod_surcharge_ranges FOR SELECT
  USING (is_active = true);

CREATE POLICY "Admins can manage COD ranges"
  ON public.cod_surcharge_ranges FOR ALL
  USING (has_role(auth.uid(), 'admin'));

-- =============================================
-- CMS & SETTINGS
-- =============================================

CREATE POLICY "Anyone can view active CMS pages"
  ON public.cms_pages FOR SELECT
  USING (is_active = true);

CREATE POLICY "Authenticated users can insert CMS pages"
  ON public.cms_pages FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update CMS pages"
  ON public.cms_pages FOR UPDATE
  USING (true);

CREATE POLICY "Authenticated users can delete CMS pages"
  ON public.cms_pages FOR DELETE
  USING (true);

CREATE POLICY "Anyone can read international settings"
  ON public.international_settings FOR SELECT
  USING (true);

CREATE POLICY "Admins can manage international settings"
  ON public.international_settings FOR ALL
  USING (EXISTS (
    SELECT 1 FROM user_roles
    WHERE user_roles.user_id = auth.uid()
      AND user_roles.role = 'admin'
  ));

CREATE POLICY "Anyone can read exchange rates"
  ON public.exchange_rates FOR SELECT
  USING (true);

CREATE POLICY "Service role can manage exchange rates"
  ON public.exchange_rates FOR ALL
  USING ((auth.jwt() ->> 'role') = 'service_role');

-- =============================================
-- GOOGLE REVIEWS
-- =============================================

CREATE POLICY "Anyone can view Google reviews settings"
  ON public.google_reviews_settings FOR SELECT
  USING (true);

CREATE POLICY "Only admins can update Google reviews settings"
  ON public.google_reviews_settings FOR ALL
  USING (EXISTS (
    SELECT 1 FROM user_roles
    WHERE user_roles.user_id = auth.uid()
      AND user_roles.role = 'admin'
  ));

CREATE POLICY "Anyone can view non-hidden Google reviews"
  ON public.google_reviews_cache FOR SELECT
  USING (is_hidden = false OR auth.uid() IN (
    SELECT user_id FROM user_roles
    WHERE role = 'admin'
  ));

CREATE POLICY "Only admins can manage Google reviews cache"
  ON public.google_reviews_cache FOR ALL
  USING (EXISTS (
    SELECT 1 FROM user_roles
    WHERE user_roles.user_id = auth.uid()
      AND user_roles.role = 'admin'
  ));

-- =============================================
-- MODULE PERMISSIONS
-- =============================================

CREATE POLICY "Anyone can read module permissions"
  ON public.role_module_permissions FOR SELECT
  USING (true);

CREATE POLICY "Super admins can manage module permissions"
  ON public.role_module_permissions FOR ALL
  USING (has_role(auth.uid(), 'super_admin'));

-- =============================================
-- CONTACT MESSAGES
-- =============================================

CREATE POLICY "Anyone can insert contact messages"
  ON public.contact_messages FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Admins can view all contact messages"
  ON public.contact_messages FOR SELECT
  USING (has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update contact messages"
  ON public.contact_messages FOR UPDATE
  USING (has_role(auth.uid(), 'admin'));

-- =============================================
-- WEBHOOKS & LOGS
-- =============================================

CREATE POLICY "Service role can insert webhook logs"
  ON public.webhook_logs FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Admins can view webhook logs"
  ON public.webhook_logs FOR SELECT
  USING (has_role(auth.uid(), 'admin'));

CREATE POLICY "Service role can manage auth tokens"
  ON public.velocity_auth_tokens FOR ALL
  USING ((auth.jwt() ->> 'role') = 'service_role');

CREATE POLICY "Admins can view token metadata"
  ON public.velocity_auth_tokens FOR SELECT
  USING (has_role(auth.uid(), 'admin'));

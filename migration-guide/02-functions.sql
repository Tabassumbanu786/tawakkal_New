-- =============================================
-- PHASE 1 MIGRATION: DATABASE FUNCTIONS
-- TimeWorld Watch Store - Supabase Migration
-- =============================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- Function to check if user has specific role
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role app_role)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  )
$$;

-- Function to check if user has role or higher in hierarchy
CREATE OR REPLACE FUNCTION public.has_role_or_higher(_user_id uuid, _required_role app_role)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND (
        (role = 'super_admin'::app_role) OR
        (role = 'admin'::app_role AND _required_role IN ('admin'::app_role, 'agent'::app_role)) OR
        (role = 'agent'::app_role AND _required_role = 'agent'::app_role)
      )
  )
$$;

-- Function to generate unique order numbers
CREATE OR REPLACE FUNCTION public.generate_order_number()
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  new_order_number TEXT;
  counter INTEGER;
  max_attempts INTEGER := 100;
  attempt INTEGER := 0;
BEGIN
  LOOP
    SELECT COALESCE(
      MAX(
        CASE 
          WHEN order_number ~ '^ORDER-TW-[0-9]+$' 
          THEN CAST(SUBSTRING(order_number FROM 10) AS INTEGER)
          ELSE 0
        END
      ), 0
    ) + 1 + attempt
    INTO counter
    FROM public.orders;
    
    new_order_number := 'ORDER-TW-' || LPAD(counter::TEXT, 2, '0');
    
    IF NOT EXISTS (SELECT 1 FROM public.orders WHERE order_number = new_order_number) THEN
      RETURN new_order_number;
    END IF;
    
    attempt := attempt + 1;
    
    IF attempt >= max_attempts THEN
      RAISE EXCEPTION 'Could not generate unique order number after % attempts', max_attempts;
    END IF;
  END LOOP;
END;
$$;

-- Function to decrement product inventory
CREATE OR REPLACE FUNCTION public.decrement_product_inventory(p_product_id uuid, p_quantity integer)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_current_quantity INTEGER;
  v_reserved_quantity INTEGER;
  v_available_quantity INTEGER;
BEGIN
  SELECT quantity, COALESCE(reserved_quantity, 0)
  INTO v_current_quantity, v_reserved_quantity
  FROM public.inventory
  WHERE product_id = p_product_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Product not found in inventory';
  END IF;

  v_available_quantity := v_current_quantity - v_reserved_quantity;

  IF v_available_quantity < p_quantity THEN
    RAISE EXCEPTION 'Insufficient stock. Available: %, Requested: %', v_available_quantity, p_quantity;
  END IF;

  UPDATE public.inventory
  SET 
    quantity = quantity - p_quantity,
    updated_at = now()
  WHERE product_id = p_product_id;

  RETURN TRUE;
END;
$$;

-- Function to restore product inventory
CREATE OR REPLACE FUNCTION public.restore_product_inventory(p_product_id uuid, p_quantity integer)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE public.inventory
  SET 
    quantity = quantity + p_quantity,
    updated_at = now()
  WHERE product_id = p_product_id;

  RETURN TRUE;
END;
$$;

-- Function to count low stock products
CREATE OR REPLACE FUNCTION public.count_low_stock_products()
RETURNS integer
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COUNT(DISTINCT p.id)::INTEGER
  FROM products p
  INNER JOIN inventory i ON p.id = i.product_id
  WHERE p.parent_product_id IS NULL 
    AND p.deleted_at IS NULL
    AND p.is_active = true
    AND (i.quantity - COALESCE(i.reserved_quantity, 0)) > 0
    AND (i.quantity - COALESCE(i.reserved_quantity, 0)) <= COALESCE(i.low_stock_threshold, 10)
$$;

-- Function to count out of stock products
CREATE OR REPLACE FUNCTION public.count_out_of_stock_products()
RETURNS integer
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COUNT(DISTINCT p.id)::INTEGER
  FROM products p
  INNER JOIN inventory i ON p.id = i.product_id
  WHERE p.parent_product_id IS NULL 
    AND p.deleted_at IS NULL
    AND p.is_active = true
    AND (i.quantity - COALESCE(i.reserved_quantity, 0)) = 0
$$;

-- Function to capture product snapshot for orders
CREATE OR REPLACE FUNCTION public.capture_product_snapshot()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  SELECT jsonb_build_object(
    'name', p.name,
    'description', p.description,
    'brand_name', b.name,
    'sku', p.sku,
    'image_url', (
      SELECT pi.image_url 
      FROM product_images pi 
      WHERE pi.product_id = p.id 
        AND pi.is_primary = true 
      LIMIT 1
    )
  ) INTO NEW.product_snapshot
  FROM products p
  LEFT JOIN brands b ON b.id = p.brand_id
  WHERE p.id = NEW.product_id;
  
  RETURN NEW;
END;
$$;

-- Function to auto-set order number
CREATE OR REPLACE FUNCTION public.set_order_number()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.order_number IS NULL THEN
    NEW.order_number := generate_order_number();
  END IF;
  RETURN NEW;
END;
$$;

-- Function to handle new user profile creation
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (
    new.id,
    new.email,
    new.raw_user_meta_data->>'full_name'
  );
  RETURN new;
END;
$$;

-- Function to handle updated_at timestamp updates
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

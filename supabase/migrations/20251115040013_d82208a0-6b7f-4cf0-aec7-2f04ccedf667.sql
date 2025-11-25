-- Update order number generation function to use ORDER-TW-XX format
CREATE OR REPLACE FUNCTION public.generate_order_number()
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  new_order_number TEXT;
  counter INTEGER;
  max_attempts INTEGER := 100;
  attempt INTEGER := 0;
BEGIN
  LOOP
    -- Get the highest order number and increment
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
    
    -- Format as ORDER-TW-XX (padded to 2 digits minimum)
    new_order_number := 'ORDER-TW-' || LPAD(counter::TEXT, 2, '0');
    
    -- Check if this order number already exists
    IF NOT EXISTS (SELECT 1 FROM public.orders WHERE order_number = new_order_number) THEN
      RETURN new_order_number;
    END IF;
    
    attempt := attempt + 1;
    
    -- Prevent infinite loop
    IF attempt >= max_attempts THEN
      RAISE EXCEPTION 'Could not generate unique order number after % attempts', max_attempts;
    END IF;
  END LOOP;
END;
$$;
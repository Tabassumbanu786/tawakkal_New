
-- Drop existing restrictive policies on product_images
DROP POLICY IF EXISTS "Admins and super_admins can insert product images" ON product_images;
DROP POLICY IF EXISTS "Admins and super_admins can update product images" ON product_images;
DROP POLICY IF EXISTS "Admins and super_admins can delete product images" ON product_images;

-- Create new PERMISSIVE policies (default, not restrictive)
CREATE POLICY "Admins can insert product images"
ON product_images
FOR INSERT
TO authenticated
WITH CHECK (
  has_role(auth.uid(), 'admin'::app_role) OR 
  has_role(auth.uid(), 'super_admin'::app_role)
);

CREATE POLICY "Admins can update product images"
ON product_images
FOR UPDATE
TO authenticated
USING (
  has_role(auth.uid(), 'admin'::app_role) OR 
  has_role(auth.uid(), 'super_admin'::app_role)
)
WITH CHECK (
  has_role(auth.uid(), 'admin'::app_role) OR 
  has_role(auth.uid(), 'super_admin'::app_role)
);

CREATE POLICY "Admins can delete product images"
ON product_images
FOR DELETE
TO authenticated
USING (
  has_role(auth.uid(), 'admin'::app_role) OR 
  has_role(auth.uid(), 'super_admin'::app_role)
);

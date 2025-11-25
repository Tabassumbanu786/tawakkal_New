-- Add policy for admins and super_admins to view all order items
CREATE POLICY "Admins can view all order items" 
ON public.order_items
FOR SELECT 
USING (
  has_role(auth.uid(), 'admin'::app_role) 
  OR has_role(auth.uid(), 'super_admin'::app_role)
);
-- Allow admins to view all customer addresses in the admin panel
CREATE POLICY "Admins can view all addresses"
ON public.addresses
FOR SELECT
USING (
  has_role_or_higher(auth.uid(), 'admin'::app_role)
);

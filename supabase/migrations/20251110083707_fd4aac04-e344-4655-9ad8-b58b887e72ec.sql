-- Create table for role-based module permissions
CREATE TABLE IF NOT EXISTS public.role_module_permissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  role app_role NOT NULL,
  module_name text NOT NULL,
  is_visible boolean NOT NULL DEFAULT true,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now(),
  UNIQUE(role, module_name)
);

-- Enable RLS
ALTER TABLE public.role_module_permissions ENABLE ROW LEVEL SECURITY;

-- Super admin can manage all permissions
CREATE POLICY "Super admins can manage module permissions"
ON public.role_module_permissions
FOR ALL
TO authenticated
USING (has_role(auth.uid(), 'super_admin'::app_role));

-- Everyone can read module permissions
CREATE POLICY "Anyone can read module permissions"
ON public.role_module_permissions
FOR SELECT
TO authenticated
USING (true);

-- Insert default permissions for admin role
INSERT INTO public.role_module_permissions (role, module_name, is_visible) VALUES
('admin'::app_role, 'dashboard', true),
('admin'::app_role, 'products', true),
('admin'::app_role, 'brands', true),
('admin'::app_role, 'categories', true),
('admin'::app_role, 'orders', true),
('admin'::app_role, 'customers', false), -- Hidden by default as per user request
('admin'::app_role, 'coupons', true),
('admin'::app_role, 'shipping', true),
('admin'::app_role, 'payment_providers', true),
('admin'::app_role, 'cod_settings', true),
('admin'::app_role, 'cms', true),
('admin'::app_role, 'google_reviews', true),
('admin'::app_role, 'contact_messages', true),
('admin'::app_role, 'csv_import', true),
('admin'::app_role, 'image_migration', true)
ON CONFLICT (role, module_name) DO NOTHING;

-- Insert default permissions for agent role
INSERT INTO public.role_module_permissions (role, module_name, is_visible) VALUES
('agent'::app_role, 'dashboard', false),
('agent'::app_role, 'products', false),
('agent'::app_role, 'brands', false),
('agent'::app_role, 'categories', false),
('agent'::app_role, 'orders', true),
('agent'::app_role, 'customers', true),
('agent'::app_role, 'coupons', false),
('agent'::app_role, 'shipping', false),
('agent'::app_role, 'payment_providers', false),
('agent'::app_role, 'cod_settings', false),
('agent'::app_role, 'cms', false),
('agent'::app_role, 'google_reviews', false),
('agent'::app_role, 'contact_messages', true),
('agent'::app_role, 'csv_import', false),
('agent'::app_role, 'image_migration', false)
ON CONFLICT (role, module_name) DO NOTHING;

-- Create trigger for updated_at
CREATE TRIGGER update_role_module_permissions_updated_at
BEFORE UPDATE ON public.role_module_permissions
FOR EACH ROW
EXECUTE FUNCTION public.handle_updated_at();
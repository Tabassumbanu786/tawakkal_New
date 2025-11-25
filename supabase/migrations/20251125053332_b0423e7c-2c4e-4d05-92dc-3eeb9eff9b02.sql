-- Create user_id_mapping table for migration tracking
CREATE TABLE IF NOT EXISTS public.user_id_mapping (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  old_user_id UUID NOT NULL,
  old_email TEXT NOT NULL UNIQUE,
  new_user_id UUID,
  migrated_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.user_id_mapping ENABLE ROW LEVEL SECURITY;

-- Allow admins to manage mapping
CREATE POLICY "Admins can manage user mapping"
  ON public.user_id_mapping
  FOR ALL
  USING (has_role(auth.uid(), 'admin'::app_role));

-- Allow service role to insert/update during migration
CREATE POLICY "Service role can manage user mapping"
  ON public.user_id_mapping
  FOR ALL
  USING (true);

-- Create index for faster email lookups
CREATE INDEX idx_user_id_mapping_email ON public.user_id_mapping(old_email);
CREATE INDEX idx_user_id_mapping_old_user_id ON public.user_id_mapping(old_user_id);
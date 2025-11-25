-- Create table for Google Reviews settings
CREATE TABLE IF NOT EXISTS public.google_reviews_settings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  place_id TEXT NOT NULL,
  reviews_to_show INTEGER DEFAULT 5,
  min_rating INTEGER DEFAULT 4,
  auto_refresh_enabled BOOLEAN DEFAULT true,
  last_fetched_at TIMESTAMP WITH TIME ZONE,
  google_reviews_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create table for cached Google Reviews
CREATE TABLE IF NOT EXISTS public.google_reviews_cache (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  google_review_id TEXT NOT NULL UNIQUE,
  author_name TEXT NOT NULL,
  author_photo_url TEXT,
  rating INTEGER NOT NULL,
  text TEXT,
  time INTEGER NOT NULL,
  relative_time_description TEXT,
  is_hidden BOOLEAN DEFAULT false,
  is_pinned BOOLEAN DEFAULT false,
  pin_order INTEGER,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.google_reviews_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.google_reviews_cache ENABLE ROW LEVEL SECURITY;

-- Create policies for google_reviews_settings
CREATE POLICY "Anyone can view Google reviews settings"
ON public.google_reviews_settings
FOR SELECT
USING (true);

CREATE POLICY "Only admins can update Google reviews settings"
ON public.google_reviews_settings
FOR ALL
USING (
  EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = auth.uid() AND role = 'admin'
  )
);

-- Create policies for google_reviews_cache
CREATE POLICY "Anyone can view non-hidden Google reviews"
ON public.google_reviews_cache
FOR SELECT
USING (is_hidden = false OR auth.uid() IN (
  SELECT user_id FROM public.user_roles WHERE role = 'admin'
));

CREATE POLICY "Only admins can manage Google reviews cache"
ON public.google_reviews_cache
FOR ALL
USING (
  EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = auth.uid() AND role = 'admin'
  )
);

-- Add triggers for updated_at
CREATE TRIGGER update_google_reviews_settings_updated_at
BEFORE UPDATE ON public.google_reviews_settings
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_google_reviews_cache_updated_at
BEFORE UPDATE ON public.google_reviews_cache
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Create indexes for better performance
CREATE INDEX idx_google_reviews_cache_rating ON public.google_reviews_cache(rating);
CREATE INDEX idx_google_reviews_cache_is_hidden ON public.google_reviews_cache(is_hidden);
CREATE INDEX idx_google_reviews_cache_is_pinned ON public.google_reviews_cache(is_pinned);
CREATE INDEX idx_google_reviews_cache_time ON public.google_reviews_cache(time DESC);

-- Insert default settings row
INSERT INTO public.google_reviews_settings (place_id, reviews_to_show, min_rating)
VALUES ('', 5, 4)
ON CONFLICT DO NOTHING;
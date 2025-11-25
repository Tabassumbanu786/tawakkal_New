-- Create contact_messages table
CREATE TABLE public.contact_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  order_id TEXT,
  product_id TEXT,
  preferred_contact_method TEXT DEFAULT 'email',
  attachment_url TEXT,
  attachment_name TEXT,
  status TEXT DEFAULT 'new' CHECK (status IN ('new', 'read', 'responded')),
  admin_notes TEXT,
  ip_address TEXT,
  user_agent TEXT,
  gdpr_consent BOOLEAN DEFAULT false,
  is_archived BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Admins can view all contact messages"
  ON public.contact_messages
  FOR SELECT
  USING (has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update contact messages"
  ON public.contact_messages
  FOR UPDATE
  USING (has_role(auth.uid(), 'admin'));

CREATE POLICY "Anyone can insert contact messages"
  ON public.contact_messages
  FOR INSERT
  WITH CHECK (true);

-- Create storage bucket for contact attachments
INSERT INTO storage.buckets (id, name, public)
VALUES ('contact-attachments', 'contact-attachments', false)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for attachments
CREATE POLICY "Anyone can upload contact attachments"
  ON storage.objects
  FOR INSERT
  WITH CHECK (bucket_id = 'contact-attachments');

CREATE POLICY "Admins can view contact attachments"
  ON storage.objects
  FOR SELECT
  USING (bucket_id = 'contact-attachments' AND has_role(auth.uid(), 'admin'));

-- Add trigger for updated_at
CREATE TRIGGER update_contact_messages_updated_at
  BEFORE UPDATE ON public.contact_messages
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- Insert default About Us CMS page
INSERT INTO public.cms_pages (page_key, title, meta_title, meta_description, content, is_active)
VALUES (
  'about-us',
  'About Us',
  'About Us - Luxury Watches & Timepieces',
  'Discover our story, mission, and commitment to providing authentic luxury watches with unmatched service.',
  '{"hero":{"title":"Crafting Time, Defining Elegance","subtitle":"Your trusted destination for authentic luxury timepieces since our founding","backgroundImage":""},"mission":{"title":"Our Mission & Vision","content":"We are committed to providing our customers with authentic luxury watches and exceptional service. Our vision is to be the most trusted name in luxury timepieces."},"story":{"title":"Our Story","content":"Founded with a passion for horology, we have grown to become a premier destination for watch enthusiasts worldwide."},"team":[],"trust":{"title":"Our Guarantees","points":["100% Authentic Watches","2-Year Warranty","30-Day Returns","Secure Payments"]},"press":[],"cta":{"title":"Explore Our Collection","subtitle":"Discover timepieces that define your style","buttonText":"View Collection","buttonLink":"/mens-watches"}}',
  true
)
ON CONFLICT (page_key) DO NOTHING;

-- Insert Contact Us CMS page for editable contact info
INSERT INTO public.cms_pages (page_key, title, meta_title, meta_description, content, is_active)
VALUES (
  'contact-us',
  'Contact Us',
  'Contact Us - Get in Touch',
  'Have questions? Contact our team for assistance with orders, products, or general inquiries.',
  '{"contactInfo":{"phone":"+91 7277867866","email":"contact@tawakkalwatches.com","address":"159/161 Plot No.161 Princess Building Near Cafe Almas I.R Road Mumbai -400 003.","hours":"Monday - Friday: 9AM - 6PM EST\nSaturday: 10AM - 4PM EST\nSunday: Closed"},"mapEmbed":"https://www.google.com/maps/embed?pb=...","adminEmail":"admin@luxurywatches.com"}',
  true
)
ON CONFLICT (page_key) DO NOTHING;
-- Add foreign key constraint from orders.user_id to profiles.id
-- This allows PostgREST to join orders with profiles
ALTER TABLE public.orders
ADD CONSTRAINT orders_user_id_profiles_fkey 
FOREIGN KEY (user_id) 
REFERENCES public.profiles(id) 
ON DELETE SET NULL;
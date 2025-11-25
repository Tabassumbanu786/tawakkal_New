-- Update addresses table to support more address types
ALTER TABLE public.addresses 
DROP CONSTRAINT addresses_address_type_check;

ALTER TABLE public.addresses 
ADD CONSTRAINT addresses_address_type_check 
CHECK (address_type IN ('home', 'work', 'other', 'shipping', 'billing'));
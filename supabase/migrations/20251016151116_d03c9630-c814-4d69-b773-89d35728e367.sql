-- Create transactions table for PhonePe payment tracking
CREATE TABLE IF NOT EXISTS public.transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid REFERENCES public.orders(id) ON DELETE CASCADE NOT NULL,
  transaction_id text NOT NULL UNIQUE,
  phonepe_transaction_id text,
  amount numeric NOT NULL,
  status text NOT NULL DEFAULT 'PENDING',
  payment_instrument jsonb,
  response_data jsonb,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now(),
  CONSTRAINT status_check CHECK (status IN ('PENDING', 'SUCCESS', 'FAILED', 'EXPIRED'))
);

-- Add PhonePe specific columns to orders table
ALTER TABLE public.orders
ADD COLUMN IF NOT EXISTS phonepe_transaction_id text,
ADD COLUMN IF NOT EXISTS advance_amount numeric DEFAULT 0,
ADD COLUMN IF NOT EXISTS cod_amount numeric DEFAULT 0;

-- Enable RLS on transactions
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;

-- Policy: Users can view their own transactions
CREATE POLICY "Users can view own transactions"
ON public.transactions
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.orders
    WHERE orders.id = transactions.order_id
    AND orders.user_id = auth.uid()
  )
);

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_transactions_order_id ON public.transactions(order_id);
CREATE INDEX IF NOT EXISTS idx_transactions_transaction_id ON public.transactions(transaction_id);
CREATE INDEX IF NOT EXISTS idx_orders_phonepe_transaction_id ON public.orders(phonepe_transaction_id);

-- Add trigger for updated_at on transactions
CREATE TRIGGER update_transactions_updated_at
BEFORE UPDATE ON public.transactions
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();
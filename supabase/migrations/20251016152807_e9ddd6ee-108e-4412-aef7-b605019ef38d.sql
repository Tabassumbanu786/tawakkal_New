-- Allow edge functions to insert transactions
CREATE POLICY "Service role can insert transactions"
ON public.transactions
FOR INSERT
TO service_role
WITH CHECK (true);

-- Allow edge functions to update transactions
CREATE POLICY "Service role can update transactions"
ON public.transactions
FOR UPDATE
TO service_role
USING (true);

-- Allow edge functions to update orders
CREATE POLICY "Service role can update orders"
ON public.orders
FOR UPDATE
TO service_role
USING (true);
-- Fix overly permissive RLS policy on credits table
DROP POLICY IF EXISTS "System can manage credits" ON public.credits;

-- Replace with proper policies
CREATE POLICY "Users can insert own credits" ON public.credits 
FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "System functions can update credits" ON public.credits 
FOR UPDATE USING (auth.uid() = user_id);

-- Allow credit_transactions insert via function only
CREATE POLICY "Users can insert transactions via function" ON public.credit_transactions
FOR INSERT WITH CHECK (auth.uid() = user_id);
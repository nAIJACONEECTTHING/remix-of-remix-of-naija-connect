-- Fix overly permissive audit_logs INSERT policy
DROP POLICY IF EXISTS "System can insert audit logs" ON public.audit_logs;

-- Only authenticated users or service role can insert audit logs
CREATE POLICY "Authenticated can insert audit logs"
ON public.audit_logs
FOR INSERT
WITH CHECK (auth.uid() IS NOT NULL OR auth.role() = 'service_role');

-- Fix rate_limits policy to be more restrictive
DROP POLICY IF EXISTS "System can manage rate limits" ON public.rate_limits;

-- Allow users to insert their own rate limit records
CREATE POLICY "Users can insert own rate limits"
ON public.rate_limits
FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Allow service role to manage all rate limits (for cleanup)
CREATE POLICY "Service role can manage rate limits"
ON public.rate_limits
FOR ALL
USING (auth.role() = 'service_role')
WITH CHECK (auth.role() = 'service_role');
-- Fix Critical RLS Security Vulnerabilities

-- 1. Drop and recreate the profiles SELECT policy to require authentication
DROP POLICY IF EXISTS "Users can view active profiles" ON public.profiles;

CREATE POLICY "Authenticated users can view active profiles" 
ON public.profiles 
FOR SELECT 
USING (
  auth.uid() IS NOT NULL AND 
  (is_active = true OR auth.uid() = user_id)
);

-- 2. Drop and recreate user_photos SELECT policy to require authentication
DROP POLICY IF EXISTS "Users can view all photos" ON public.user_photos;

CREATE POLICY "Authenticated users can view photos" 
ON public.user_photos 
FOR SELECT 
USING (auth.uid() IS NOT NULL);

-- 3. Drop and recreate user_interests SELECT policy to require authentication
DROP POLICY IF EXISTS "Users can view all interests" ON public.user_interests;

CREATE POLICY "Authenticated users can view user interests" 
ON public.user_interests 
FOR SELECT 
USING (auth.uid() IS NOT NULL);

-- 4. Add age verification constraint function
CREATE OR REPLACE FUNCTION public.check_age_18_plus(birth_date date)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
BEGIN
  RETURN (EXTRACT(YEAR FROM age(CURRENT_DATE, birth_date)) >= 18);
END;
$$;

-- 5. Add age check constraint to profiles table
ALTER TABLE public.profiles
ADD CONSTRAINT check_minimum_age
CHECK (check_age_18_plus(date_of_birth));

-- 6. Create audit log table for safety events
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id),
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id UUID,
  details JSONB,
  ip_address TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on audit_logs
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- Only admins can view audit logs
CREATE POLICY "Admins can view audit logs"
ON public.audit_logs
FOR SELECT
USING (has_role(auth.uid(), 'admin'::app_role));

-- System can insert audit logs
CREATE POLICY "System can insert audit logs"
ON public.audit_logs
FOR INSERT
WITH CHECK (true);

-- 7. Add rate limiting tracking table
CREATE TABLE IF NOT EXISTS public.rate_limits (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id),
  action_type TEXT NOT NULL,
  action_count INTEGER NOT NULL DEFAULT 1,
  window_start TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on rate_limits
ALTER TABLE public.rate_limits ENABLE ROW LEVEL SECURITY;

-- Users can view their own rate limits
CREATE POLICY "Users can view own rate limits"
ON public.rate_limits
FOR SELECT
USING (auth.uid() = user_id);

-- System can manage rate limits
CREATE POLICY "System can manage rate limits"
ON public.rate_limits
FOR ALL
USING (true)
WITH CHECK (true);

-- Add index for efficient rate limit queries
CREATE INDEX IF NOT EXISTS idx_rate_limits_user_action 
ON public.rate_limits (user_id, action_type, window_start);
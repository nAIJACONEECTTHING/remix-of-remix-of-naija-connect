
CREATE TABLE public.bug_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  description TEXT NOT NULL,
  page_url TEXT,
  severity TEXT DEFAULT 'medium',
  status TEXT DEFAULT 'open',
  created_at TIMESTAMPTZ DEFAULT now()
);
ALTER TABLE public.bug_reports ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can submit bugs" ON public.bug_reports FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can view own bugs" ON public.bug_reports FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Admins can view all bugs" ON public.bug_reports FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can update bugs" ON public.bug_reports FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin'));

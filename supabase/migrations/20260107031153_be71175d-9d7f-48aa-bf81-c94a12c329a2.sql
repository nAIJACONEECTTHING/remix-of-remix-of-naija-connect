-- =============================================
-- LINKUP & CONNECT - COMPLETE BACKEND SCHEMA
-- =============================================

-- 1. CREDITS SYSTEM
-- =============================================
CREATE TABLE public.credits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users NOT NULL UNIQUE,
  balance INTEGER DEFAULT 0 CHECK (balance >= 0),
  lifetime_earned INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE public.credit_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users NOT NULL,
  amount INTEGER NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('purchase', 'earned', 'spent', 'gift_received', 'gift_sent', 'refund')),
  description TEXT,
  reference_id UUID,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 2. LIVE STREAMING
-- =============================================
CREATE TABLE public.live_streams (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  host_id UUID REFERENCES auth.users NOT NULL,
  title TEXT,
  status TEXT DEFAULT 'live' CHECK (status IN ('scheduled', 'live', 'ended')),
  viewer_count INTEGER DEFAULT 0,
  total_gifts_received INTEGER DEFAULT 0,
  stream_key TEXT,
  started_at TIMESTAMPTZ DEFAULT now(),
  ended_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE public.stream_viewers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  stream_id UUID REFERENCES public.live_streams ON DELETE CASCADE NOT NULL,
  viewer_id UUID REFERENCES auth.users NOT NULL,
  joined_at TIMESTAMPTZ DEFAULT now(),
  left_at TIMESTAMPTZ,
  UNIQUE(stream_id, viewer_id)
);

CREATE TABLE public.stream_gifts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  stream_id UUID REFERENCES public.live_streams ON DELETE CASCADE NOT NULL,
  sender_id UUID REFERENCES auth.users NOT NULL,
  gift_type TEXT NOT NULL,
  credit_value INTEGER NOT NULL CHECK (credit_value > 0),
  message TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 3. STATUS/STORIES
-- =============================================
CREATE TABLE public.user_statuses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users NOT NULL,
  content_type TEXT NOT NULL CHECK (content_type IN ('text', 'photo', 'video', 'audio')),
  content_url TEXT,
  text_content TEXT,
  background_color TEXT,
  view_count INTEGER DEFAULT 0,
  expires_at TIMESTAMPTZ DEFAULT (now() + interval '24 hours'),
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE public.status_views (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  status_id UUID REFERENCES public.user_statuses ON DELETE CASCADE NOT NULL,
  viewer_id UUID REFERENCES auth.users NOT NULL,
  viewed_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(status_id, viewer_id)
);

-- 4. GROUP CHAT
-- =============================================
CREATE TABLE public.group_chats (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  photo_url TEXT,
  created_by UUID REFERENCES auth.users NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE public.group_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  group_id UUID REFERENCES public.group_chats ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users NOT NULL,
  role TEXT DEFAULT 'member' CHECK (role IN ('admin', 'moderator', 'member')),
  joined_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(group_id, user_id)
);

CREATE TABLE public.group_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  group_id UUID REFERENCES public.group_chats ON DELETE CASCADE NOT NULL,
  sender_id UUID REFERENCES auth.users NOT NULL,
  content TEXT,
  content_type TEXT DEFAULT 'text' CHECK (content_type IN ('text', 'image', 'video', 'voice', 'location')),
  media_url TEXT,
  is_one_time_view BOOLEAN DEFAULT false,
  viewed_by UUID[] DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 5. ENHANCED MESSAGES (add columns to existing)
-- =============================================
ALTER TABLE public.messages ADD COLUMN IF NOT EXISTS content_type TEXT DEFAULT 'text';
ALTER TABLE public.messages ADD COLUMN IF NOT EXISTS media_url TEXT;
ALTER TABLE public.messages ADD COLUMN IF NOT EXISTS is_one_time_view BOOLEAN DEFAULT false;
ALTER TABLE public.messages ADD COLUMN IF NOT EXISTS one_time_viewed BOOLEAN DEFAULT false;
ALTER TABLE public.messages ADD COLUMN IF NOT EXISTS voice_duration_seconds INTEGER;

-- 6. CALL LOGS
-- =============================================
CREATE TABLE public.call_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  match_id UUID REFERENCES public.matches ON DELETE SET NULL,
  caller_id UUID REFERENCES auth.users NOT NULL,
  receiver_id UUID REFERENCES auth.users NOT NULL,
  call_type TEXT NOT NULL CHECK (call_type IN ('voice', 'video')),
  status TEXT NOT NULL CHECK (status IN ('ringing', 'answered', 'missed', 'declined', 'ended')),
  started_at TIMESTAMPTZ DEFAULT now(),
  answered_at TIMESTAMPTZ,
  ended_at TIMESTAMPTZ,
  duration_seconds INTEGER
);

-- 7. LOCATION SHARING
-- =============================================
CREATE TABLE public.shared_locations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_id UUID REFERENCES auth.users NOT NULL,
  recipient_id UUID REFERENCES auth.users NOT NULL,
  match_id UUID REFERENCES public.matches ON DELETE SET NULL,
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  is_live BOOLEAN DEFAULT false,
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 8. TOP PICKS
-- =============================================
CREATE TABLE public.top_picks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users NOT NULL,
  picked_user_id UUID REFERENCES auth.users NOT NULL,
  pick_date DATE DEFAULT CURRENT_DATE,
  is_viewed BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id, picked_user_id, pick_date)
);

-- 9. DOUBLE DATE
-- =============================================
CREATE TABLE public.double_dates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  creator_id UUID REFERENCES auth.users NOT NULL,
  partner_id UUID REFERENCES auth.users,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'active', 'matched', 'expired')),
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 10. EARNINGS SYSTEM
-- =============================================
CREATE TABLE public.earnings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users NOT NULL,
  amount_cents INTEGER NOT NULL CHECK (amount_cents > 0),
  currency TEXT DEFAULT 'USD',
  source TEXT NOT NULL CHECK (source IN ('gift_received', 'like_bonus', 'view_bonus', 'referral')),
  reference_id UUID,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'available', 'withdrawn')),
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE public.withdrawal_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users NOT NULL,
  amount_cents INTEGER NOT NULL CHECK (amount_cents >= 1000),
  currency TEXT DEFAULT 'USD',
  payment_method TEXT NOT NULL CHECK (payment_method IN ('bank_transfer', 'paystack', 'paypal')),
  payment_details JSONB,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'failed')),
  processed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 11. PROFILE VIEWS
-- =============================================
CREATE TABLE public.profile_views (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID REFERENCES auth.users NOT NULL,
  viewer_id UUID REFERENCES auth.users NOT NULL,
  viewed_at TIMESTAMPTZ DEFAULT now()
);

-- =============================================
-- ENABLE RLS ON ALL TABLES
-- =============================================
ALTER TABLE public.credits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.credit_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.live_streams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stream_viewers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stream_gifts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_statuses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.status_views ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.group_chats ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.group_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.group_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.call_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shared_locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.top_picks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.double_dates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.earnings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.withdrawal_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profile_views ENABLE ROW LEVEL SECURITY;

-- =============================================
-- RLS POLICIES
-- =============================================

-- Credits policies
CREATE POLICY "Users can view own credits" ON public.credits FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "System can manage credits" ON public.credits FOR ALL USING (true);

-- Credit transactions policies
CREATE POLICY "Users can view own transactions" ON public.credit_transactions FOR SELECT USING (auth.uid() = user_id);

-- Live streams policies
CREATE POLICY "Anyone can view live streams" ON public.live_streams FOR SELECT USING (status = 'live' OR host_id = auth.uid());
CREATE POLICY "Users can create own streams" ON public.live_streams FOR INSERT WITH CHECK (auth.uid() = host_id);
CREATE POLICY "Hosts can update own streams" ON public.live_streams FOR UPDATE USING (auth.uid() = host_id);

-- Stream viewers policies
CREATE POLICY "Viewers visible to host" ON public.stream_viewers FOR SELECT USING (
  viewer_id = auth.uid() OR 
  EXISTS (SELECT 1 FROM public.live_streams WHERE id = stream_id AND host_id = auth.uid())
);
CREATE POLICY "Users can join streams" ON public.stream_viewers FOR INSERT WITH CHECK (auth.uid() = viewer_id);
CREATE POLICY "Users can leave streams" ON public.stream_viewers FOR UPDATE USING (auth.uid() = viewer_id);

-- Stream gifts policies
CREATE POLICY "Gifts visible to sender and host" ON public.stream_gifts FOR SELECT USING (
  sender_id = auth.uid() OR 
  EXISTS (SELECT 1 FROM public.live_streams WHERE id = stream_id AND host_id = auth.uid())
);
CREATE POLICY "Users can send gifts" ON public.stream_gifts FOR INSERT WITH CHECK (auth.uid() = sender_id);

-- User statuses policies
CREATE POLICY "Active statuses are public" ON public.user_statuses FOR SELECT USING (expires_at > now() OR user_id = auth.uid());
CREATE POLICY "Users can create own statuses" ON public.user_statuses FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete own statuses" ON public.user_statuses FOR DELETE USING (auth.uid() = user_id);

-- Status views policies
CREATE POLICY "Status owners can see views" ON public.status_views FOR SELECT USING (
  viewer_id = auth.uid() OR 
  EXISTS (SELECT 1 FROM public.user_statuses WHERE id = status_id AND user_id = auth.uid())
);
CREATE POLICY "Users can record views" ON public.status_views FOR INSERT WITH CHECK (auth.uid() = viewer_id);

-- Group chats policies
CREATE POLICY "Members can view groups" ON public.group_chats FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.group_members WHERE group_id = id AND user_id = auth.uid())
);
CREATE POLICY "Users can create groups" ON public.group_chats FOR INSERT WITH CHECK (auth.uid() = created_by);
CREATE POLICY "Admins can update groups" ON public.group_chats FOR UPDATE USING (
  EXISTS (SELECT 1 FROM public.group_members WHERE group_id = id AND user_id = auth.uid() AND role = 'admin')
);

-- Group members policies
CREATE POLICY "Members can view group members" ON public.group_members FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.group_members gm WHERE gm.group_id = group_id AND gm.user_id = auth.uid())
);
CREATE POLICY "Admins can add members" ON public.group_members FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM public.group_members WHERE group_id = group_members.group_id AND user_id = auth.uid() AND role IN ('admin', 'moderator'))
  OR EXISTS (SELECT 1 FROM public.group_chats WHERE id = group_members.group_id AND created_by = auth.uid())
);

-- Group messages policies
CREATE POLICY "Members can view group messages" ON public.group_messages FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.group_members WHERE group_id = group_messages.group_id AND user_id = auth.uid())
);
CREATE POLICY "Members can send group messages" ON public.group_messages FOR INSERT WITH CHECK (
  auth.uid() = sender_id AND
  EXISTS (SELECT 1 FROM public.group_members WHERE group_id = group_messages.group_id AND user_id = auth.uid())
);

-- Call logs policies
CREATE POLICY "Participants can view call logs" ON public.call_logs FOR SELECT USING (caller_id = auth.uid() OR receiver_id = auth.uid());
CREATE POLICY "Users can create call logs" ON public.call_logs FOR INSERT WITH CHECK (auth.uid() = caller_id);
CREATE POLICY "Participants can update call logs" ON public.call_logs FOR UPDATE USING (caller_id = auth.uid() OR receiver_id = auth.uid());

-- Shared locations policies
CREATE POLICY "Participants can view locations" ON public.shared_locations FOR SELECT USING (sender_id = auth.uid() OR recipient_id = auth.uid());
CREATE POLICY "Users can share location" ON public.shared_locations FOR INSERT WITH CHECK (auth.uid() = sender_id);
CREATE POLICY "Senders can update location" ON public.shared_locations FOR UPDATE USING (auth.uid() = sender_id);
CREATE POLICY "Senders can delete location" ON public.shared_locations FOR DELETE USING (auth.uid() = sender_id);

-- Top picks policies
CREATE POLICY "Users can view own top picks" ON public.top_picks FOR SELECT USING (auth.uid() = user_id);

-- Double dates policies
CREATE POLICY "Participants can view double dates" ON public.double_dates FOR SELECT USING (creator_id = auth.uid() OR partner_id = auth.uid());
CREATE POLICY "Users can create double dates" ON public.double_dates FOR INSERT WITH CHECK (auth.uid() = creator_id);
CREATE POLICY "Participants can update double dates" ON public.double_dates FOR UPDATE USING (creator_id = auth.uid() OR partner_id = auth.uid());

-- Earnings policies
CREATE POLICY "Users can view own earnings" ON public.earnings FOR SELECT USING (auth.uid() = user_id);

-- Withdrawal requests policies
CREATE POLICY "Users can view own withdrawals" ON public.withdrawal_requests FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create withdrawals" ON public.withdrawal_requests FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Profile views policies
CREATE POLICY "Profile owners can view who viewed" ON public.profile_views FOR SELECT USING (profile_id = auth.uid() OR viewer_id = auth.uid());
CREATE POLICY "Users can record profile views" ON public.profile_views FOR INSERT WITH CHECK (auth.uid() = viewer_id);

-- =============================================
-- DATABASE FUNCTIONS
-- =============================================

-- Add credits function
CREATE OR REPLACE FUNCTION public.add_credits(
  _user_id UUID,
  _amount INTEGER,
  _type TEXT,
  _description TEXT DEFAULT NULL,
  _reference_id UUID DEFAULT NULL
) RETURNS INTEGER
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  new_balance INTEGER;
BEGIN
  INSERT INTO credits (user_id, balance, lifetime_earned)
  VALUES (_user_id, _amount, CASE WHEN _type IN ('purchase', 'earned', 'gift_received') THEN _amount ELSE 0 END)
  ON CONFLICT (user_id) DO UPDATE
  SET balance = credits.balance + _amount,
      lifetime_earned = credits.lifetime_earned + CASE WHEN _type IN ('purchase', 'earned', 'gift_received') THEN _amount ELSE 0 END,
      updated_at = now()
  RETURNING balance INTO new_balance;

  INSERT INTO credit_transactions (user_id, amount, type, description, reference_id)
  VALUES (_user_id, _amount, _type, _description, _reference_id);

  RETURN new_balance;
END;
$$;

-- Spend credits function
CREATE OR REPLACE FUNCTION public.spend_credits(
  _user_id UUID,
  _amount INTEGER,
  _description TEXT,
  _reference_id UUID DEFAULT NULL
) RETURNS BOOLEAN
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  current_balance INTEGER;
BEGIN
  SELECT balance INTO current_balance FROM credits WHERE user_id = _user_id;
  
  IF current_balance IS NULL OR current_balance < _amount THEN
    RETURN FALSE;
  END IF;

  UPDATE credits SET balance = balance - _amount, updated_at = now() WHERE user_id = _user_id;
  
  INSERT INTO credit_transactions (user_id, amount, type, description, reference_id)
  VALUES (_user_id, -_amount, 'spent', _description, _reference_id);
  
  RETURN TRUE;
END;
$$;

-- Process stream gift trigger
CREATE OR REPLACE FUNCTION public.process_stream_gift()
RETURNS TRIGGER
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  host_user_id UUID;
  earning_amount INTEGER;
BEGIN
  SELECT host_id INTO host_user_id FROM live_streams WHERE id = NEW.stream_id;
  
  -- Creator gets 70% of gift value
  earning_amount := FLOOR(NEW.credit_value * 0.70);
  
  INSERT INTO earnings (user_id, amount_cents, source, reference_id)
  VALUES (host_user_id, earning_amount, 'gift_received', NEW.id);
  
  UPDATE live_streams SET total_gifts_received = total_gifts_received + NEW.credit_value
  WHERE id = NEW.stream_id;
  
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_stream_gift_received
AFTER INSERT ON public.stream_gifts
FOR EACH ROW EXECUTE FUNCTION public.process_stream_gift();

-- Update status view count trigger
CREATE OR REPLACE FUNCTION public.increment_status_view()
RETURNS TRIGGER
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE user_statuses SET view_count = view_count + 1 WHERE id = NEW.status_id;
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_status_view
AFTER INSERT ON public.status_views
FOR EACH ROW EXECUTE FUNCTION public.increment_status_view();

-- =============================================
-- ENABLE REALTIME
-- =============================================
ALTER PUBLICATION supabase_realtime ADD TABLE public.group_messages;
ALTER PUBLICATION supabase_realtime ADD TABLE public.live_streams;
ALTER PUBLICATION supabase_realtime ADD TABLE public.stream_gifts;
ALTER PUBLICATION supabase_realtime ADD TABLE public.user_statuses;
ALTER PUBLICATION supabase_realtime ADD TABLE public.call_logs;

-- Set replica identity for realtime
ALTER TABLE public.group_messages REPLICA IDENTITY FULL;
ALTER TABLE public.live_streams REPLICA IDENTITY FULL;
ALTER TABLE public.stream_gifts REPLICA IDENTITY FULL;
ALTER TABLE public.call_logs REPLICA IDENTITY FULL;

-- =============================================
-- INDEXES FOR PERFORMANCE
-- =============================================
CREATE INDEX idx_credits_user ON public.credits(user_id);
CREATE INDEX idx_credit_transactions_user ON public.credit_transactions(user_id);
CREATE INDEX idx_live_streams_status ON public.live_streams(status);
CREATE INDEX idx_live_streams_host ON public.live_streams(host_id);
CREATE INDEX idx_user_statuses_user ON public.user_statuses(user_id);
CREATE INDEX idx_user_statuses_expires ON public.user_statuses(expires_at);
CREATE INDEX idx_group_messages_group ON public.group_messages(group_id);
CREATE INDEX idx_group_members_user ON public.group_members(user_id);
CREATE INDEX idx_top_picks_user_date ON public.top_picks(user_id, pick_date);
CREATE INDEX idx_earnings_user ON public.earnings(user_id);
CREATE INDEX idx_profile_views_profile ON public.profile_views(profile_id);
CREATE INDEX idx_call_logs_participants ON public.call_logs(caller_id, receiver_id);
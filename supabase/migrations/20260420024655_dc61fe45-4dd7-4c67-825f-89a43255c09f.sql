
-- Fix broken RLS policies on group_chats and group_members
-- The existing policies have self-reference bugs (group_members.group_id = group_members.id)
-- which make them either always-true or always-false in unintended ways.

-- 1. group_chats: drop broken policies, add correct ones
DROP POLICY IF EXISTS "Members can view groups" ON public.group_chats;
DROP POLICY IF EXISTS "Admins can update groups" ON public.group_chats;

-- Anyone authenticated can browse active groups (group discovery)
CREATE POLICY "Authenticated can view active groups"
ON public.group_chats
FOR SELECT
TO authenticated
USING (is_active = true OR created_by = auth.uid());

-- Creator can update their own group
CREATE POLICY "Creator can update group"
ON public.group_chats
FOR UPDATE
TO authenticated
USING (created_by = auth.uid());

-- 2. group_members: drop broken policies, add correct ones
DROP POLICY IF EXISTS "Members can view group members" ON public.group_members;
DROP POLICY IF EXISTS "Admins can add members" ON public.group_members;

-- Security-definer helper to avoid recursive RLS on group_members
CREATE OR REPLACE FUNCTION public.is_group_member(_group_id uuid, _user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.group_members
    WHERE group_id = _group_id AND user_id = _user_id
  );
$$;

-- Members of a group can see the member list
CREATE POLICY "Members can view group members"
ON public.group_members
FOR SELECT
TO authenticated
USING (public.is_group_member(group_id, auth.uid()));

-- Anyone can join a group (insert their own membership)
CREATE POLICY "Users can join groups"
ON public.group_members
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

-- Members can leave (delete own membership)
CREATE POLICY "Users can leave groups"
ON public.group_members
FOR DELETE
TO authenticated
USING (auth.uid() = user_id);

-- 3. group_messages: also fix any reference issues by ensuring they use the helper
DROP POLICY IF EXISTS "Members can view group messages" ON public.group_messages;
DROP POLICY IF EXISTS "Members can send group messages" ON public.group_messages;

CREATE POLICY "Members can view group messages"
ON public.group_messages
FOR SELECT
TO authenticated
USING (public.is_group_member(group_id, auth.uid()));

CREATE POLICY "Members can send group messages"
ON public.group_messages
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = sender_id AND public.is_group_member(group_id, auth.uid()));

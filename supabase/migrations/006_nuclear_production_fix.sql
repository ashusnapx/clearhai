-- ============================================================
-- CLEAR HAI: NUCLEAR PRODUCTION-GRADE DATABASE FIX
-- Purpose: Reset RLS, atomic functions, and core permissions
-- ============================================================

-- 0. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. UTILITY: RANDOM INVITE CODE
CREATE OR REPLACE FUNCTION generate_invite_code() RETURNS TEXT AS $$
BEGIN
  RETURN substring(md5(random()::text) from 0 for 9);
END;
$$ LANGUAGE plpgsql;

-- 2. TABLES: Ensure invite_code exists
ALTER TABLE public.groups 
ADD COLUMN IF NOT EXISTS invite_code TEXT UNIQUE DEFAULT generate_invite_code();

-- 3. NUCLEAR RLS RESET
-- Groups
ALTER TABLE public.groups ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users can view their groups" ON public.groups;
DROP POLICY IF EXISTS "Users can create groups" ON public.groups;
DROP POLICY IF EXISTS "Creators can view their own groups" ON public.groups;

CREATE POLICY "Groups_Select" ON public.groups
  FOR SELECT USING (
    id IN (SELECT group_id FROM public.group_members WHERE user_id = auth.uid())
    OR created_by = auth.uid()
  );

CREATE POLICY "Groups_Insert" ON public.groups
  FOR INSERT WITH CHECK (auth.uid() = created_by);

-- Group Members
ALTER TABLE public.group_members ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users can view members of their groups" ON public.group_members;
DROP POLICY IF EXISTS "Admins can add members" ON public.group_members;
DROP POLICY IF EXISTS "Admins and Creators can add members" ON public.group_members;

-- Use EXISTS to avoid recursion issues in some PG versions
CREATE POLICY "Members_Select" ON public.group_members
  FOR SELECT USING (
    EXISTS (
        SELECT 1 FROM public.group_members AS current_user_membership
        WHERE current_user_membership.group_id = public.group_members.group_id
        AND current_user_membership.user_id = auth.uid()
    )
  );

CREATE POLICY "Members_Insert" ON public.group_members
  FOR INSERT WITH CHECK (
    -- Admins can add members
    EXISTS (
        SELECT 1 FROM public.group_members AS current_admin
        WHERE current_admin.group_id = public.group_members.group_id
        AND current_admin.user_id = auth.uid()
        AND current_admin.role = 'admin'
    )
    OR
    -- Creators can add members
    EXISTS (
        SELECT 1 FROM public.groups AS creator_group
        WHERE creator_group.id = public.group_members.group_id
        AND creator_group.created_by = auth.uid()
    )
  );

-- 4. ATOMIC RPC: CREATE GROUP WITH ADMIN
CREATE OR REPLACE FUNCTION create_group_with_admin(
  p_name TEXT,
  p_description TEXT,
  p_currency TEXT
)
RETURNS UUID AS $$
DECLARE
  new_group_id UUID;
  current_user_id UUID;
BEGIN
  current_user_id := auth.uid();
  IF current_user_id IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  -- Create group
  INSERT INTO public.groups (name, description, currency, created_by)
  VALUES (p_name, p_description, p_currency, current_user_id)
  RETURNING id INTO new_group_id;

  -- Add creator as admin
  INSERT INTO public.group_members (group_id, user_id, role)
  VALUES (new_group_id, current_user_id, 'admin');

  RETURN new_group_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 5. ATOMIC RPC: JOIN VIA INVITE
CREATE OR REPLACE FUNCTION join_group_via_invite(code TEXT)
RETURNS UUID AS $$
DECLARE
  target_group_id UUID;
  current_user_id UUID;
BEGIN
  current_user_id := auth.uid();
  IF current_user_id IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  SELECT id INTO target_group_id
  FROM public.groups
  WHERE invite_code = code;

  IF target_group_id IS NULL THEN
    RAISE EXCEPTION 'Invalid code';
  END IF;

  -- Idempotent join
  INSERT INTO public.group_members (group_id, user_id, role)
  VALUES (target_group_id, current_user_id, 'member')
  ON CONFLICT (group_id, user_id) DO NOTHING;

  RETURN target_group_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

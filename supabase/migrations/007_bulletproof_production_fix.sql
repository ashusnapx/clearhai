-- ============================================================
-- CLEAR HAI: BULLETPROOF PRODUCTION DATABASE INITIALIZATION
-- Run this ENTIRE script in Supabase SQL Editor
-- ============================================================

-- 1. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. RESET POLICIES (Start from clean state)
DROP POLICY IF EXISTS "Groups_Select" ON public.groups;
DROP POLICY IF EXISTS "Groups_Insert" ON public.groups;
DROP POLICY IF EXISTS "Members_Select" ON public.group_members;
DROP POLICY IF EXISTS "Members_Insert" ON public.group_members;
DROP POLICY IF EXISTS "Users can view their groups" ON public.groups;
DROP POLICY IF EXISTS "Users can create groups" ON public.groups;
DROP POLICY IF EXISTS "Creators can view their own groups" ON public.groups;
DROP POLICY IF EXISTS "Users can view members of their groups" ON public.group_members;
DROP POLICY IF EXISTS "Admins can add members" ON public.group_members;
DROP POLICY IF EXISTS "Admins and Creators can add members" ON public.group_members;

-- 3. CORE POLICIES: GROUPS
ALTER TABLE public.groups ENABLE ROW LEVEL SECURITY;

-- Allow users to see groups they are a member of OR they created
CREATE POLICY "Groups_Select" ON public.groups
  FOR SELECT USING (
    created_by = auth.uid() OR
    id IN (
      SELECT group_id FROM public.group_members WHERE user_id = auth.uid()
    )
  );

-- Allow any authenticated user to create a group
CREATE POLICY "Groups_Insert" ON public.groups
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

-- 4. CORE POLICIES: MEMBERS
ALTER TABLE public.group_members ENABLE ROW LEVEL SECURITY;

-- Allow users to see members of groups they are in
CREATE POLICY "Members_Select" ON public.group_members
  FOR SELECT USING (
    group_id IN (
        SELECT id FROM public.groups WHERE created_by = auth.uid()
    ) OR
    group_id IN (
        SELECT group_id FROM public.group_members WHERE user_id = auth.uid()
    )
  );

-- Allow inserts via RPC or by admins (mostly RPC for now)
CREATE POLICY "Members_Insert" ON public.group_members
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

-- 5. ATOMIC RPC: CREATE GROUP WITH ADMIN (The "Gold Standard" fix)
-- This function uses SECURITY DEFINER to ensure it can always link the creator.
CREATE OR REPLACE FUNCTION create_group_with_admin(
  p_name TEXT,
  p_description TEXT,
  p_currency TEXT DEFAULT 'INR'
)
RETURNS UUID AS $$
DECLARE
  new_group_id UUID;
  v_user_id UUID;
BEGIN
  v_user_id := auth.uid();
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required.';
  END IF;

  -- 1. Create Group
  INSERT INTO public.groups (name, description, currency, created_by)
  VALUES (p_name, p_description, p_currency, v_user_id)
  RETURNING id INTO new_group_id;

  -- 2. Add as Admin
  INSERT INTO public.group_members (group_id, user_id, role)
  VALUES (new_group_id, v_user_id, 'admin');

  RETURN new_group_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 6. ATOMIC RPC: JOIN GROUP VIA INVITE
CREATE OR REPLACE FUNCTION join_group_via_invite(code TEXT)
RETURNS UUID AS $$
DECLARE
  target_group_id UUID;
  v_user_id UUID;
BEGIN
  v_user_id := auth.uid();
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required.';
  END IF;

  SELECT id INTO target_group_id FROM public.groups WHERE invite_code = code;
  
  IF target_group_id IS NULL THEN
    RAISE EXCEPTION 'Invalid invite code.';
  END IF;

  INSERT INTO public.group_members (group_id, user_id, role)
  VALUES (target_group_id, v_user_id, 'member')
  ON CONFLICT (group_id, user_id) DO NOTHING;

  RETURN target_group_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 7. ENSURE invite_code COLUMN
ALTER TABLE public.groups 
ADD COLUMN IF NOT EXISTS invite_code TEXT UNIQUE DEFAULT substring(md5(random()::text) from 0 for 9);
UPDATE public.groups SET invite_code = substring(md5(random()::text) from 0 for 9) WHERE invite_code IS NULL;

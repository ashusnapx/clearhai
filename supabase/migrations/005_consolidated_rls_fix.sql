-- ============================================================
-- CLEAR HAI: CONSOLIDATED FIX FOR GROUP CREATION/ACCESS
-- Run this ENTIRE script in the Supabase SQL Editor (Dashboard > SQL Editor)
-- ============================================================

-- 1. FIX: Allow creators to view their own groups immediately after creation
-- (Bypasses the "must be a member first" chicken-and-egg problem)
DROP POLICY IF EXISTS "Creators can view their own groups" ON public.groups;
CREATE POLICY "Creators can view their own groups" ON public.groups
  FOR SELECT USING (created_by = auth.uid());

-- 2. FIX: Allow creators to add members to their own groups
-- (Enables adding yourself as the first admin member)
DROP POLICY IF EXISTS "Admins and Creators can add members" ON public.group_members;
DROP POLICY IF EXISTS "Admins can add members" ON public.group_members;
CREATE POLICY "Admins and Creators can add members" ON public.group_members
  FOR INSERT WITH CHECK (
    -- I am an admin of the group
    (
      group_id IN (
        SELECT group_id FROM public.group_members 
        WHERE user_id = auth.uid() AND role = 'admin'
      )
    )
    OR
    -- I am the creator of the group
    (
      group_id IN (
        SELECT id FROM public.groups
        WHERE created_by = auth.uid()
      )
    )
  );

-- 3. Add invite_code column if it doesn't exist
ALTER TABLE public.groups 
ADD COLUMN IF NOT EXISTS invite_code TEXT UNIQUE DEFAULT substring(md5(random()::text) from 0 for 9);

-- Backfill any existing groups without an invite code
UPDATE public.groups SET invite_code = substring(md5(random()::text) from 0 for 9) WHERE invite_code IS NULL;

-- 4. CREATE THE ATOMIC GROUP CREATION RPC
-- This function creates a group AND adds the creator as admin in one transaction.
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
    RAISE EXCEPTION 'User is not authenticated';
  END IF;

  -- Create the group
  INSERT INTO public.groups (name, description, currency, created_by)
  VALUES (p_name, p_description, p_currency, current_user_id)
  RETURNING id INTO new_group_id;

  -- Add the creator as an admin
  INSERT INTO public.group_members (group_id, user_id, role)
  VALUES (new_group_id, current_user_id, 'admin');

  RETURN new_group_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 5. CREATE THE JOIN VIA INVITE RPC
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
    RAISE EXCEPTION 'Invalid invite code';
  END IF;

  IF EXISTS (
    SELECT 1 FROM public.group_members
    WHERE group_id = target_group_id AND user_id = current_user_id
  ) THEN
    RETURN target_group_id; -- Already a member
  END IF;

  INSERT INTO public.group_members (group_id, user_id, role)
  VALUES (target_group_id, current_user_id, 'member');

  RETURN target_group_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================
-- VERIFICATION: Run this after to confirm it worked
-- SELECT * FROM pg_proc WHERE proname = 'create_group_with_admin';
-- ============================================================

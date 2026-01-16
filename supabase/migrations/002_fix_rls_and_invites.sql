-- Migration 002: Fix RLS and Add Invite System

-- 1. Fix Group Creation RLS
-- The previous policy "Admins can add members" checked if the user WAS already an admin.
-- This prevented a creator from adding THEMSELVES as the first member.
-- We need a policy that allows the group creator to insert members into their own group.

DROP POLICY IF EXISTS "Admins can add members" ON public.group_members;

CREATE POLICY "Admins and Creators can add members" ON public.group_members
  FOR INSERT WITH CHECK (
    -- Case 1: I am an admin of the group (existing logic)
    (
      group_id IN (
        SELECT group_id FROM public.group_members 
        WHERE user_id = auth.uid() AND role = 'admin'
      )
    )
    OR
    -- Case 2: I am the creator of the group (new logic for initial insert)
    (
      group_id IN (
        SELECT id FROM public.groups
        WHERE created_by = auth.uid()
      )
    )
  );


-- 2. Add Invite Code to Groups
-- Add a unique, random 8-character string for invites.
-- We use a simple substring of md5(random) as a default, but application can override.

ALTER TABLE public.groups 
ADD COLUMN IF NOT EXISTS invite_code TEXT UNIQUE DEFAULT substring(md5(random()::text) from 0 for 9);

-- Ensure existing groups get an invite code
UPDATE public.groups SET invite_code = substring(md5(random()::text) from 0 for 9) WHERE invite_code IS NULL;

-- 3. Secure Join via Invite Function
-- This RPC function allows a user to join a group if they have the valid code.
-- It bypasses the "only admins can add" rule because it's a server-side function.

CREATE OR REPLACE FUNCTION join_group_via_invite(code TEXT)
RETURNS UUID AS $$
DECLARE
  target_group_id UUID;
  current_user_id UUID;
BEGIN
  -- Get current user
  current_user_id := auth.uid();
  IF current_user_id IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  -- Find group by code
  SELECT id INTO target_group_id
  FROM public.groups
  WHERE invite_code = code;

  IF target_group_id IS NULL THEN
    RAISE EXCEPTION 'Invalid invite code';
  END IF;

  -- Check if already member
  IF EXISTS (
    SELECT 1 FROM public.group_members
    WHERE group_id = target_group_id AND user_id = current_user_id
  ) THEN
    RETURN target_group_id; -- Idempotent success
  END IF;

  -- Insert new member
  INSERT INTO public.group_members (group_id, user_id, role)
  VALUES (target_group_id, current_user_id, 'member');

  RETURN target_group_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

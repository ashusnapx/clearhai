-- Migration 003: Fix Group Creation RLS (Again)

-- Problem: When a user creates a group, they first INSERT it, then SELECT it to get the ID, then INSERT into group_members.
-- The "Users can view their groups" policy only allows viewing if you are ALREADY a member.
-- This creates a catch-22: You can't see the group you just made, so you can't add yourself to it.

-- Fix: Allow users to view groups they CREATED, even if not yet a member.

CREATE POLICY "Creators can view their own groups" ON public.groups
  FOR SELECT USING (created_by = auth.uid());

-- Also ensure the invite code is visible
-- (Existing policies should cover this if "Creators can view" passes)

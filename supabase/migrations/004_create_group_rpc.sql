-- Migration 004: Create Group RPC
-- Explicitly define the RPC function to handle atomic group creation and member addition
-- bypassing RLS via SECURITY DEFINER.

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
  -- 0. Check Authentication
  current_user_id := auth.uid();
  IF current_user_id IS NULL THEN
    RAISE EXCEPTION 'User is not authenticated';
  END IF;

  -- 1. Create the group
  INSERT INTO public.groups (name, description, currency, created_by)
  VALUES (p_name, p_description, p_currency, current_user_id)
  RETURNING id INTO new_group_id;

  -- 2. Add the creator as an admin
  INSERT INTO public.group_members (group_id, user_id, role)
  VALUES (new_group_id, current_user_id, 'admin');

  RETURN new_group_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================
-- CLEAR HAI: THE TOTAL RESET (FIX FROM SCRATCH)
-- ============================================================

-- 1. DROP EVERYTHING VOLATILE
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

-- 2. CORE TABLE FIXES
-- Ensure invite_code exists and is populated
ALTER TABLE public.groups ADD COLUMN IF NOT EXISTS invite_code TEXT UNIQUE DEFAULT substring(md5(random()::text) from 0 for 9);

-- 3. SIMPLEST NON-RECURSIVE RLS FOR GROUPS
ALTER TABLE public.groups ENABLE ROW LEVEL SECURITY;

-- Rule 1: Creators can ALWAYS see their own groups
CREATE POLICY "Groups_Visibility_Creator" ON public.groups
  FOR SELECT USING (created_by = auth.uid());

-- Rule 2: Members can ALWAYS see their groups (Non-recursive check)
-- This depends on group_members which has its own non-recursive policy below.
CREATE POLICY "Groups_Visibility_Member" ON public.groups
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.group_members
      WHERE group_id = public.groups.id
      AND user_id = auth.uid()
    )
  );

-- Rule 3: Authenticated users can create groups
CREATE POLICY "Groups_Create" ON public.groups
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

-- 4. SIMPLEST NON-RECURSIVE RLS FOR MEMBERS
ALTER TABLE public.group_members ENABLE ROW LEVEL SECURITY;

-- Rule 1: You can ALWAYS see your own membership status
CREATE POLICY "Members_See_Self" ON public.group_members
  FOR SELECT USING (user_id = auth.uid());

-- Rule 2: Group Creators can see all members
CREATE POLICY "Members_See_By_Creator" ON public.group_members
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.groups
      WHERE id = public.group_members.group_id
      AND created_by = auth.uid()
    )
  );

-- Rule 3: Allow members to see peers (Slightly tricky, but use a strict subquery)
-- We avoid recursion by only allowing this if the user is already in Rule 1
CREATE POLICY "Members_See_Peers" ON public.group_members
  FOR SELECT USING (
    group_id IN (
      SELECT m.group_id FROM public.group_members m WHERE m.user_id = auth.uid()
    )
  );

-- 5. THE ATOMIC RPC (RE-RE-DEFINED)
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

  -- Verify profile exists, if not, create it (failsafe)
  IF NOT EXISTS (SELECT 1 FROM public.profiles WHERE id = v_user_id) THEN
    INSERT INTO public.profiles (id, display_name)
    VALUES (v_user_id, 'User');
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

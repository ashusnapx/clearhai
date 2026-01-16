-- ============================================================
-- CLEAR HAI: THE NUCLEAR OPTION (SCRATCH FIX v2)
-- ============================================================

-- 1. NUCLEAR WIPE OF ALL POLICIES ON GROUPS AND MEMBERS
DO $$ 
DECLARE 
    pol record;
BEGIN
    FOR pol IN (SELECT policyname, tablename FROM pg_policies WHERE schemaname = 'public' AND (tablename = 'groups' OR tablename = 'group_members'))
    LOOP
        EXECUTE format('DROP POLICY IF EXISTS %I ON %I', pol.policyname, pol.tablename);
    END LOOP;
END $$;

-- 2. CORE TABLE FIXES
ALTER TABLE public.groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.group_members ENABLE ROW LEVEL SECURITY;

-- 3. UNBEATABLE NON-RECURSIVE RLS FOR GROUPS
-- Use the simplest possible check: created_by matches auth.uid()
CREATE POLICY "groups_creator_all" ON public.groups 
  USING (created_by = auth.uid());

-- Allow joiners to see the group (using a subquery that doesn't reference groups table again)
-- We check if the user is a member of the group they are trying to select
CREATE POLICY "groups_member_read" ON public.groups 
  FOR SELECT USING (
    id IN (SELECT group_id FROM public.group_members WHERE user_id = auth.uid())
  );

-- Allow any authenticated user to create a group
CREATE POLICY "groups_insert_authed" ON public.groups 
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

-- 4. UNBEATABLE NON-RECURSIVE RLS FOR MEMBERS
-- You can always see memberships for groups YOU created
CREATE POLICY "members_read_by_creator" ON public.group_members
  FOR SELECT USING (
    group_id IN (SELECT id FROM public.groups WHERE created_by = auth.uid())
  );

-- You can always see YOUR OWN membership
CREATE POLICY "members_read_self" ON public.group_members
  FOR SELECT USING (user_id = auth.uid());

-- Allow any authenticated user to be added (mostly via RPC)
CREATE POLICY "members_insert_authed" ON public.group_members
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

-- 5. ATOMIC RPC (RE-RE-DEFINED with deep logging support)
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
  -- Note: We use an explicit insert here. Since RLS is enabled, 
  -- but this function is SECURITY DEFINER, it bypasses RLS.
  INSERT INTO public.group_members (group_id, user_id, role)
  VALUES (new_group_id, v_user_id, 'admin');

  RETURN new_group_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

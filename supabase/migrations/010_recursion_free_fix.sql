-- ============================================================
-- CLEAR HAI: THE RECURSION-BLOCKER (SCRATCH FIX v3)
-- ============================================================

-- 1. HELPERS: SECURITY DEFINER FUNCTIONS
-- These functions run with the privileges of the creator (postgres)
-- allowing them to check membership WITHOUT triggering RLS recursively.

CREATE OR REPLACE FUNCTION public.is_group_member(p_group_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.group_members
    WHERE group_id = p_group_id
    AND user_id = auth.uid()
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.is_group_creator(p_group_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.groups
    WHERE id = p_group_id
    AND created_by = auth.uid()
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 2. NUCLEAR WIPE OF ALL POLICIES
DO $$ 
DECLARE 
    pol record;
BEGIN
    FOR pol IN (SELECT policyname, tablename FROM pg_policies WHERE schemaname = 'public' AND (tablename = 'groups' OR tablename = 'group_members'))
    LOOP
        EXECUTE format('DROP POLICY IF EXISTS %I ON %I', pol.policyname, pol.tablename);
    END LOOP;
END $$;

-- 3. CLEAN RLS FOR GROUPS
ALTER TABLE public.groups ENABLE ROW LEVEL SECURITY;

CREATE POLICY "groups_access_policy" ON public.groups
  FOR SELECT USING (
    is_group_creator(id) OR is_group_member(id)
  );

CREATE POLICY "groups_insert_policy" ON public.groups
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

-- 4. CLEAN RLS FOR MEMBERS
ALTER TABLE public.group_members ENABLE ROW LEVEL SECURITY;

CREATE POLICY "members_access_policy" ON public.group_members
  FOR SELECT USING (
    user_id = auth.uid() OR is_group_creator(group_id) OR is_group_member(group_id)
  );

CREATE POLICY "members_insert_policy" ON public.group_members
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

-- 5. ATOMIC RPC (RE-RE-DEFINED)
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

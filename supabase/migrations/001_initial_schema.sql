-- Clear Hai Database Schema
-- All amounts are in PAISE (integer) - never use floats!

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

--------------------------------------------------------------------------------
-- PROFILES (extends Supabase auth.users)
--------------------------------------------------------------------------------
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  phone TEXT UNIQUE,
  display_name TEXT NOT NULL,
  upi_id TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, display_name, phone)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'display_name', 'User'),
    NEW.phone
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

--------------------------------------------------------------------------------
-- GROUPS
--------------------------------------------------------------------------------
CREATE TABLE public.groups (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  description TEXT,
  currency TEXT DEFAULT 'INR' CHECK (currency IN ('INR', 'USD', 'EUR')),
  created_by UUID REFERENCES public.profiles(id),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

--------------------------------------------------------------------------------
-- GROUP MEMBERS
--------------------------------------------------------------------------------
CREATE TABLE public.group_members (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  group_id UUID REFERENCES public.groups(id) ON DELETE CASCADE,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  role TEXT DEFAULT 'member' CHECK (role IN ('admin', 'member')),
  joined_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(group_id, user_id)
);

--------------------------------------------------------------------------------
-- EXPENSES
--------------------------------------------------------------------------------
CREATE TABLE public.expenses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  group_id UUID REFERENCES public.groups(id) ON DELETE CASCADE,
  description TEXT NOT NULL,
  total_amount_paise BIGINT NOT NULL CHECK (total_amount_paise > 0),
  paid_by UUID REFERENCES public.profiles(id),
  split_type TEXT CHECK (split_type IN ('EQUAL', 'EXACT', 'PERCENTAGE', 'SHARES')),
  category TEXT,
  is_locked BOOLEAN DEFAULT false,
  is_deleted BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  created_by UUID REFERENCES public.profiles(id)
);

--------------------------------------------------------------------------------
-- EXPENSE SPLITS (who owes what for each expense)
--------------------------------------------------------------------------------
CREATE TABLE public.expense_splits (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  expense_id UUID REFERENCES public.expenses(id) ON DELETE CASCADE,
  user_id UUID REFERENCES public.profiles(id),
  amount_paise BIGINT NOT NULL CHECK (amount_paise >= 0),
  UNIQUE(expense_id, user_id)
);

--------------------------------------------------------------------------------
-- CANONICAL SOURCE OF TRUTH: LEDGER EVENTS
-- Events are IMMUTABLE - no UPDATE, no DELETE
--------------------------------------------------------------------------------
CREATE TABLE public.ledger_events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  group_id UUID REFERENCES public.groups(id),
  sequence_number BIGSERIAL, -- CRITICAL: Causal ordering (timestamps lie)
  event_type TEXT NOT NULL CHECK (event_type IN (
    'EXPENSE_CREATED',
    'EXPENSE_UPDATED',
    'EXPENSE_DELETED',
    'SETTLEMENT_CREATED',
    'SETTLEMENT_DELETED'
  )),
  event_data JSONB NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  created_by UUID REFERENCES public.profiles(id),
  idempotency_key TEXT UNIQUE
  -- NO updated_at - events are immutable
);

-- INVARIANT: Ledger replay order = (group_id, sequence_number), NEVER timestamp

--------------------------------------------------------------------------------
-- SETTLEMENTS
--------------------------------------------------------------------------------
CREATE TABLE public.settlements (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  group_id UUID REFERENCES public.groups(id),
  from_user UUID REFERENCES public.profiles(id),
  to_user UUID REFERENCES public.profiles(id),
  amount_paise BIGINT NOT NULL CHECK (amount_paise > 0),
  payment_method TEXT CHECK (payment_method IN ('UPI', 'CASH', 'BANK')),
  note TEXT,
  is_deleted BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  created_by UUID REFERENCES public.profiles(id)
);

--------------------------------------------------------------------------------
-- DERIVED READ MODEL: BALANCES (rebuildable from events)
-- ⚠️ WRITE RULE: ONLY writable by controlled rebuild jobs or DB functions
-- API routes MUST NEVER write directly to this table
--------------------------------------------------------------------------------
CREATE TABLE public.derived_balances (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  group_id UUID REFERENCES public.groups(id),
  from_user UUID REFERENCES public.profiles(id),
  to_user UUID REFERENCES public.profiles(id),
  balance_paise BIGINT NOT NULL DEFAULT 0,
  last_computed_at TIMESTAMPTZ DEFAULT NOW(),
  last_event_sequence BIGINT,
  UNIQUE(group_id, from_user, to_user)
);

--------------------------------------------------------------------------------
-- AUDIT LOGS
--------------------------------------------------------------------------------
CREATE TABLE public.audit_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  table_name TEXT NOT NULL,
  record_id UUID NOT NULL,
  action TEXT NOT NULL,
  old_data JSONB,
  new_data JSONB,
  performed_by UUID REFERENCES public.profiles(id),
  performed_at TIMESTAMPTZ DEFAULT NOW(),
  ip_address INET
);

--------------------------------------------------------------------------------
-- EXPENSE COMMENTS (for disputes)
--------------------------------------------------------------------------------
CREATE TABLE public.expense_comments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  expense_id UUID REFERENCES public.expenses(id) ON DELETE CASCADE,
  user_id UUID REFERENCES public.profiles(id),
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

--------------------------------------------------------------------------------
-- INDEXES
--------------------------------------------------------------------------------
CREATE INDEX idx_expenses_group ON public.expenses(group_id);
CREATE INDEX idx_expenses_paid_by ON public.expenses(paid_by);
CREATE INDEX idx_ledger_events_group ON public.ledger_events(group_id);
CREATE INDEX idx_ledger_events_sequence ON public.ledger_events(group_id, sequence_number);
CREATE INDEX idx_derived_balances_group ON public.derived_balances(group_id);
CREATE INDEX idx_settlements_group ON public.settlements(group_id);
CREATE INDEX idx_group_members_user ON public.group_members(user_id);

--------------------------------------------------------------------------------
-- ROW LEVEL SECURITY
--------------------------------------------------------------------------------
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.group_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.expense_splits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ledger_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.settlements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.derived_balances ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.expense_comments ENABLE ROW LEVEL SECURITY;

-- Profiles
CREATE POLICY "Users can view own profile" ON public.profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

-- Groups
CREATE POLICY "Users can view their groups" ON public.groups
  FOR SELECT USING (
    id IN (SELECT group_id FROM public.group_members WHERE user_id = auth.uid())
  );

CREATE POLICY "Users can create groups" ON public.groups
  FOR INSERT WITH CHECK (auth.uid() = created_by);

-- Group Members
CREATE POLICY "Users can view members of their groups" ON public.group_members
  FOR SELECT USING (
    group_id IN (SELECT group_id FROM public.group_members WHERE user_id = auth.uid())
  );

CREATE POLICY "Admins can add members" ON public.group_members
  FOR INSERT WITH CHECK (
    group_id IN (
      SELECT group_id FROM public.group_members 
      WHERE user_id = auth.uid() AND role = 'admin'
    )
  );

-- Expenses
CREATE POLICY "Users can view group expenses" ON public.expenses
  FOR SELECT USING (
    group_id IN (SELECT group_id FROM public.group_members WHERE user_id = auth.uid())
  );

CREATE POLICY "Members can create expenses" ON public.expenses
  FOR INSERT WITH CHECK (
    group_id IN (SELECT group_id FROM public.group_members WHERE user_id = auth.uid())
  );

-- Prevent updates on locked expenses
CREATE POLICY "Prevent updates on locked expenses" ON public.expenses
  FOR UPDATE USING (is_locked = false);

-- Prevent hard deletes on expenses
CREATE POLICY "Prevent hard deletes on expenses" ON public.expenses
  FOR DELETE USING (false);

-- Expense Splits
CREATE POLICY "Users can view splits in their groups" ON public.expense_splits
  FOR SELECT USING (
    expense_id IN (
      SELECT id FROM public.expenses WHERE group_id IN (
        SELECT group_id FROM public.group_members WHERE user_id = auth.uid()
      )
    )
  );

-- Ledger Events (IMMUTABLE - only INSERT and SELECT)
CREATE POLICY "Users can insert events in their groups" ON public.ledger_events
  FOR INSERT WITH CHECK (
    group_id IN (SELECT group_id FROM public.group_members WHERE user_id = auth.uid())
  );

CREATE POLICY "Users can view events in their groups" ON public.ledger_events
  FOR SELECT USING (
    group_id IN (SELECT group_id FROM public.group_members WHERE user_id = auth.uid())
  );

-- EXPLICIT: NO UPDATE/DELETE policies for ledger_events — IMMUTABLE BY DESIGN

-- Settlements
CREATE POLICY "Users can view settlements in their groups" ON public.settlements
  FOR SELECT USING (
    group_id IN (SELECT group_id FROM public.group_members WHERE user_id = auth.uid())
  );

CREATE POLICY "Members can create settlements" ON public.settlements
  FOR INSERT WITH CHECK (
    group_id IN (SELECT group_id FROM public.group_members WHERE user_id = auth.uid())
  );

-- Derived Balances (read-only for regular users)
CREATE POLICY "Users can view balances in their groups" ON public.derived_balances
  FOR SELECT USING (
    group_id IN (SELECT group_id FROM public.group_members WHERE user_id = auth.uid())
  );

-- Comments
CREATE POLICY "Users can view comments in their groups" ON public.expense_comments
  FOR SELECT USING (
    expense_id IN (
      SELECT id FROM public.expenses WHERE group_id IN (
        SELECT group_id FROM public.group_members WHERE user_id = auth.uid()
      )
    )
  );

CREATE POLICY "Members can add comments" ON public.expense_comments
  FOR INSERT WITH CHECK (
    expense_id IN (
      SELECT id FROM public.expenses WHERE group_id IN (
        SELECT group_id FROM public.group_members WHERE user_id = auth.uid()
      )
    )
  );

// Core Types for Clear Hai - Paise-based, never floats
// All amounts are in PAISE (1 INR = 100 paise)

export type Paise = number; // Integer only!

// Database types matching Supabase schema
export interface Profile {
  id: string;
  phone: string | null;
  display_name: string;
  upi_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface Group {
  id: string;
  name: string;
  description: string | null;
  currency: "INR" | "USD" | "EUR";
  created_by: string;
  is_active: boolean;
  created_at: string;
  invite_code?: string; // Add this
}

export interface GroupMember {
  id: string;
  group_id: string;
  user_id: string;
  role: "admin" | "member";
  joined_at: string;
}

export type SplitType = "EQUAL" | "EXACT" | "PERCENTAGE" | "SHARES";

export interface Expense {
  id: string;
  group_id: string;
  description: string;
  total_amount_paise: Paise;
  paid_by: string;
  split_type: SplitType;
  category: string | null;
  is_locked: boolean;
  is_deleted: boolean;
  created_at: string;
  created_by: string;
}

export interface ExpenseSplit {
  id: string;
  expense_id: string;
  user_id: string;
  amount_paise: Paise;
}

export type LedgerEventType =
  | "EXPENSE_CREATED"
  | "EXPENSE_UPDATED"
  | "EXPENSE_DELETED"
  | "SETTLEMENT_CREATED"
  | "SETTLEMENT_DELETED";

export interface LedgerEvent {
  id: string;
  group_id: string;
  sequence_number: number;
  event_type: LedgerEventType;
  event_data: ExpenseEventData | SettlementEventData;
  created_at: string;
  created_by: string;
  idempotency_key: string | null;
}

export interface ExpenseEventData {
  expense_id: string;
  paid_by: string;
  splits: Array<{ user_id: string; amount_paise: Paise }>;
  total_amount_paise: Paise;
  description: string;
}

export interface SettlementEventData {
  settlement_id: string;
  from_user: string;
  to_user: string;
  amount_paise: Paise;
}

export interface Settlement {
  id: string;
  group_id: string;
  from_user: string;
  to_user: string;
  amount_paise: Paise;
  payment_method: "UPI" | "CASH" | "BANK" | null;
  note: string | null;
  is_deleted: boolean;
  created_at: string;
  created_by: string;
}

export interface DerivedBalance {
  id: string;
  group_id: string;
  from_user: string;
  to_user: string;
  balance_paise: Paise;
  last_computed_at: string;
  last_event_sequence: number | null;
}

export interface ExpenseComment {
  id: string;
  expense_id: string;
  user_id: string;
  content: string;
  created_at: string;
}

// UI Types
export interface BalanceMatrix {
  [payerId: string]: {
    [debtorId: string]: Paise;
  };
}

export interface NetBalance {
  userId: string;
  amount: Paise; // Positive = owed to them, Negative = they owe
}

export interface MinimizedTransaction {
  from: string;
  to: string;
  amount: Paise;
}

// Form types for creating expenses
export interface CreateExpenseInput {
  group_id: string;
  description: string;
  total_amount_paise: Paise;
  paid_by: string;
  split_type: SplitType;
  splits: Array<{ user_id: string; amount_paise: Paise }>;
  category?: string;
  idempotency_key: string;
}

export interface CreateSettlementInput {
  group_id: string;
  from_user: string;
  to_user: string;
  amount_paise: Paise;
  payment_method?: "UPI" | "CASH" | "BANK";
  note?: string;
  idempotency_key: string;
}

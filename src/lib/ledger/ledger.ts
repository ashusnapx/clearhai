// Canonical Ledger Algorithms
// All amounts are in PAISE - never use floats!

import type {
  Paise,
  BalanceMatrix,
  NetBalance,
  MinimizedTransaction,
  ExpenseEventData,
  SettlementEventData,
} from "@/lib/types";

/**
 * Initialize an empty balance matrix for users
 */
export function initializeBalanceMatrix(userIds: string[]): BalanceMatrix {
  const matrix: BalanceMatrix = {};
  for (const userId of userIds) {
    matrix[userId] = {};
    for (const otherId of userIds) {
      matrix[userId][otherId] = 0;
    }
  }
  return matrix;
}

/**
 * Apply an expense to the balance matrix
 *
 * CRITICAL: Both sides are mutated independently, never derived from each other.
 * This ensures correctness when there are existing balances.
 */
export function applyExpense(
  balances: BalanceMatrix,
  expenseData: ExpenseEventData
): BalanceMatrix {
  const payer = expenseData.paid_by;

  for (const split of expenseData.splits) {
    if (split.user_id === payer) continue;

    // CRITICAL: Read both sides independently, never derive one from other
    const prevPayerSide = balances[payer]?.[split.user_id] || 0;
    const prevUserSide = balances[split.user_id]?.[payer] || 0;

    // Ensure both users exist in matrix
    if (!balances[payer]) balances[payer] = {};
    if (!balances[split.user_id]) balances[split.user_id] = {};

    // Mutate both sides independently
    balances[payer][split.user_id] = prevPayerSide + split.amount_paise;
    balances[split.user_id][payer] = prevUserSide - split.amount_paise;
  }

  return balances;
}

/**
 * Reverse an expense from the balance matrix
 * Used when an expense is deleted or edited
 */
export function reverseExpense(
  balances: BalanceMatrix,
  expenseData: ExpenseEventData
): BalanceMatrix {
  const payer = expenseData.paid_by;

  for (const split of expenseData.splits) {
    if (split.user_id === payer) continue;

    const prevPayerSide = balances[payer]?.[split.user_id] || 0;
    const prevUserSide = balances[split.user_id]?.[payer] || 0;

    if (!balances[payer]) balances[payer] = {};
    if (!balances[split.user_id]) balances[split.user_id] = {};

    // Subtract instead of add
    balances[payer][split.user_id] = prevPayerSide - split.amount_paise;
    balances[split.user_id][payer] = prevUserSide + split.amount_paise;
  }

  return balances;
}

/**
 * Apply a settlement to the balance matrix
 * fromUser pays toUser, reducing what fromUser owes
 */
export function applySettlement(
  balances: BalanceMatrix,
  settlementData: SettlementEventData
): BalanceMatrix {
  const { from_user, to_user, amount_paise } = settlementData;

  // Read both sides independently
  const prevToUserSide = balances[to_user]?.[from_user] || 0;
  const prevFromUserSide = balances[from_user]?.[to_user] || 0;

  if (!balances[to_user]) balances[to_user] = {};
  if (!balances[from_user]) balances[from_user] = {};

  // fromUser pays toUser, reducing the debt
  balances[to_user][from_user] = prevToUserSide - amount_paise;
  balances[from_user][to_user] = prevFromUserSide + amount_paise;

  return balances;
}

/**
 * Reverse a settlement from the balance matrix
 */
export function reverseSettlement(
  balances: BalanceMatrix,
  settlementData: SettlementEventData
): BalanceMatrix {
  const { from_user, to_user, amount_paise } = settlementData;

  const prevToUserSide = balances[to_user]?.[from_user] || 0;
  const prevFromUserSide = balances[from_user]?.[to_user] || 0;

  if (!balances[to_user]) balances[to_user] = {};
  if (!balances[from_user]) balances[from_user] = {};

  // Reverse: add back the amount
  balances[to_user][from_user] = prevToUserSide + amount_paise;
  balances[from_user][to_user] = prevFromUserSide - amount_paise;

  return balances;
}

/**
 * Split amount equally among users with deterministic remainder allocation
 *
 * RULE: Users sorted alphabetically by ID, first N users get +1 paise remainder
 * PROOF: baseShare * n + remainder = floor(total/n) * n + (total % n) = total ✓
 */
export function splitEqual(
  totalPaise: Paise,
  userIds: string[]
): Map<string, Paise> {
  const n = userIds.length;
  if (n === 0) return new Map();

  const baseShare = Math.floor(totalPaise / n);
  const remainder = totalPaise % n;

  const splits = new Map<string, Paise>();

  // Deterministic remainder allocation
  const sortedUsers = [...userIds].sort();

  sortedUsers.forEach((userId, index) => {
    const extra = index < remainder ? 1 : 0;
    splits.set(userId, baseShare + extra);
  });

  return splits;
}

/**
 * Split by percentages - percentages must sum to 100
 */
export function splitByPercentage(
  totalPaise: Paise,
  percentages: Map<string, number>
): Map<string, Paise> {
  const splits = new Map<string, Paise>();
  let allocated = 0;

  const entries = Array.from(percentages.entries()).sort((a, b) =>
    a[0].localeCompare(b[0])
  );

  entries.forEach(([userId, percentage], index) => {
    if (index === entries.length - 1) {
      // Last user gets remainder to ensure exact sum
      splits.set(userId, totalPaise - allocated);
    } else {
      const share = Math.floor((totalPaise * percentage) / 100);
      splits.set(userId, share);
      allocated += share;
    }
  });

  return splits;
}

/**
 * Split by shares (e.g., user A has 2 shares, user B has 3 shares)
 */
export function splitByShares(
  totalPaise: Paise,
  shares: Map<string, number>
): Map<string, Paise> {
  const totalShares = Array.from(shares.values()).reduce((a, b) => a + b, 0);
  if (totalShares === 0) return new Map();

  const splits = new Map<string, Paise>();
  let allocated = 0;

  const entries = Array.from(shares.entries()).sort((a, b) =>
    a[0].localeCompare(b[0])
  );

  entries.forEach(([userId, userShares], index) => {
    if (index === entries.length - 1) {
      splits.set(userId, totalPaise - allocated);
    } else {
      const share = Math.floor((totalPaise * userShares) / totalShares);
      splits.set(userId, share);
      allocated += share;
    }
  });

  return splits;
}

/**
 * Calculate net balance for each user from the balance matrix
 * Positive = they are owed money, Negative = they owe money
 */
export function calculateNetBalances(balances: BalanceMatrix): NetBalance[] {
  const netBalances = new Map<string, Paise>();

  for (const fromUser of Object.keys(balances)) {
    if (!netBalances.has(fromUser)) {
      netBalances.set(fromUser, 0);
    }

    for (const toUser of Object.keys(balances[fromUser])) {
      const amount = balances[fromUser][toUser];
      // fromUser is owed this amount by toUser
      netBalances.set(fromUser, (netBalances.get(fromUser) || 0) + amount);
    }
  }

  return Array.from(netBalances.entries()).map(([userId, amount]) => ({
    userId,
    amount,
  }));
}

/**
 * Verify ledger invariants
 * Returns true if all invariants hold, throws error otherwise
 */
export function verifyInvariants(balances: BalanceMatrix): boolean {
  const users = Object.keys(balances);

  // Invariant 1: B[i][i] = 0 (no self-debt)
  for (const user of users) {
    if (balances[user]?.[user] !== 0 && balances[user]?.[user] !== undefined) {
      throw new Error(`Invariant violation: Self-debt for user ${user}`);
    }
  }

  // Invariant 2: B[i][j] = -B[j][i] (antisymmetric)
  for (const userA of users) {
    for (const userB of users) {
      if (userA === userB) continue;
      const aToB = balances[userA]?.[userB] || 0;
      const bToA = balances[userB]?.[userA] || 0;
      if (aToB !== -bToA) {
        throw new Error(
          `Invariant violation: Antisymmetry failed for ${userA}-${userB}: ${aToB} !== -${bToA}`
        );
      }
    }
  }

  // Invariant 3: Σᵢ Σⱼ B[i][j] = 0 (zero-sum)
  let total = 0;
  for (const userA of users) {
    for (const userB of users) {
      total += balances[userA]?.[userB] || 0;
    }
  }
  if (total !== 0) {
    throw new Error(`Invariant violation: Non-zero sum: ${total}`);
  }

  return true;
}

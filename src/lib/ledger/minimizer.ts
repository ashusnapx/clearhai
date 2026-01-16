// Debt Minimization Algorithm
// Minimizes the number of transactions needed to settle all debts
// WARNING: This is SUGGESTION ONLY - it never mutates the canonical ledger

import type { Paise, BalanceMatrix, MinimizedTransaction } from "@/lib/types";
import { calculateNetBalances } from "./ledger";

/**
 * Minimize transactions to settle all debts
 *
 * This algorithm:
 * 1. Calculates net balance for each user
 * 2. Separates creditors (positive balance) and debtors (negative balance)
 * 3. Matches them to minimize transaction count
 *
 * CRITICAL: This is advisory only. The canonical ledger is never modified.
 * Users choose which simplified settlements to actually execute.
 */
export function minimizeTransactions(
  balances: BalanceMatrix
): MinimizedTransaction[] {
  const netBalances = calculateNetBalances(balances);

  const creditors: Array<{ user: string; amount: Paise }> = [];
  const debtors: Array<{ user: string; amount: Paise }> = [];

  for (const { userId, amount } of netBalances) {
    if (amount > 0) {
      creditors.push({ user: userId, amount });
    } else if (amount < 0) {
      debtors.push({ user: userId, amount: -amount }); // Convert to positive
    }
  }

  // Sort by amount descending for optimal matching
  creditors.sort((a, b) => b.amount - a.amount);
  debtors.sort((a, b) => b.amount - a.amount);

  const transactions: MinimizedTransaction[] = [];

  let i = 0;
  let j = 0;

  while (i < creditors.length && j < debtors.length) {
    const creditor = creditors[i];
    const debtor = debtors[j];

    const settleAmount = Math.min(creditor.amount, debtor.amount);

    if (settleAmount > 0) {
      transactions.push({
        from: debtor.user,
        to: creditor.user,
        amount: settleAmount,
      });
    }

    creditor.amount -= settleAmount;
    debtor.amount -= settleAmount;

    if (creditor.amount === 0) i++;
    if (debtor.amount === 0) j++;
  }

  return transactions;
}

/**
 * Get direct balance between two users
 * Returns what user2 owes to user1
 */
export function getDirectBalance(
  balances: BalanceMatrix,
  user1: string,
  user2: string
): Paise {
  return balances[user1]?.[user2] || 0;
}

/**
 * Check if all balances are settled (everyone is clear)
 */
export function isAllClear(balances: BalanceMatrix): boolean {
  for (const fromUser of Object.keys(balances)) {
    for (const toUser of Object.keys(balances[fromUser])) {
      if (fromUser !== toUser && balances[fromUser][toUser] !== 0) {
        return false;
      }
    }
  }
  return true;
}

/**
 * Get all outstanding debts for a specific user
 * Returns list of people they owe money to
 */
export function getDebtsForUser(
  balances: BalanceMatrix,
  userId: string
): Array<{ toUser: string; amount: Paise }> {
  const debts: Array<{ toUser: string; amount: Paise }> = [];

  for (const otherUser of Object.keys(balances)) {
    if (otherUser === userId) continue;

    // Check what this user owes to otherUser
    const owedToOther = balances[otherUser]?.[userId] || 0;

    if (owedToOther > 0) {
      debts.push({ toUser: otherUser, amount: owedToOther });
    }
  }

  return debts.sort((a, b) => b.amount - a.amount);
}

/**
 * Get all credits for a specific user
 * Returns list of people who owe them money
 */
export function getCreditsForUser(
  balances: BalanceMatrix,
  userId: string
): Array<{ fromUser: string; amount: Paise }> {
  const credits: Array<{ fromUser: string; amount: Paise }> = [];

  const userBalances = balances[userId] || {};

  for (const otherUser of Object.keys(userBalances)) {
    if (otherUser === userId) continue;

    const owedToUser = userBalances[otherUser];

    if (owedToUser > 0) {
      credits.push({ fromUser: otherUser, amount: owedToUser });
    }
  }

  return credits.sort((a, b) => b.amount - a.amount);
}

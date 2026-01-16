// Ledger Math Unit Tests
// Tests for canonical ledger algorithms

import {
  initializeBalanceMatrix,
  applyExpense,
  reverseExpense,
  applySettlement,
  reverseSettlement,
  splitEqual,
  splitByPercentage,
  splitByShares,
  verifyInvariants,
} from "@/lib/ledger/ledger";

import {
  minimizeTransactions,
  isAllClear,
  getDebtsForUser,
  getCreditsForUser,
} from "@/lib/ledger/minimizer";

describe("Ledger Math - Paise Arithmetic", () => {
  // Test users
  const ALICE = "alice";
  const BOB = "bob";
  const CHARLIE = "charlie";

  describe("initializeBalanceMatrix", () => {
    it("creates empty matrix with all zeros", () => {
      const matrix = initializeBalanceMatrix([ALICE, BOB]);

      expect(matrix[ALICE][BOB]).toBe(0);
      expect(matrix[BOB][ALICE]).toBe(0);
      expect(matrix[ALICE][ALICE]).toBe(0);
    });
  });

  describe("applyExpense", () => {
    it("correctly updates balances when one pays for many", () => {
      const balances = initializeBalanceMatrix([ALICE, BOB, CHARLIE]);

      // Alice pays 300 paise, split 100 each
      const expense = {
        paid_by: ALICE,
        splits: [
          { user_id: ALICE, amount_paise: 100 },
          { user_id: BOB, amount_paise: 100 },
          { user_id: CHARLIE, amount_paise: 100 },
        ],
        total_amount_paise: 300,
        expense_id: "exp1",
        description: "Test",
      };

      applyExpense(balances, expense);

      // Bob owes Alice 100
      expect(balances[ALICE][BOB]).toBe(100);
      // Charlie owes Alice 100
      expect(balances[ALICE][CHARLIE]).toBe(100);
      // Antisymmetry
      expect(balances[BOB][ALICE]).toBe(-100);
      expect(balances[CHARLIE][ALICE]).toBe(-100);
    });

    it("maintains antisymmetry invariant", () => {
      const balances = initializeBalanceMatrix([ALICE, BOB]);

      applyExpense(balances, {
        paid_by: ALICE,
        splits: [
          { user_id: ALICE, amount_paise: 50 },
          { user_id: BOB, amount_paise: 50 },
        ],
        total_amount_paise: 100,
        expense_id: "exp1",
        description: "Test",
      });

      expect(balances[ALICE][BOB]).toBe(-balances[BOB][ALICE]);
    });

    it("handles multiple expenses correctly", () => {
      const balances = initializeBalanceMatrix([ALICE, BOB]);

      // First expense: Alice pays 100, Bob owes 50
      applyExpense(balances, {
        paid_by: ALICE,
        splits: [
          { user_id: ALICE, amount_paise: 50 },
          { user_id: BOB, amount_paise: 50 },
        ],
        total_amount_paise: 100,
        expense_id: "exp1",
        description: "Test 1",
      });

      // Second expense: Bob pays 200, Alice owes 100
      applyExpense(balances, {
        paid_by: BOB,
        splits: [
          { user_id: ALICE, amount_paise: 100 },
          { user_id: BOB, amount_paise: 100 },
        ],
        total_amount_paise: 200,
        expense_id: "exp2",
        description: "Test 2",
      });

      // Net: Alice owes Bob 50 (100 - 50)
      expect(balances[BOB][ALICE]).toBe(50);
      expect(balances[ALICE][BOB]).toBe(-50);
    });
  });

  describe("splitEqual", () => {
    it("splits evenly when divisible", () => {
      const splits = splitEqual(300, [ALICE, BOB, CHARLIE]);

      expect(splits.get(ALICE)).toBe(100);
      expect(splits.get(BOB)).toBe(100);
      expect(splits.get(CHARLIE)).toBe(100);
    });

    it("handles remainder deterministically", () => {
      // 100 paise / 3 = 33 each with 1 paise remainder
      const splits = splitEqual(100, [ALICE, BOB, CHARLIE]);

      // Sorted alphabetically: alice gets +1
      const total =
        (splits.get(ALICE) || 0) +
        (splits.get(BOB) || 0) +
        (splits.get(CHARLIE) || 0);
      expect(total).toBe(100);

      // One user gets extra paise
      const values = Array.from(splits.values());
      expect(values.filter((v) => v === 34).length).toBe(1);
      expect(values.filter((v) => v === 33).length).toBe(2);
    });

    it("always sums to total", () => {
      // Property test: random amounts
      for (let i = 0; i < 100; i++) {
        const total = Math.floor(Math.random() * 100000) + 1;
        const users = ["a", "b", "c", "d", "e"].slice(
          0,
          Math.floor(Math.random() * 4) + 2
        );

        const splits = splitEqual(total, users);
        const sum = Array.from(splits.values()).reduce((a, b) => a + b, 0);

        expect(sum).toBe(total);
      }
    });
  });

  describe("applySettlement", () => {
    it("reduces debt correctly", () => {
      const balances = initializeBalanceMatrix([ALICE, BOB]);

      // Bob owes Alice 100
      balances[ALICE][BOB] = 100;
      balances[BOB][ALICE] = -100;

      // Bob pays Alice 100
      applySettlement(balances, {
        from_user: BOB,
        to_user: ALICE,
        amount_paise: 100,
        settlement_id: "set1",
      });

      expect(balances[ALICE][BOB]).toBe(0);
      expect(balances[BOB][ALICE]).toBe(0);
    });

    it("handles partial settlement", () => {
      const balances = initializeBalanceMatrix([ALICE, BOB]);

      balances[ALICE][BOB] = 100;
      balances[BOB][ALICE] = -100;

      // Partial payment
      applySettlement(balances, {
        from_user: BOB,
        to_user: ALICE,
        amount_paise: 60,
        settlement_id: "set1",
      });

      expect(balances[ALICE][BOB]).toBe(40);
      expect(balances[BOB][ALICE]).toBe(-40);
    });

    it("handles overpayment", () => {
      const balances = initializeBalanceMatrix([ALICE, BOB]);

      balances[ALICE][BOB] = 50;
      balances[BOB][ALICE] = -50;

      // Over-payment
      applySettlement(balances, {
        from_user: BOB,
        to_user: ALICE,
        amount_paise: 100,
        settlement_id: "set1",
      });

      // Now Alice owes Bob
      expect(balances[ALICE][BOB]).toBe(-50);
      expect(balances[BOB][ALICE]).toBe(50);
    });
  });

  describe("verifyInvariants", () => {
    it("passes for valid matrix", () => {
      const balances = initializeBalanceMatrix([ALICE, BOB, CHARLIE]);

      applyExpense(balances, {
        paid_by: ALICE,
        splits: [
          { user_id: ALICE, amount_paise: 100 },
          { user_id: BOB, amount_paise: 100 },
          { user_id: CHARLIE, amount_paise: 100 },
        ],
        total_amount_paise: 300,
        expense_id: "exp1",
        description: "Test",
      });

      expect(() => verifyInvariants(balances)).not.toThrow();
    });

    it("fails for broken antisymmetry", () => {
      const balances = initializeBalanceMatrix([ALICE, BOB]);

      // Manually break antisymmetry
      balances[ALICE][BOB] = 100;
      balances[BOB][ALICE] = 50; // Should be -100

      expect(() => verifyInvariants(balances)).toThrow(/Antisymmetry failed/);
    });
  });

  describe("minimizeTransactions", () => {
    it("minimizes simple case", () => {
      const balances = initializeBalanceMatrix([ALICE, BOB, CHARLIE]);

      // Alice paid for all
      balances[ALICE][BOB] = 100;
      balances[ALICE][CHARLIE] = 100;
      balances[BOB][ALICE] = -100;
      balances[CHARLIE][ALICE] = -100;

      const transactions = minimizeTransactions(balances);

      // Should have 2 transactions: Bob -> Alice, Charlie -> Alice
      expect(transactions.length).toBe(2);

      const total = transactions.reduce((sum, t) => sum + t.amount, 0);
      expect(total).toBe(200);
    });

    it("handles already cleared state", () => {
      const balances = initializeBalanceMatrix([ALICE, BOB]);

      const transactions = minimizeTransactions(balances);
      expect(transactions.length).toBe(0);
    });
  });

  describe("isAllClear", () => {
    it("returns true when all balances zero", () => {
      const balances = initializeBalanceMatrix([ALICE, BOB]);
      expect(isAllClear(balances)).toBe(true);
    });

    it("returns false when debts exist", () => {
      const balances = initializeBalanceMatrix([ALICE, BOB]);
      balances[ALICE][BOB] = 100;
      balances[BOB][ALICE] = -100;

      expect(isAllClear(balances)).toBe(false);
    });
  });
});

// Chaos / Fuzz Tests
describe("Ledger Chaos Tests", () => {
  it("invariants hold after random operations", () => {
    const users = ["u1", "u2", "u3", "u4", "u5"];

    for (let trial = 0; trial < 50; trial++) {
      const balances = initializeBalanceMatrix(users);

      // Random expenses
      for (let i = 0; i < 20; i++) {
        const payer = users[Math.floor(Math.random() * users.length)];
        const participants = users.filter(() => Math.random() > 0.3);
        if (participants.length === 0) continue;

        const total = Math.floor(Math.random() * 10000) + 100;
        const splits = splitEqual(total, participants);

        applyExpense(balances, {
          paid_by: payer,
          splits: Array.from(splits.entries()).map(
            ([user_id, amount_paise]) => ({
              user_id,
              amount_paise,
            })
          ),
          total_amount_paise: total,
          expense_id: `exp${i}`,
          description: "Random",
        });
      }

      // Random settlements
      for (let i = 0; i < 10; i++) {
        const from = users[Math.floor(Math.random() * users.length)];
        const to = users[Math.floor(Math.random() * users.length)];
        if (from === to) continue;

        const amount = Math.floor(Math.random() * 5000) + 1;

        applySettlement(balances, {
          from_user: from,
          to_user: to,
          amount_paise: amount,
          settlement_id: `set${i}`,
        });
      }

      // Invariants must hold
      expect(() => verifyInvariants(balances)).not.toThrow();
    }
  });
});

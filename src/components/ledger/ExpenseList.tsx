"use client";

import { motion } from "framer-motion";
import { Expense, Profile } from "@/lib/types";
import { COPY } from "@/lib/copy/hinglish";
import { BalanceDisplay } from "./BalanceDisplay";
import {
  expenseItemVariants,
  listContainerVariants,
} from "@/lib/motion/variants";

interface ExpenseItemProps {
  expense: Expense;
  paidByUser: Profile;
  currentUserId: string;
  userShare: number; // User's share in paise
  onClick?: () => void;
}

export function ExpenseItem({
  expense,
  paidByUser,
  currentUserId,
  userShare,
  onClick,
}: ExpenseItemProps) {
  const isPayer = expense.paid_by === currentUserId;
  const displayAmount = isPayer
    ? expense.total_amount_paise - userShare // What others owe you
    : -userShare; // What you owe

  // Get first letter for avatar
  const avatarLetter = paidByUser.display_name.charAt(0).toUpperCase();

  return (
    <motion.div
      variants={expenseItemVariants}
      initial='initial'
      animate='animate'
      exit='exit'
      whileHover='hover'
      onClick={onClick}
      className='card card-interactive flex items-center justify-between gap-4 cursor-pointer'
    >
      <div className='flex items-center gap-3'>
        {/* Avatar */}
        <div className='avatar'>{avatarLetter}</div>

        {/* Details */}
        <div>
          <p className='font-medium'>{expense.description}</p>
          <p className='text-caption'>
            {isPayer ? "Tumne bhara" : `${paidByUser.display_name} ne bhara`}
          </p>
        </div>
      </div>

      {/* Amount */}
      <div className='text-right'>
        <BalanceDisplay amount={displayAmount} size='sm' animated={false} />
        <p className='text-caption'>
          {COPY.currency.format(expense.total_amount_paise)} total
        </p>
      </div>

      {/* Locked indicator */}
      {expense.is_locked && (
        <div className='badge badge-warning'>🔒 Locked</div>
      )}
    </motion.div>
  );
}

interface ExpenseListProps {
  expenses: Array<{
    expense: Expense;
    paidByUser: Profile;
    userShare: number;
  }>;
  currentUserId: string;
  onExpenseClick?: (expenseId: string) => void;
}

export function ExpenseList({
  expenses,
  currentUserId,
  onExpenseClick,
}: ExpenseListProps) {
  if (expenses.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className='text-center py-12'
      >
        <span className='text-4xl mb-4 block'>📭</span>
        <p className='text-subheading'>{COPY.empty.noExpenses}</p>
        <p className='text-caption mt-1'>{COPY.groups.addFirst}</p>
      </motion.div>
    );
  }

  return (
    <motion.div
      variants={listContainerVariants}
      initial='initial'
      animate='animate'
      className='space-y-3'
    >
      {expenses.map(({ expense, paidByUser, userShare }) => (
        <ExpenseItem
          key={expense.id}
          expense={expense}
          paidByUser={paidByUser}
          currentUserId={currentUserId}
          userShare={userShare}
          onClick={() => onExpenseClick?.(expense.id)}
        />
      ))}
    </motion.div>
  );
}

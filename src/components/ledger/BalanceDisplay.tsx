"use client";

import { Paise } from "@/lib/types";
import { COPY } from "@/lib/copy/hinglish";
import { motion, useSpring, useTransform } from "framer-motion";
import { useEffect } from "react";

interface BalanceDisplayProps {
  amount: Paise;
  size?: "sm" | "md" | "lg" | "xl";
  showSign?: boolean;
  animated?: boolean;
}

export function BalanceDisplay({
  amount,
  size = "md",
  showSign = true,
  animated = true,
}: BalanceDisplayProps) {
  const isPositive = amount > 0;
  const isNegative = amount < 0;
  const isZero = amount === 0;

  const sizeClasses = {
    sm: "text-body currency",
    md: "text-title currency",
    lg: "currency-lg",
    xl: "currency-xl",
  };

  const colorClass = isZero
    ? "currency-neutral"
    : isPositive
    ? "currency-positive"
    : "currency-negative";

  const displayAmount = Math.abs(amount);

  // Spring animation for smooth number transitions
  const springValue = useSpring(0, { stiffness: 80, damping: 25 });
  const displayValue = useTransform(springValue, (v) =>
    COPY.currency.format(Math.round(Math.abs(v)))
  );

  useEffect(() => {
    if (animated) {
      springValue.set(displayAmount);
    }
  }, [displayAmount, springValue, animated]);

  const sign = showSign && !isZero ? (isPositive ? "+" : "−") : "";

  if (animated) {
    return (
      <motion.span
        className={`${sizeClasses[size]} ${colorClass}`}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.25 }}
      >
        {sign}
        <motion.span>{displayValue}</motion.span>
      </motion.span>
    );
  }

  return (
    <span className={`${sizeClasses[size]} ${colorClass}`}>
      {sign}
      {COPY.currency.format(displayAmount)}
    </span>
  );
}

interface BalanceSummaryProps {
  totalOwed: Paise;
  totalOwe: Paise;
}

export function BalanceSummary({ totalOwed, totalOwe }: BalanceSummaryProps) {
  const netBalance = totalOwed - totalOwe;
  const isAllClear = netBalance === 0 && totalOwed === 0 && totalOwe === 0;

  if (isAllClear) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className='text-center'
        style={{ padding: "var(--space-12) 0" }}
      >
        <p className='text-display' style={{ marginBottom: "var(--space-4)" }}>
          ₹0
        </p>
        <p className='text-body muted'>{COPY.dashboard.allClear}</p>
      </motion.div>
    );
  }

  return (
    <div className='flex gap-6' style={{ flexWrap: "wrap" }}>
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className='flex-1 card'
        style={{ minWidth: "140px" }}
      >
        <p className='text-meta' style={{ marginBottom: "var(--space-2)" }}>
          {COPY.dashboard.totalOwed}
        </p>
        <BalanceDisplay amount={totalOwed} size='lg' showSign={false} />
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className='flex-1 card'
        style={{ minWidth: "140px" }}
      >
        <p className='text-meta' style={{ marginBottom: "var(--space-2)" }}>
          {COPY.dashboard.totalOwe}
        </p>
        <BalanceDisplay amount={-totalOwe} size='lg' showSign={false} />
      </motion.div>
    </div>
  );
}

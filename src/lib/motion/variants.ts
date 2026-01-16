// Framer Motion Variants
// PHILOSOPHY: Calm. Purposeful. Physical. Never flashy.
// If motion draws attention to itself → it's wrong.

"use client";

import { Variants } from "framer-motion";

/**
 * MOTION RULES:
 * 1. No bouncing, no playful overshoot
 * 2. Ease-in-out only (or ease-out for exits)
 * 3. Motion explains state change, never decorates
 * 4. Never animate success before DB confirmation
 */

// Timing
const DURATION = {
  fast: 0.15,
  normal: 0.25,
  slow: 0.4,
};

// Easing - smooth, no bounce (using cubic-bezier format)
const EASE_OUT = "easeOut";
const EASE_IN_OUT = "easeInOut";

// ─────────────────────────────────────────────────────────────────────────────
// PAGE TRANSITIONS
// Gentle opacity + subtle position shift
// ─────────────────────────────────────────────────────────────────────────────

export const pageVariants: Variants = {
  initial: {
    opacity: 0,
    y: 8,
  },
  animate: {
    opacity: 1,
    y: 0,
    transition: {
      duration: DURATION.slow,
      ease: EASE_OUT,
    },
  },
  exit: {
    opacity: 0,
    transition: {
      duration: DURATION.fast,
    },
  },
};

// ─────────────────────────────────────────────────────────────────────────────
// CARD / ITEM ANIMATIONS
// ─────────────────────────────────────────────────────────────────────────────

export const cardVariants: Variants = {
  initial: {
    opacity: 0,
    y: 12,
  },
  animate: {
    opacity: 1,
    y: 0,
    transition: {
      duration: DURATION.normal,
      ease: EASE_OUT,
    },
  },
  exit: {
    opacity: 0,
    y: -4,
    transition: {
      duration: DURATION.fast,
    },
  },
};

export const expenseItemVariants: Variants = {
  initial: {
    opacity: 0,
    y: 8,
  },
  animate: {
    opacity: 1,
    y: 0,
    transition: {
      duration: DURATION.normal,
      ease: EASE_OUT,
    },
  },
  exit: {
    opacity: 0,
    x: -20,
    transition: {
      duration: DURATION.fast,
    },
  },
};

// ─────────────────────────────────────────────────────────────────────────────
// LIST STAGGER
// ─────────────────────────────────────────────────────────────────────────────

export const listContainerVariants: Variants = {
  initial: {},
  animate: {
    transition: {
      staggerChildren: 0.04,
      delayChildren: 0.08,
    },
  },
};

// ─────────────────────────────────────────────────────────────────────────────
// BALANCE CHANGE
// Subtle scale + fade - only AFTER DB confirms
// ─────────────────────────────────────────────────────────────────────────────

export const balanceChangeVariants: Variants = {
  initial: {
    opacity: 1,
    scale: 1,
  },
  update: {
    opacity: [1, 0.7, 1],
    scale: [1, 1.02, 1],
    transition: {
      duration: DURATION.normal,
      ease: EASE_IN_OUT,
    },
  },
};

// ─────────────────────────────────────────────────────────────────────────────
// MODAL
// Slow, confident entry
// ─────────────────────────────────────────────────────────────────────────────

export const modalOverlayVariants: Variants = {
  initial: {
    opacity: 0,
  },
  animate: {
    opacity: 1,
    transition: {
      duration: DURATION.normal,
      ease: EASE_OUT,
    },
  },
  exit: {
    opacity: 0,
    transition: {
      duration: DURATION.fast,
    },
  },
};

export const modalContentVariants: Variants = {
  initial: {
    opacity: 0,
    scale: 0.98,
    y: 8,
  },
  animate: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: {
      duration: DURATION.slow,
      ease: EASE_OUT,
    },
  },
  exit: {
    opacity: 0,
    scale: 0.98,
    transition: {
      duration: DURATION.fast,
    },
  },
};

// ─────────────────────────────────────────────────────────────────────────────
// BUTTONS
// Minimal, no bounce
// ─────────────────────────────────────────────────────────────────────────────

export const buttonVariants: Variants = {
  initial: {
    scale: 1,
  },
  hover: {
    scale: 1.01,
    transition: {
      duration: DURATION.fast,
      ease: EASE_OUT,
    },
  },
  tap: {
    scale: 0.98,
    transition: {
      duration: 0.1,
    },
  },
};

// ─────────────────────────────────────────────────────────────────────────────
// SETTLEMENT SUCCESS
// Calm confirmation, no celebration
// ─────────────────────────────────────────────────────────────────────────────

export const settlementVariants: Variants = {
  initial: {
    opacity: 0,
    scale: 0.96,
  },
  animate: {
    opacity: 1,
    scale: 1,
    transition: {
      duration: DURATION.slow,
      ease: EASE_OUT,
    },
  },
};

// ─────────────────────────────────────────────────────────────────────────────
// FADE IN
// Simple opacity transition
// ─────────────────────────────────────────────────────────────────────────────

export const fadeInVariants: Variants = {
  initial: {
    opacity: 0,
  },
  animate: {
    opacity: 1,
    transition: {
      duration: DURATION.normal,
      ease: EASE_OUT,
    },
  },
  exit: {
    opacity: 0,
    transition: {
      duration: DURATION.fast,
    },
  },
};

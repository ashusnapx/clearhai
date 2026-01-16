"use client";

import { motion } from "framer-motion";

export function Logo({
  className = "",
  size = 32,
}: {
  className?: string;
  size?: number;
}) {
  return (
    <motion.svg
      width={size}
      height={size}
      viewBox='0 0 32 32'
      fill='none'
      xmlns='http://www.w3.org/2000/svg'
      className={className}
      initial={{ rotate: -10 }}
      whileHover={{ rotate: 0 }}
      transition={{ type: "spring", stiffness: 300, damping: 15 }}
    >
      {/* Background shape */}
      <rect
        x='0'
        y='0'
        width='32'
        height='32'
        rx='8'
        fill='var(--foreground)'
      />

      {/* "C" Monogram */}
      <path
        d='M18 10C18 8.89543 17.1046 8 16 8C11.5817 8 8 11.5817 8 16C8 20.4183 11.5817 24 16 24C17.1046 24 18 23.1046 18 22'
        stroke='var(--background)'
        strokeWidth='3.5'
        strokeLinecap='round'
      />

      {/* "H" abstract overlap - stylized */}
      <path
        d='M23 10V22'
        stroke='var(--background)'
        strokeWidth='3.5'
        strokeLinecap='round'
        opacity='0.9'
      />
      <path
        d='M17 16H23'
        stroke='var(--background)'
        strokeWidth='3.5'
        strokeLinecap='round'
      />
    </motion.svg>
  );
}

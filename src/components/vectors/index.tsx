"use client";

import { motion } from "framer-motion";

export function HandDrawnArrow({
  className = "",
  style = {},
}: {
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <svg
      width='60'
      height='45'
      viewBox='0 0 60 45'
      fill='none'
      xmlns='http://www.w3.org/2000/svg'
      className={className}
      style={style}
    >
      <motion.path
        d='M5.42859 1.42847C13.4286 12.9285 24.5 31.5 54.5 40.5M54.5 40.5L39.5 42M54.5 40.5L52.5 24.5'
        stroke='currentColor'
        strokeWidth='2'
        strokeLinecap='round'
        strokeLinejoin='round'
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 1.2, ease: "easeOut", delay: 0.5 }}
      />
    </svg>
  );
}

export function ScribbleHighlight({
  className = "",
  style = {},
}: {
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <svg
      width='120'
      height='12'
      viewBox='0 0 120 12'
      fill='none'
      xmlns='http://www.w3.org/2000/svg'
      className={className}
      style={style}
    >
      <motion.path
        d='M2 10C20 4 40 2 60 5C80 8 100 8 118 4'
        stroke='currentColor'
        strokeWidth='3'
        strokeLinecap='round'
        strokeOpacity='0.2'
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
      />
    </svg>
  );
}

export function PremiumBlob({
  className = "",
  style = {},
  variant = 1,
}: {
  className?: string;
  style?: React.CSSProperties;
  variant?: 1 | 2;
}) {
  const path =
    variant === 1
      ? "M45.7,-76.8C58.9,-69.3,69.1,-55.6,76.5,-41.8C83.9,-27.9,88.5,-14,87.1,-0.8C85.8,12.3,78.5,24.7,69.5,35.9C60.5,47.1,49.8,57.1,37.8,64.4C25.8,71.8,12.9,76.5,-0.6,77.5C-14.1,78.5,-28.1,75.8,-40.5,68.8C-52.9,61.8,-63.6,50.6,-71.4,37.8C-79.2,25.1,-84.1,10.8,-83.1,-2.9C-82.1,-16.6,-75.2,-29.7,-65.7,-40.5C-56.1,-51.3,-44,-59.8,-31.6,-67.7C-19.1,-75.6,-6.4,-82.9,7.4,-84.1"
      : "M43.6,-73.2C55.7,-64.8,64.2,-51.1,71.3,-37.2C78.4,-23.3,84.1,-9.1,82.4,4.2C80.7,17.4,71.7,29.7,61.9,39.9C52.1,50.1,41.5,58.2,29.9,64.3C18.3,70.4,5.6,74.5,-6.3,75.6C-18.2,76.7,-29.3,74.7,-40.1,68.7C-50.9,62.7,-61.4,52.7,-69.1,41.1C-76.8,29.5,-81.7,16.3,-80.6,3.6C-79.5,-9.1,-72.4,-21.3,-63.4,-31.6C-54.3,-41.9,-43.3,-50.3,-32.1,-59.2C-20.9,-68.1,-9.5,-77.5,3.6,-78.1";

  return (
    <svg
      viewBox='-100 -100 200 200'
      xmlns='http://www.w3.org/2000/svg'
      className={className}
      style={style}
    >
      <motion.path
        d={path}
        fill='currentColor'
        initial={{ scale: 0.9, rotate: 0 }}
        animate={{
          scale: [0.9, 1, 0.9],
          rotate: [0, 5, -5, 0],
        }}
        transition={{
          duration: 15,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />
    </svg>
  );
}

export function EmptyStateIllustration({
  className = "",
}: {
  className?: string;
}) {
  return (
    <svg
      width='200'
      height='120'
      viewBox='0 0 200 120'
      fill='none'
      xmlns='http://www.w3.org/2000/svg'
      className={className}
    >
      {/* Abstract card shapes representing empty state */}
      <motion.rect
        x='20'
        y='20'
        width='160'
        height='80'
        rx='12'
        stroke='currentColor'
        strokeWidth='1.5'
        strokeDasharray='4 4'
        className='text-[var(--border)]'
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      />
      <motion.circle
        cx='100'
        cy='60'
        r='16'
        stroke='currentColor'
        strokeWidth='1.5'
        className='text-[var(--muted)]'
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 0.2, type: "spring" }}
      />
    </svg>
  );
}

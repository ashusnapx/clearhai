"use client";

import { motion, AnimatePresence } from "framer-motion";
import { createPortal } from "react-dom";
import { useEffect, useState } from "react";
import {
  modalOverlayVariants,
  modalContentVariants,
} from "@/lib/motion/variants";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  size?: "sm" | "md" | "lg";
}

export function Modal({
  isOpen,
  onClose,
  title,
  children,
  size = "md",
}: ModalProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  const sizeClasses = {
    sm: "max-w-sm",
    md: "max-w-lg",
    lg: "max-w-2xl",
  };

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <div className='fixed inset-0 z-50 flex items-center justify-center p-4'>
          {/* Backdrop */}
          <motion.div
            variants={modalOverlayVariants}
            initial='initial'
            animate='animate'
            exit='exit'
            onClick={onClose}
            className='absolute inset-0 bg-black/40 backdrop-blur-sm'
          />

          {/* Modal content */}
          <motion.div
            variants={modalContentVariants}
            initial='initial'
            animate='animate'
            exit='exit'
            className={`relative w-full ${sizeClasses[size]} bg-[var(--card)] rounded-2xl shadow-xl`}
          >
            {/* Header */}
            {title && (
              <div className='flex items-center justify-between p-5 border-b border-[var(--border)]'>
                <h2 className='text-heading'>{title}</h2>
                <button
                  onClick={onClose}
                  className='p-2 rounded-lg hover:bg-[var(--muted)] transition-colors'
                  aria-label='Close'
                >
                  <svg
                    className='w-5 h-5'
                    fill='none'
                    viewBox='0 0 24 24'
                    stroke='currentColor'
                  >
                    <path
                      strokeLinecap='round'
                      strokeLinejoin='round'
                      strokeWidth={2}
                      d='M6 18L18 6M6 6l12 12'
                    />
                  </svg>
                </button>
              </div>
            )}

            {/* Body */}
            <div className='p-5'>{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}

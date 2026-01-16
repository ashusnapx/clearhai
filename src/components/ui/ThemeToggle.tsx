"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "./Button";
import { motion } from "framer-motion";

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className='w-9 h-9' /> // Placeholder to prevent layout shift
    );
  }

  return (
    <Button
      variant='ghost'
      size='sm'
      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
      className='relative w-9 h-9 p-0 overflow-hidden'
    >
      <motion.div
        initial={false}
        animate={{
          scale: theme === "dark" ? 0 : 1,
          rotate: theme === "dark" ? 90 : 0,
        }}
        transition={{ duration: 0.2 }}
        className='absolute'
      >
        <Sun className='h-4 w-4' />
      </motion.div>
      <motion.div
        initial={false}
        animate={{
          scale: theme === "dark" ? 1 : 0,
          rotate: theme === "dark" ? 0 : -90,
        }}
        transition={{ duration: 0.2 }}
        className='absolute'
      >
        <Moon className='h-4 w-4' />
      </motion.div>
      <span className='sr-only'>Toggle theme</span>
    </Button>
  );
}

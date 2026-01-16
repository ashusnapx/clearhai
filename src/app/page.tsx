"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { Logo } from "@/components/ui/Logo";
import { Button } from "@/components/ui/Button";
import { createClient } from "@/lib/supabase/client";
import { User } from "@supabase/supabase-js";
import { ArrowRight, CheckCircle2 } from "lucide-react";

/*
  APPLE-GRADE LANDING PAGE
  - Focus: Typography & Spacing.
  - Motion: Physics-based fades.
  - Trust: No distractions.
*/

export default function LandingPage() {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const checkUser = async () => {
      const supabase = createClient();
      const { data } = await supabase.auth.getUser();
      setUser(data.user);
    };
    checkUser();
  }, []);

  return (
    <div className='min-h-screen bg-background text-foreground flex flex-col font-sans selection:bg-accent/20 selection:text-accent'>
      {/* ── Navigation (Glass) ── */}
      <nav className='fixed top-0 w-full z-50 glass'>
        <div className='container mx-auto px-6 h-16 flex items-center justify-between'>
          <div className='flex items-center gap-2'>
            <Logo size={28} />
            <span className='font-semibold text-lg tracking-tight text-primary'>
              Clear Hai
            </span>
          </div>
          <div className='flex items-center gap-4'>
            <ThemeToggle />
            {user ? (
              <Link href='/dashboard'>
                <Button size='sm' className='rounded-full'>
                  Dashboard
                </Button>
              </Link>
            ) : (
              <div className='flex items-center gap-2'>
                <Link href='/login'>
                  <Button variant='ghost' size='sm'>
                    Login
                  </Button>
                </Link>
                <Link href='/signup'>
                  <Button size='sm'>Sign Up</Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      </nav>

      {/* ── Hero Section (Big Type) ── */}
      <section className='pt-40 pb-20 px-6 flex flex-col items-center text-center relative max-w-5xl mx-auto'>
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.25, 0.1, 0.25, 1] }}
        >
          <h1 className='text-display text-5xl md:text-7xl lg:text-8xl font-semibold tracking-tight text-foreground mb-8'>
            Expenses settled.
            <br />
            <span className='text-muted-foreground'>Relationship saved.</span>
          </h1>

          <p className='text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto mb-12 leading-relaxed'>
            The calmest way to split bills with friends. <br />
            Accurate to the last paisa. Zero stress.
          </p>

          <div className='flex flex-col sm:flex-row items-center justify-center gap-4'>
            {user ? (
              <Link href='/dashboard'>
                <Button
                  size='lg'
                  className='text-lg px-10 h-14 bg-accent hover:bg-accent/90 text-white border-0 ring-offset-2'
                >
                  Go to Dashboard
                </Button>
              </Link>
            ) : (
              <Link href='/signup'>
                <Button
                  size='lg'
                  className='text-lg px-10 h-14 bg-primary text-primary-foreground border-0'
                >
                  Start for Free
                </Button>
              </Link>
            )}
            {!user && (
              <Link href='/login'>
                <Button variant='ios' size='lg' className='group text-lg'>
                  I have an account{" "}
                  <ArrowRight className='ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform' />
                </Button>
              </Link>
            )}
          </div>
        </motion.div>
      </section>

      {/* ── Trust Section (Minimal Grid) ── */}
      <section className='py-24 bg-secondary/30'>
        <div className='container mx-auto px-6'>
          <div className='grid grid-cols-1 md:grid-cols-3 gap-12 max-w-4xl mx-auto'>
            {[
              {
                title: "Paisa Perfect",
                desc: "We use integer math. No floating point errors. Ever.",
              },
              {
                title: "Instant Sync",
                desc: "Changes reflect immediately on everyone's device.",
              },
              {
                title: "Private by Design",
                desc: "Your financial data is seen only by your group.",
              },
            ].map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{
                  delay: i * 0.1,
                  duration: 0.6,
                  ease: [0.25, 0.1, 0.25, 1],
                }}
                className='text-center md:text-left'
              >
                <div className='mb-4 inline-flex items-center justify-center w-10 h-10 rounded-full bg-accent/10 text-accent'>
                  <CheckCircle2 size={20} />
                </div>
                <h3 className='text-xl font-semibold mb-2'>{item.title}</h3>
                <p className='text-muted-foreground leading-relaxed'>
                  {item.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className='py-12 border-t border-border mt-auto bg-background'>
        <div className='container mx-auto px-6 text-center'>
          <p className='text-sm text-muted-foreground'>
            Clear Hai © {new Date().getFullYear()}. Made with care for India 🇮🇳
          </p>
        </div>
      </footer>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { COPY } from "@/lib/copy/hinglish";
import { Button, Card, Logo, ThemeToggle, Skeleton } from "@/components/ui";
import { BalanceSummary } from "@/components/ledger";
import { EmptyStateIllustration } from "@/components/vectors";
import {
  pageVariants,
  listContainerVariants,
  cardVariants,
} from "@/lib/motion/variants";
import { createClient } from "@/lib/supabase/client";
import type { Profile, Group } from "@/lib/types";

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<Profile | null>(null);
  const [groups, setGroups] = useState<Group[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      const supabase = createClient();

      const {
        data: { user: authUser },
      } = await supabase.auth.getUser();

      if (!authUser) {
        router.push("/login");
        return;
      }

      // Get profile
      const { data: profile } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", authUser.id)
        .single();

      if (profile) {
        setUser(profile);
      }

      // Get groups
      const { data: memberGroups } = await supabase
        .from("group_members")
        .select("group_id")
        .eq("user_id", authUser.id);

      if (memberGroups && memberGroups.length > 0) {
        const groupIds = memberGroups.map((m) => m.group_id);
        const { data: groupsData } = await supabase
          .from("groups")
          .select("*")
          .in("id", groupIds)
          .eq("is_active", true);

        if (groupsData) {
          setGroups(groupsData);
        }
      }

      setIsLoading(false);
    }

    loadData();
  }, [router]);

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/");
  };

  if (isLoading) {
    return (
      <div className='min-h-screen relative p-6 bg-background'>
        {/* Header Skeleton */}
        <div className='max-w-3xl mx-auto flex justify-between items-center py-6 border-b border-border/50 mb-10'>
          <div className='flex items-center gap-3'>
            <Skeleton className='h-8 w-8 rounded-full' />
            <div>
              <Skeleton className='h-4 w-24 mb-1' />
              <Skeleton className='h-6 w-48' />
            </div>
          </div>
          <div className='flex gap-4 items-center'>
            <Skeleton className='h-10 w-10 rounded-full' />
            <Skeleton className='h-9 w-20 rounded-full' />
          </div>
        </div>

        {/* Main Content Skeleton */}
        <div className='max-w-3xl mx-auto'>
          {/* Balance Summary Skeleton */}
          <div className='mb-8'>
            <Skeleton className='h-24 w-full rounded-2xl' />
          </div>

          {/* Groups Header Skeleton */}
          <div className='flex justify-between items-center mb-6'>
            <Skeleton className='h-5 w-32' />
            <Skeleton className='h-8 w-24 rounded-full' />
          </div>

          {/* Group Cards Skeleton */}
          <div className='flex flex-col gap-3'>
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className='h-16 w-full rounded-xl' />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      variants={pageVariants}
      initial='initial'
      animate='animate'
      className='min-h-screen bg-background text-foreground'
    >
      {/* Header */}
      <header className='sticky top-0 z-50 glass'>
        <div className='max-w-3xl mx-auto px-6 h-16 flex justify-between items-center'>
          <div className='flex items-center gap-3'>
            <Logo size={24} />
            <div>
              <p className='text-xs font-medium text-muted-foreground uppercase tracking-wider'>
                {COPY.app.name}
              </p>
              <h1 className='text-sm font-semibold text-foreground'>
                {user
                  ? COPY.dashboard.greeting(user?.display_name || "Dost")
                  : COPY.dashboard.title}
              </h1>
            </div>
          </div>
          <div className='flex gap-4 items-center'>
            <ThemeToggle />
            <Button
              variant='ghost'
              size='sm'
              onClick={handleLogout}
              className='text-muted-foreground hover:text-destructive'
            >
              Log out
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className='max-w-3xl mx-auto px-6 py-10'>
        {/* Balance Section */}
        <section className='mb-12'>
          <BalanceSummary totalOwed={0} totalOwe={0} />
        </section>

        {/* Groups Section */}
        <section>
          <div className='flex justify-between items-end mb-6'>
            <h2 className='text-lg font-semibold tracking-tight'>
              {COPY.groups.title}
            </h2>
            {groups.length > 0 && (
              <Link href='/groups/new'>
                <Button size='sm' variant='outline' className='rounded-full'>
                  + {COPY.groups.create}
                </Button>
              </Link>
            )}
          </div>

          {groups.length === 0 ? (
            <Card className='border-dashed border-2 bg-muted/20 shadow-none'>
              <div className='flex flex-col items-center text-center py-12 px-4'>
                <div className='mb-4 p-4 bg-background rounded-full shadow-sm'>
                  <EmptyStateIllustration className='w-16 h-16 opacity-50 grayscale' />
                </div>

                <h3 className='text-base font-medium mb-1'>No groups yet</h3>
                <p className='text-sm text-muted-foreground mb-6 max-w-xs'>
                  Create a group to start adding expenses.
                </p>

                <Link href='/groups/new'>
                  <Button className='rounded-full'>{COPY.groups.create}</Button>
                </Link>
              </div>
            </Card>
          ) : (
            <motion.div
              variants={listContainerVariants}
              initial='initial'
              animate='animate'
              className='flex flex-col gap-2'
            >
              {groups.map((group) => (
                <motion.div key={group.id} variants={cardVariants}>
                  <Link href={`/groups/${group.id}`}>
                    <div className='group flex justify-between items-center p-4 rounded-xl border border-transparent hover:border-border hover:bg-secondary/40 transition-all duration-200 cursor-pointer'>
                      <div className='flex items-center gap-4'>
                        <div className='w-10 h-10 rounded-full bg-secondary flex items-center justify-center text-lg font-medium text-muted-foreground group-hover:bg-background group-hover:text-foreground transition-colors'>
                          {group.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className='text-base font-medium text-foreground group-hover:text-primary transition-colors'>
                            {group.name}
                          </p>
                          {group.description && (
                            <p className='text-sm text-muted-foreground line-clamp-1'>
                              {group.description}
                            </p>
                          )}
                        </div>
                      </div>
                      <span className='text-muted-foreground/30 group-hover:text-muted-foreground transition-colors'>
                        <svg
                          width='16'
                          height='16'
                          viewBox='0 0 24 24'
                          fill='none'
                          stroke='currentColor'
                          strokeWidth='2'
                          strokeLinecap='round'
                          strokeLinejoin='round'
                        >
                          <path d='M9 18l6-6-6-6' />
                        </svg>
                      </span>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </motion.div>
          )}
        </section>
      </main>
    </motion.div>
  );
}

"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { COPY } from "@/lib/copy/hinglish";
import { Button, Logo, ThemeToggle, Skeleton } from "@/components/ui";
import { toast } from "sonner";
import { EmptyStateIllustration } from "@/components/vectors";
import { pageVariants } from "@/lib/motion/variants";
import { createClient } from "@/lib/supabase/client";
import type { Group } from "@/lib/types";

export default function GroupDetailPage() {
  const params = useParams();
  const router = useRouter();
  const groupId = params.id as string;

  const [group, setGroup] = useState<Group | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadGroupData() {
      const supabase = createClient();

      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        router.push("/login");
        return;
      }

      // 1. Fetch group
      const { data: groupData, error: groupError } = await supabase
        .from("groups")
        .select("*")
        .eq("id", groupId)
        .single();

      if (groupError || !groupData) {
        console.error("DEBUG: Group fetch failed.", {
          groupId,
          userId: user.id,
          error: groupError
            ? {
                message: groupError.message,
                code: groupError.code,
                details: groupError.details,
                hint: groupError.hint,
              }
            : "NO_ERROR_OBJECT",
          data: groupData || "DATA_IS_NULL",
        });
        toast.error("Group fetch failed. Please check the console.");
        // Temporarily comment out redirect to allow user to see logs
        // router.push("/dashboard");
        return;
      }

      setGroup(groupData);
      setIsLoading(false);
    }

    loadGroupData();
  }, [groupId, router]);

  const copyInviteLink = () => {
    if (!group?.invite_code) return;
    const link = `${window.location.origin}/invite/${group.invite_code}`;
    navigator.clipboard.writeText(link);
    toast.success("Invite link copied!", {
      description: "Send it to your friends to join the group.",
    });
  };

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/");
  };

  if (isLoading) {
    return (
      <div className='min-h-screen relative p-6 bg-background'>
        <div className='max-w-3xl mx-auto flex flex-col gap-8 py-10'>
          <Skeleton className='h-4 w-24 mb-4' />
          <div className='flex justify-between items-start gap-4'>
            <div className='space-y-2'>
              <Skeleton className='h-10 w-64' />
              <Skeleton className='h-5 w-48 opacity-60' />
            </div>
            <Skeleton className='h-10 w-32 rounded-full' />
          </div>

          <div className='mt-8 pb-4 border-b border-border/50'>
            <div className='flex gap-4'>
              <Skeleton className='h-10 w-32 rounded-full' />
              <Skeleton className='h-10 w-32 rounded-full' />
            </div>
          </div>

          <div className='mt-8 space-y-4'>
            <Skeleton className='h-24 w-full rounded-2xl' />
            <Skeleton className='h-24 w-full rounded-2xl' />
          </div>
        </div>
      </div>
    );
  }

  if (!group) return null;

  return (
    <motion.div
      variants={pageVariants}
      initial='initial'
      animate='animate'
      className='min-h-screen bg-background text-foreground pb-24'
    >
      {/* Shared Apple Header */}
      <header className='sticky top-0 z-50 glass'>
        <div className='max-w-3xl mx-auto px-6 h-16 flex justify-between items-center'>
          <div className='flex items-center gap-3'>
            <Link
              href='/dashboard'
              className='flex items-center gap-3 hover:opacity-80 transition-opacity'
            >
              <Logo size={24} />
              <p className='text-xs font-medium text-muted-foreground uppercase tracking-wider'>
                {COPY.app.name}
              </p>
            </Link>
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

      <div className='max-w-3xl mx-auto px-6 py-10'>
        {/* Navigation */}
        <Link
          href='/dashboard'
          className='inline-flex items-center text-sm font-medium text-muted-foreground hover:text-foreground transition-colors mb-8'
        >
          <svg
            className='mr-1 w-4 h-4'
            viewBox='0 0 24 24'
            fill='none'
            stroke='currentColor'
            strokeWidth='2'
            strokeLinecap='round'
            strokeLinejoin='round'
          >
            <path d='M19 12H5' />
            <path d='M12 19l-7-7 7-7' />
          </svg>
          Back to Dashboard
        </Link>

        {/* Header */}
        <header className='flex flex-col md:flex-row justify-between items-start gap-6 mb-12'>
          <div className='flex-1'>
            <h1 className='text-3xl md:text-4xl font-bold tracking-tight text-foreground mb-2'>
              {group.name}
            </h1>
            {group.description && (
              <p className='text-lg text-muted-foreground leading-relaxed max-w-xl'>
                {group.description}
              </p>
            )}
          </div>

          <Button
            variant='outline'
            size='sm'
            onClick={copyInviteLink}
            className='gap-2 rounded-full border-border/60 hover:border-foreground/20'
          >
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
              <path d='M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71' />
              <path d='M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71' />
            </svg>
            Invite Link
          </Button>
        </header>

        {/* Action Bar */}
        <div className='flex items-center gap-4 mb-10 pb-6 border-b border-border/40'>
          <Button className='rounded-full px-6 shadow-sm'>+ Add Expense</Button>
          <Button variant='secondary' className='rounded-full px-6'>
            Settle Up
          </Button>
        </div>

        {/* Main Content */}
        <main>
          {/* Empty State */}
          <div className='flex flex-col items-center justify-center py-20 text-center border-2 border-dashed border-border/40 rounded-3xl bg-secondary/10'>
            <div className='p-4 bg-background rounded-full shadow-sm mb-4'>
              <EmptyStateIllustration className='w-16 h-16 opacity-40 grayscale' />
            </div>
            <h3 className='text-lg font-medium mb-1 text-foreground'>
              No expenses yet
            </h3>
            <p className='text-muted-foreground mb-6 max-w-xs mx-auto'>
              Expenses added by you or your friends will appear here.
            </p>
            <Button variant='outline' className='rounded-full' disabled>
              Create your first expense
            </Button>
          </div>
        </main>
      </div>
    </motion.div>
  );
}

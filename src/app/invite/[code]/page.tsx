"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { COPY } from "@/lib/copy/hinglish";
import { Button, Card, Logo, Skeleton } from "@/components/ui";
import { toast } from "sonner";
import { pageVariants, fadeInVariants } from "@/lib/motion/variants";
import { createClient } from "@/lib/supabase/client";

export default function InvitePage() {
  const params = useParams();
  const router = useRouter();
  const code = params.code as string;

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isJoining, setIsJoining] = useState(false);

  useEffect(() => {
    async function checkInvite() {
      const supabase = createClient();

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        // Redirect to login, preserving the invite link
        const returnUrl = encodeURIComponent(`/invite/${code}`);
        router.push(`/login?returnTo=${returnUrl}`);
        return;
      }

      setIsLoading(false);
    }

    checkInvite();
  }, [code, router]);

  const handleJoin = async () => {
    setIsJoining(true);
    setError(null);

    try {
      const supabase = createClient();

      const { data: groupId, error: rpcError } = await supabase.rpc(
        "join_group_via_invite",
        {
          code: code,
        }
      );

      if (rpcError) {
        console.error(rpcError);
        setError("Invalid or expired invite code.");
        return;
      }

      if (groupId) {
        toast.success("Welcome aboard!", {
          description: "You have joined the group successfully.",
        });
        router.push(`/groups/${groupId}`);
      } else {
        setError("Something went wrong while joining.");
      }
    } catch (err) {
      console.error(err);
      setError("An unexpected error occurred.");
    } finally {
      setIsJoining(false);
    }
  };

  if (isLoading) {
    return (
      <div className='min-h-screen flex flex-col items-center justify-center p-6 bg-background'>
        <Skeleton className='h-12 w-12 rounded-full mb-6' />
        <Skeleton className='h-8 w-48 mb-2' />
        <Skeleton className='h-4 w-64' />
      </div>
    );
  }

  return (
    <motion.div
      variants={pageVariants}
      initial='initial'
      animate='animate'
      className='min-h-screen flex items-center justify-center bg-background p-6'
    >
      <div className='w-full max-w-sm'>
        <header className='text-center mb-10'>
          <div className='inline-flex items-center gap-2 mb-4'>
            <Logo size={32} />
            <span className='text-lg font-semibold tracking-tight'>
              {COPY.app.name}
            </span>
          </div>
        </header>

        <Card className='p-8 shadow-sm bg-card/50 backdrop-blur-xl border-border/40'>
          <motion.div variants={fadeInVariants} className='text-center'>
            <h1 className='text-2xl font-bold tracking-tight mb-3 text-foreground'>
              You&apos;re Invited
            </h1>
            <p className='text-muted-foreground mb-8 text-base leading-relaxed'>
              A friend has invited you to join their shared ledger group.
            </p>

            {error && (
              <div className='p-3 mb-6 rounded-lg bg-destructive/10 text-destructive text-sm font-medium'>
                {error}
              </div>
            )}

            <div className='space-y-3'>
              <Button
                size='lg'
                className='w-full rounded-xl h-12 text-base'
                isLoading={isJoining}
                onClick={handleJoin}
              >
                Join Group
              </Button>

              <Link href='/dashboard'>
                <Button
                  variant='ghost'
                  className='w-full rounded-xl h-12 text-muted-foreground'
                >
                  Go to Dashboard
                </Button>
              </Link>
            </div>
          </motion.div>
        </Card>
      </div>
    </motion.div>
  );
}

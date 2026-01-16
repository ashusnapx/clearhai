"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { COPY } from "@/lib/copy/hinglish";
import {
  Button,
  Input,
  Card,
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui";
import { pageVariants } from "@/lib/motion/variants";
import { createClient } from "@/lib/supabase/client";
import {
  createGroupSchema,
  type CreateGroupSchema,
} from "@/lib/validations/auth";

export default function NewGroupPage() {
  const router = useRouter();
  const [globalError, setGlobalError] = useState<string | null>(null);

  const form = useForm<CreateGroupSchema>({
    resolver: zodResolver(createGroupSchema),
    defaultValues: {
      name: "",
      description: "",
      currency: "INR",
    },
  });

  const onSubmit = async (values: CreateGroupSchema) => {
    setGlobalError(null);
    try {
      const supabase = createClient();

      // Use the RPC function to create group and add admin atomically
      // This bypasses RLS restrictions on the group_members table for the first member
      // RPC: create_group_with_admin(p_name, p_description, p_currency)
      const { data: groupId, error } = await supabase.rpc(
        "create_group_with_admin",
        {
          p_name: values.name.trim(),
          p_description: values.description?.trim() || null,
          p_currency: values.currency,
        }
      );

      if (error) throw error;

      router.push(`/groups/${groupId}`);
    } catch (e) {
      console.error(e);
      setGlobalError("Kuch gadbad ho gayi. Shayad internet?");
    }
  };

  return (
    <motion.div
      variants={pageVariants}
      initial='initial'
      animate='animate'
      className='min-h-screen bg-background text-foreground'
    >
      <div className='max-w-xl mx-auto px-6 py-12'>
        {/* Header */}
        <header className='mb-10 text-center'>
          <Link
            href='/dashboard'
            className='inline-flex items-center justify-center w-10 h-10 rounded-full bg-secondary text-muted-foreground hover:text-foreground hover:bg-secondary/80 transition-colors mb-6'
          >
            <svg
              width='20'
              height='20'
              viewBox='0 0 24 24'
              fill='none'
              stroke='currentColor'
              strokeWidth='2'
              strokeLinecap='round'
              strokeLinejoin='round'
            >
              <path d='M19 12H5M12 19l-7-7 7-7' />
            </svg>
          </Link>
          <h1 className='text-3xl font-semibold tracking-tight mb-2'>
            {COPY.createGroup.title}
          </h1>
          <p className='text-muted-foreground'>
            Create a shared ledger for your trip or home.
          </p>
        </header>

        {/* Form */}
        <main>
          <Card className='shadow-sm border-border bg-card/50 backdrop-blur-sm'>
            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className='flex flex-col gap-6 p-6'
              >
                <FormField
                  control={form.control}
                  name='name'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{COPY.createGroup.name}</FormLabel>
                      <FormControl>
                        <Input
                          placeholder='e.g. Goa Trip 2024'
                          {...field}
                          className='bg-background'
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name='description'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{COPY.createGroup.description}</FormLabel>
                      <FormControl>
                        <textarea
                          className='flex w-full rounded-xl border border-input bg-background/50 px-3 py-2 text-base shadow-sm backdrop-blur-sm transition-all duration-200 ease-[cubic-bezier(0.25,0.1,0.25,1)] placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:border-transparent disabled:cursor-not-allowed disabled:opacity-50 min-h-[100px] resize-none'
                          placeholder='Example: Flights, hotels, and food expenses...'
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name='currency'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Currency</FormLabel>
                      <FormControl>
                        <div className='flex p-1 bg-secondary rounded-lg'>
                          {(["INR", "USD", "EUR"] as const).map((c) => (
                            <button
                              key={c}
                              type='button'
                              onClick={() => field.onChange(c)}
                              className={`flex-1 text-sm font-medium py-2 rounded-md transition-all ${
                                field.value === c
                                  ? "bg-background text-foreground shadow-sm scale-[0.98]"
                                  : "text-muted-foreground hover:text-foreground"
                              }`}
                            >
                              {c === "INR"
                                ? "₹ INR"
                                : c === "USD"
                                ? "$ USD"
                                : "€ EUR"}
                            </button>
                          ))}
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {globalError && (
                  <div className='p-3 rounded-md bg-destructive/10 text-destructive text-sm font-medium'>
                    {globalError}
                  </div>
                )}

                <div className='flex gap-3 pt-4'>
                  <Link href='/dashboard' className='flex-1'>
                    <Button type='button' variant='ghost' className='w-full'>
                      Cancel
                    </Button>
                  </Link>
                  <Button
                    type='submit'
                    className='flex-1'
                    isLoading={form.formState.isSubmitting}
                  >
                    Create Group
                  </Button>
                </div>
              </form>
            </Form>
          </Card>
        </main>
      </div>
    </motion.div>
  );
}

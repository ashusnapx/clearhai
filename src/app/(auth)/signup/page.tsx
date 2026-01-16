"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createClient } from "@/lib/supabase/client";
import { pageVariants } from "@/lib/motion/variants";
import { signupSchema, type SignupSchema } from "@/lib/validations/auth";

import {
  Button,
  Input,
  Logo,
  ThemeToggle,
  Card,
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui";

export default function SignupPage() {
  const router = useRouter();
  const [globalError, setGlobalError] = useState<string | null>(null);

  const form = useForm<SignupSchema>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
    },
  });

  const onSubmit = async (values: SignupSchema) => {
    setGlobalError(null);
    try {
      const supabase = createClient();

      const { data, error: signUpError } = await supabase.auth.signUp({
        email: values.email,
        password: values.password,
        options: {
          data: {
            display_name: values.name,
          },
        },
      });

      if (signUpError) {
        if (signUpError.message.includes("already registered")) {
          setGlobalError("Is email se pehle se account hai. Login karo.");
        } else {
          setGlobalError("Kuch gadbad ho gayi. Wapas try karo.");
        }
        return;
      }

      if (data.user) {
        await supabase.from("profiles").upsert({
          id: data.user.id,
          display_name: values.name,
        });
      }

      router.push("/dashboard");
    } catch {
      setGlobalError("Kuch gadbad ho gayi");
    }
  };

  return (
    <motion.div
      variants={pageVariants}
      initial='initial'
      animate='animate'
      className='min-h-screen flex items-center justify-center relative overflow-hidden p-6 bg-background text-foreground'
    >
      {/* Navigation */}
      <nav className='absolute top-0 left-0 w-full p-6 flex justify-between items-center z-20'>
        <Link
          href='/'
          className='flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors'
        >
          <Logo size={24} />
          <span className='font-semibold text-sm'>Clear Hai</span>
        </Link>
        <ThemeToggle />
      </nav>

      <div className='w-full max-w-[420px] relative z-10'>
        <div className='flex flex-col space-y-2 text-center mb-10'>
          <h1 className='text-3xl font-semibold tracking-tight'>
            Create your account
          </h1>
          <p className='text-base text-muted-foreground'>
            One place for all your group expenses.
          </p>
        </div>

        <Card className='shadow-none border-0 bg-transparent sm:border sm:bg-card/50 sm:backdrop-blur-xl p-0 sm:p-10'>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className='space-y-5'>
              <FormField
                control={form.control}
                name='name'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className='sr-only'>Name</FormLabel>
                    <FormControl>
                      <Input
                        placeholder='Your Name'
                        {...field}
                        autoComplete='name'
                        className='h-14 bg-background/50'
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name='email'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className='sr-only'>Email</FormLabel>
                    <FormControl>
                      <Input
                        placeholder='name@example.com'
                        {...field}
                        autoComplete='email'
                        className='h-14 bg-background/50'
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name='password'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className='sr-only'>Password</FormLabel>
                    <FormControl>
                      <Input
                        type='password'
                        placeholder='Password'
                        {...field}
                        autoComplete='new-password'
                        className='h-14 bg-background/50'
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {globalError && (
                <div className='p-3 rounded-md bg-destructive/10 text-destructive text-sm font-medium text-center'>
                  {globalError}
                </div>
              )}

              <Button
                type='submit'
                className='w-full h-12 text-base'
                isLoading={form.formState.isSubmitting}
              >
                Continue
              </Button>
            </form>
          </Form>

          <div className='mt-8 text-center text-sm text-muted-foreground'>
            Already have an account?{" "}
            <Link
              href='/login'
              className='text-primary hover:underline font-medium'
            >
              Sign In
            </Link>
          </div>
        </Card>
      </div>
    </motion.div>
  );
}

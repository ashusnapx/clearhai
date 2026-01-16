"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createClient } from "@/lib/supabase/client";
import { pageVariants } from "@/lib/motion/variants";
import { loginSchema, type LoginSchema } from "@/lib/validations/auth";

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

export default function LoginPage() {
  const router = useRouter();
  const [globalError, setGlobalError] = useState<string | null>(null);

  const form = useForm<LoginSchema>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (values: LoginSchema) => {
    setGlobalError(null);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithPassword({
        email: values.email,
        password: values.password,
      });

      if (error) {
        if (error.message.includes("Invalid login credentials")) {
          setGlobalError("Email ya password galat hai");
        } else {
          setGlobalError("Kuch gadbad ho gayi. Wapas try karo.");
        }
        return;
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
            Sign in to Clear Hai
          </h1>
          <p className='text-base text-muted-foreground'>Welcome back, dost.</p>
        </div>

        <Card className='shadow-none border-0 bg-transparent sm:border sm:bg-card/50 sm:backdrop-blur-xl p-0 sm:p-10'>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className='space-y-5'>
              <FormField
                control={form.control}
                name='email'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className='sr-only'>Email</FormLabel>
                    <FormControl>
                      <Input
                        placeholder='Email'
                        {...field}
                        autoComplete='email'
                        className='h-14 bg-background/50'
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className='space-y-2'>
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
                          autoComplete='current-password'
                          className='h-14 bg-background/50'
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className='flex justify-end'>
                  <Link
                    href='/forgot-password'
                    className='text-xs text-muted-foreground hover:text-primary transition-colors'
                  >
                    Forgot password?
                  </Link>
                </div>
              </div>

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
                Sign In
              </Button>
            </form>
          </Form>

          <p className='mt-8 text-sm text-center text-muted-foreground'>
            Don&apos;t have an account?{" "}
            <Link
              href='/signup'
              className='font-medium text-primary hover:underline'
            >
              Sign up
            </Link>
          </p>
        </Card>
      </div>
    </motion.div>
  );
}

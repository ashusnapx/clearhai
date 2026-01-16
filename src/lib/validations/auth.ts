import * as z from "zod";

export const loginSchema = z.object({
  email: z.string().email({ message: "Sahi email daalo bhai" }),
  password: z.string().min(1, { message: "Password to daalo" }),
});

export const signupSchema = z.object({
  name: z
    .string()
    .min(2, { message: "Naam kam se kam 2 akshar ka hona chahiye" }),
  email: z.string().email({ message: "Sahi email daalo bhai" }),
  password: z
    .string()
    .min(8, { message: "Password kam se kam 8 characters ka hona chahiye" }),
});

export const createGroupSchema = z.object({
  name: z.string().min(1, { message: "Group ka naam to rakho kuch" }),
  description: z.string().optional(),
  currency: z.enum(["INR", "USD", "EUR"]),
});

export type LoginSchema = z.infer<typeof loginSchema>;
export type SignupSchema = z.infer<typeof signupSchema>;
export type CreateGroupSchema = z.infer<typeof createGroupSchema>;

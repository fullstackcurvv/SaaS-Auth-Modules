// ─────────────────────────────────────────────────────────────────────────────
// Layer: Validation (Frontend)
// Role:  Zod schemas for all Auth forms.
//        loginSchema  — used by LoginPage
//        signupSchema — used by SignupPage
//        Mirrors the corresponding backend schemas exactly.
//        Used by react-hook-form via @hookform/resolvers/zod.
// ─────────────────────────────────────────────────────────────────────────────
import { z } from "zod";

// ── Login Schema ──────────────────────────────────────────────────────────────
export const loginSchema = z.object({
  email:    z.string().trim().email("Invalid email address").toLowerCase(),
  password: z.string().min(1, "Password is required"),
});

export type LoginFormValues = z.infer<typeof loginSchema>;

// ── Shared password rules (mirrors backend Signup schema) ─────────────────────
const passwordSchema = z
  .string()
  .min(8,  "Password must be at least 8 characters")
  .max(72, "Password must not exceed 72 characters")
  .regex(/[A-Z]/,        "Must contain at least one uppercase letter")
  .regex(/[a-z]/,        "Must contain at least one lowercase letter")
  .regex(/[0-9]/,        "Must contain at least one number")
  .regex(/[^A-Za-z0-9]/, "Must contain at least one special character");

// ── Signup Schema ─────────────────────────────────────────────────────────────
export const signupSchema = z
  .object({
    name:            z.string().trim().min(2, "Name must be at least 2 characters").max(80, "Name must not exceed 80 characters"),
    email:           z.string().trim().email("Invalid email address").toLowerCase(),
    password:        passwordSchema,
    confirmPassword: z.string().min(1, "Please confirm your password"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path:    ["confirmPassword"],
    message: "Passwords do not match",
  });

export type SignupFormValues = z.infer<typeof signupSchema>;

# Validation Agent — Auth / Login Module

> **Role:** Define and verify all Zod schemas for the Login module.
> **Output:** Backend + Frontend validator files
> **Principle:** Zod is the single source of truth — one schema definition, used on both sides.

---

## Your Job

You are the Validation Agent. You write the Zod schemas for the Login module
and ensure they are consistent between backend and frontend.

Login validation is simpler than Signup — no password strength rules,
no name field, no confirmPassword. Just email format + non-empty password.

---

## Task V-1 — Backend Zod Schema

**File:** `SourceCode/Auth/Login/backend/src/validators/auth.validator.js`

```js
const { z } = require("zod");

const loginSchema = z.object({
  email: z
    .string({ required_error: "Email is required" })
    .trim()
    .toLowerCase()
    .email("Invalid email address"),
  password: z
    .string({ required_error: "Password is required" })
    .min(1, "Password is required"),
});

module.exports = { loginSchema };
```

**Rules enforced:**
- `email` — trimmed, lowercased, valid email format (no strength rules for login)
- `password` — non-empty string only (backend does NOT enforce complexity at login; that was only at signup)

**Why no password strength rules at login?**
The stored password was already validated at signup. At login, we just need
a non-empty string to compare against the stored bcrypt hash.

---

## Task V-2 — Frontend Zod Schema

**File:** `SourceCode/Auth/Login/frontend/src/validators/auth.validator.ts`

The frontend schema must match the backend schema exactly for login.
Also include the signup schema so cross-navigation works (SignupPage
lives in the Login frontend).

```ts
import { z } from "zod";

// ─── Login Schema ───────────────────────────────────────────────────────────
export const loginSchema = z.object({
  email: z
    .string({ required_error: "Email is required" })
    .trim()
    .email("Invalid email address")
    .toLowerCase(),
  password: z
    .string({ required_error: "Password is required" })
    .min(1, "Password is required"),
});

export type LoginFormValues = z.infer<typeof loginSchema>;

// ─── Signup Schema (for cross-navigation SignupPage) ─────────────────────────
export const signupSchema = z
  .object({
    name: z
      .string({ required_error: "Name is required" })
      .trim()
      .min(2, "Name must be at least 2 characters")
      .max(80, "Name must be at most 80 characters"),
    email: z
      .string({ required_error: "Email is required" })
      .trim()
      .email("Invalid email address")
      .toLowerCase(),
    password: z
      .string({ required_error: "Password is required" })
      .min(8, "Password must be at least 8 characters")
      .max(72, "Password must be at most 72 characters")
      .regex(/[A-Z]/, "Must contain at least one uppercase letter")
      .regex(/[a-z]/, "Must contain at least one lowercase letter")
      .regex(/[0-9]/, "Must contain at least one digit")
      .regex(/[^A-Za-z0-9]/, "Must contain at least one special character"),
    confirmPassword: z.string({ required_error: "Please confirm your password" }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export type SignupFormValues = z.infer<typeof signupSchema>;
```

---

## Validation Consistency Checklist

Before marking tasks done, verify:

- [ ] Login `email` field: trimmed + lowercased + email format — matches on both BE and FE
- [ ] Login `password` field: non-empty string only (no strength rules) — matches on both BE and FE
- [ ] Backend schema uses `safeParse` via `validate.middleware.js` (not `parse` which throws directly)
- [ ] Frontend schema is passed to `zodResolver` in react-hook-form
- [ ] Error messages are consistent: "Invalid email address", "Password is required"
- [ ] `LoginFormValues` TypeScript type exported from frontend validator
- [ ] No extra fields in login schema (no name, no confirmPassword)

---

## Error Shape Reference

When validation fails, the backend returns:
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    { "field": "email",    "message": "Invalid email address" },
    { "field": "password", "message": "Password is required" }
  ]
}
```

The `validate.middleware.js` maps `result.error.errors` to this shape.
Ensure the field names in error output match the schema field names exactly
(`email`, `password`) so the frontend can display them on the correct fields.

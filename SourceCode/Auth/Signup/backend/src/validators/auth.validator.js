// ─────────────────────────────────────────────────────────────────────────────
// Layer: Validation (Backend)
// Role:  Zod schema for the Auth/Signup input.
//        This is the single source of truth for backend validation rules.
//        The validate() middleware will call schema.parse(req.body) before
//        any controller or service is reached.
// ─────────────────────────────────────────────────────────────────────────────
const { z } = require("zod");

// ── Reusable password rules (mirrors frontend schema exactly) ─────────────────
const passwordRules = z
  .string()
  .min(8,  "Password must be at least 8 characters")
  .max(72, "Password must not exceed 72 characters") // bcrypt silently truncates at 72
  .regex(/[A-Z]/,        "Must contain at least one uppercase letter")
  .regex(/[a-z]/,        "Must contain at least one lowercase letter")
  .regex(/[0-9]/,        "Must contain at least one number")
  .regex(/[^A-Za-z0-9]/, "Must contain at least one special character");

const signupSchema = z.object({
  name:     z.string().trim().min(2, "Name must be at least 2 characters").max(80, "Name must not exceed 80 characters"),
  email:    z.string().trim().toLowerCase().email("Invalid email address"),
  password: passwordRules,
});

module.exports = { signupSchema };

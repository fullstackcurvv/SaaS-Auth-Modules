// ─────────────────────────────────────────────────────────────────────────────
// Layer: Validation (Backend)
// Role:  Zod schema for the Auth/Login input.
//        Single source of truth for backend login validation rules.
//        The validate() middleware calls schema.parse(req.body) before
//        any controller or service is reached.
// ─────────────────────────────────────────────────────────────────────────────
const { z } = require("zod");

const loginSchema = z.object({
  email:    z.string().trim().toLowerCase().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

const signupSchema = z.object({
  name:     z.string().trim().min(2, "Name must be at least 2 characters").max(80, "Name must be at most 80 characters"),
  email:    z.string().trim().toLowerCase().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters").max(128, "Password must be at most 128 characters"),
});

module.exports = { loginSchema, signupSchema };

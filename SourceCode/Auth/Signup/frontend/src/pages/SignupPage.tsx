// ─────────────────────────────────────────────────────────────────────────────
// Page: SignupPage
// Role:  Full interactive signup form with:
//        - Split-screen layout (ImageSlider left, form right)
//        - Password strength meter (5-bar gradient)
//        - Show/hide password toggles
//        - Animated inline field errors (Framer Motion)
//        - Server error banner (409, network errors)
//        - Success state with CheckCircle2
//        - Accessible aria attributes throughout
//        - react-hook-form + zod resolver
// ─────────────────────────────────────────────────────────────────────────────
import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion, AnimatePresence } from "framer-motion";
import axios from "axios";
import {
  Eye, EyeOff, AlertCircle, CheckCircle2, Loader2,
} from "lucide-react";

import { signupSchema, type SignupFormValues } from "@/validators/auth.validator";
import { signupRequest }                        from "@/services/auth.service";
import { Button }                               from "@/components/ui/button";
import { Input }                                from "@/components/ui/input";
import { Label }                                from "@/components/ui/label";
import { ImageSlider }                          from "@/components/ui/image-slider";

// ── Framer Motion variants ─────────────────────────────────────────────────
const containerVariants = {
  hidden:  { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.12, delayChildren: 0.2 },
  },
};
const itemVariants = {
  hidden:  { y: 20, opacity: 0 },
  visible: { y: 0, opacity: 1, transition: { type: "spring", stiffness: 100, damping: 12 } },
};
const errorVariants = {
  hidden:  { opacity: 0, y: -4, height: 0 },
  visible: { opacity: 1, y: 0, height: "auto", transition: { duration: 0.2 } },
  exit:    { opacity: 0, y: -4, height: 0, transition: { duration: 0.15 } },
};

// ── Slider content ─────────────────────────────────────────────────────────
const SLIDES = [
  {
    imageUrl:    "https://images.unsplash.com/photo-1551434678-e076c223a692?w=1200&q=80",
    headline:    "Build faster, ship smarter",
    subheadline: "Production-ready SaaS modules for modern teams.",
  },
  {
    imageUrl:    "https://images.unsplash.com/photo-1467232004584-a241de8bcf5d?w=1200&q=80",
    headline:    "Your workflow, supercharged",
    subheadline: "Drop-in Auth, Billing, and RBAC with zero boilerplate.",
  },
  {
    imageUrl:    "https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=1200&q=80",
    headline:    "Trusted by teams worldwide",
    subheadline: "Join thousands of developers building the next big thing.",
  },
];

// ── Password strength calculator ───────────────────────────────────────────
type StrengthLevel = 0 | 1 | 2 | 3 | 4 | 5;

function calcStrength(password: string): StrengthLevel {
  let score = 0;
  if (password.length >= 8)           score++;
  if (/[A-Z]/.test(password))        score++;
  if (/[a-z]/.test(password))        score++;
  if (/[0-9]/.test(password))        score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  return score as StrengthLevel;
}

const STRENGTH_LABELS: Record<StrengthLevel, string> = {
  0: "",
  1: "Weak",
  2: "Fair",
  3: "Moderate",
  4: "Strong",
  5: "Very strong",
};

const STRENGTH_COLORS: Record<StrengthLevel, string> = {
  0: "bg-border",
  1: "bg-red-500",
  2: "bg-orange-400",
  3: "bg-yellow-400",
  4: "bg-lime-500",
  5: "bg-green-500",
};

// ── Component ──────────────────────────────────────────────────────────────
export default function SignupPage() {
  const [showPassword,        setShowPassword]        = useState(false);
  const [showConfirm,         setShowConfirm]         = useState(false);
  const [serverError,         setServerError]         = useState<string | null>(null);
  const [success,             setSuccess]             = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<SignupFormValues>({
    resolver: zodResolver(signupSchema),
  });

  const passwordValue = watch("password", "");
  const strength      = calcStrength(passwordValue);

  const onSubmit = async (values: SignupFormValues) => {
    setServerError(null);
    try {
      const res = await signupRequest({
        name:     values.name,
        email:    values.email,
        password: values.password,
      });
      // TODO (production): use a proper auth context / global state instead of localStorage
      localStorage.setItem("token", res.token);
      setSuccess(true);
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        const msg = err.response?.data?.message ?? "Something went wrong. Please try again.";
        setServerError(msg);
      } else {
        setServerError("Network error. Please check your connection.");
      }
    }
  };

  // ── Success state ────────────────────────────────────────────────────────
  if (success) {
    return (
      <div className="w-full h-screen flex items-center justify-center bg-background">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 120 }}
          className="flex flex-col items-center gap-4 p-8 rounded-2xl border bg-card shadow-lg text-center max-w-sm"
        >
          <CheckCircle2 className="w-16 h-16 text-green-500" strokeWidth={1.5} />
          <h2 className="text-2xl font-bold text-foreground">Account Created!</h2>
          <p className="text-muted-foreground text-sm">
            Welcome aboard. Your account is ready to go.
          </p>
          <Button
            className="w-full mt-2"
            onClick={() => alert("Navigate to Dashboard — wire up your router here.")}
          >
            Go to Dashboard
          </Button>
        </motion.div>
      </div>
    );
  }

  // ── Main layout ──────────────────────────────────────────────────────────
  return (
    <div className="w-full h-screen grid grid-cols-1 lg:grid-cols-2 bg-background overflow-hidden">

      {/* ── Left panel: Image Slider (desktop only) ── */}
      <div className="hidden lg:block relative">
        <ImageSlider slides={SLIDES} interval={5000} className="h-full" />
      </div>

      {/* ── Right panel: Form ── */}
      <div className="flex flex-col items-center justify-center px-6 py-10 overflow-y-auto">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="w-full max-w-md"
        >
          {/* Header */}
          <motion.div variants={itemVariants} className="mb-8">
            <h1 className="text-3xl font-bold text-foreground">Create your account</h1>
            <p className="text-muted-foreground text-sm mt-1">
              Get started — it only takes a minute.
            </p>
          </motion.div>

          {/* Server error banner */}
          <AnimatePresence>
            {serverError && (
              <motion.div
                variants={errorVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
                className="mb-4 flex items-start gap-2 rounded-md border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive"
                role="alert"
                aria-live="polite"
              >
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                <span>{serverError}</span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Form */}
          <form onSubmit={handleSubmit(onSubmit)} noValidate>

            {/* Full Name */}
            <motion.div variants={itemVariants} className="mb-4">
              <Label htmlFor="name">Full Name</Label>
              <Input
                id="name"
                type="text"
                placeholder="Sumita Sinha"
                autoComplete="name"
                aria-invalid={!!errors.name}
                aria-describedby={errors.name ? "name-error" : undefined}
                className="mt-1"
                {...register("name")}
              />
              <AnimatePresence>
                {errors.name && (
                  <motion.p
                    id="name-error"
                    role="alert"
                    variants={errorVariants}
                    initial="hidden"
                    animate="visible"
                    exit="exit"
                    className="flex items-center gap-1 mt-1 text-xs text-destructive overflow-hidden"
                  >
                    <AlertCircle className="w-3 h-3 shrink-0" />
                    {errors.name.message}
                  </motion.p>
                )}
              </AnimatePresence>
            </motion.div>

            {/* Email */}
            <motion.div variants={itemVariants} className="mb-4">
              <Label htmlFor="email">Email Address</Label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                autoComplete="email"
                aria-invalid={!!errors.email}
                aria-describedby={errors.email ? "email-error" : undefined}
                className="mt-1"
                {...register("email")}
              />
              <AnimatePresence>
                {errors.email && (
                  <motion.p
                    id="email-error"
                    role="alert"
                    variants={errorVariants}
                    initial="hidden"
                    animate="visible"
                    exit="exit"
                    className="flex items-center gap-1 mt-1 text-xs text-destructive overflow-hidden"
                  >
                    <AlertCircle className="w-3 h-3 shrink-0" />
                    {errors.email.message}
                  </motion.p>
                )}
              </AnimatePresence>
            </motion.div>

            {/* Password */}
            <motion.div variants={itemVariants} className="mb-1">
              <Label htmlFor="password">Password</Label>
              <div className="relative mt-1">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  autoComplete="new-password"
                  aria-invalid={!!errors.password}
                  aria-describedby={errors.password ? "password-error" : "password-strength"}
                  className="pr-10"
                  {...register("password")}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              {/* Password strength meter */}
              {passwordValue.length > 0 && (
                <div id="password-strength" className="mt-2" aria-label={`Password strength: ${STRENGTH_LABELS[strength]}`}>
                  <div className="flex gap-1 mb-1">
                    {([1, 2, 3, 4, 5] as StrengthLevel[]).map((bar) => (
                      <div
                        key={bar}
                        className={`h-1 flex-1 rounded-full transition-all duration-300 ${
                          strength >= bar ? STRENGTH_COLORS[strength] : "bg-border"
                        }`}
                      />
                    ))}
                  </div>
                  {strength > 0 && (
                    <p className={`text-xs ${
                      strength <= 1 ? "text-red-500" :
                      strength === 2 ? "text-orange-400" :
                      strength === 3 ? "text-yellow-500" :
                      "text-green-600"
                    }`}>
                      {STRENGTH_LABELS[strength]}
                    </p>
                  )}
                </div>
              )}

              <AnimatePresence>
                {errors.password && (
                  <motion.p
                    id="password-error"
                    role="alert"
                    variants={errorVariants}
                    initial="hidden"
                    animate="visible"
                    exit="exit"
                    className="flex items-center gap-1 mt-1 text-xs text-destructive overflow-hidden"
                  >
                    <AlertCircle className="w-3 h-3 shrink-0" />
                    {errors.password.message}
                  </motion.p>
                )}
              </AnimatePresence>
            </motion.div>

            {/* Confirm Password */}
            <motion.div variants={itemVariants} className="mb-6 mt-4">
              <Label htmlFor="confirmPassword">Confirm Password</Label>
              <div className="relative mt-1">
                <Input
                  id="confirmPassword"
                  type={showConfirm ? "text" : "password"}
                  placeholder="••••••••"
                  autoComplete="new-password"
                  aria-invalid={!!errors.confirmPassword}
                  aria-describedby={errors.confirmPassword ? "confirm-error" : undefined}
                  className="pr-10"
                  {...register("confirmPassword")}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  aria-label={showConfirm ? "Hide confirm password" : "Show confirm password"}
                >
                  {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <AnimatePresence>
                {errors.confirmPassword && (
                  <motion.p
                    id="confirm-error"
                    role="alert"
                    variants={errorVariants}
                    initial="hidden"
                    animate="visible"
                    exit="exit"
                    className="flex items-center gap-1 mt-1 text-xs text-destructive overflow-hidden"
                  >
                    <AlertCircle className="w-3 h-3 shrink-0" />
                    {errors.confirmPassword.message}
                  </motion.p>
                )}
              </AnimatePresence>
            </motion.div>

            {/* Submit */}
            <motion.div variants={itemVariants}>
              <Button
                type="submit"
                className="w-full"
                disabled={isSubmitting}
                aria-label="Create account"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Creating account…
                  </>
                ) : (
                  "Create Account"
                )}
              </Button>
            </motion.div>

          </form>

          {/* Footer */}
          <motion.p variants={itemVariants} className="mt-6 text-center text-sm text-muted-foreground">
            Already have an account?{" "}
            <a href="/login" className="text-primary underline-offset-4 hover:underline font-medium">
              Sign in
            </a>
          </motion.p>

        </motion.div>
      </div>
    </div>
  );
}

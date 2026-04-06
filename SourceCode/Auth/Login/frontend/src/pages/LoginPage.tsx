// ─────────────────────────────────────────────────────────────────────────────
// Page: LoginPage
// Role:  Full interactive login form with:
//        - Split-screen layout (ImageSlider left, form right)
//        - ISKCON Kolkata logo at top of form
//        - "Welcome back!" heading
//        - Show/hide password toggle
//        - Animated inline field errors (Framer Motion)
//        - Server error banner (401, network errors)
//        - Social login placeholders (Facebook, Google)
//        - "Create an account" link → /signup
//        - Footer with copyright + Privacy Policy
//        - react-hook-form + zod resolver
// ─────────────────────────────────────────────────────────────────────────────
import React, { useState } from "react";
import { Link }             from "react-router-dom";
import { useForm }          from "react-hook-form";
import { zodResolver }      from "@hookform/resolvers/zod";
import { motion, AnimatePresence } from "framer-motion";
import axios                from "axios";
import {
  Eye, EyeOff, AlertCircle, CheckCircle2, Loader2,
} from "lucide-react";

import { loginSchema, type LoginFormValues } from "@/validators/auth.validator";
import { loginRequest }                      from "@/services/auth.service";
import { Button }                            from "@/components/ui/button";
import { Input }                             from "@/components/ui/input";
import { Label }                             from "@/components/ui/label";
import { ImageSlider }                       from "@/components/ui/image-slider";

// ── Framer Motion variants ─────────────────────────────────────────────────
const containerVariants = {
  hidden:  { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1, delayChildren: 0.15 },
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

// ── ISKCON Kolkata Logo SVG (inline) ───────────────────────────────────────
function IskconLogo() {
  return (
    <div className="flex flex-col items-center mb-6">
      <div className="w-20 h-20 rounded-full border-2 border-red-700 flex items-center justify-center bg-white shadow-sm overflow-hidden">
        <svg
          viewBox="0 0 100 100"
          xmlns="http://www.w3.org/2000/svg"
          className="w-16 h-16"
          aria-label="ISKCON Kolkata Logo"
        >
          {/* Lotus petals */}
          <g fill="none" stroke="#8B1A1A" strokeWidth="1.5">
            <ellipse cx="50" cy="62" rx="8" ry="14" transform="rotate(0 50 50)" />
            <ellipse cx="50" cy="62" rx="8" ry="14" transform="rotate(45 50 50)" />
            <ellipse cx="50" cy="62" rx="8" ry="14" transform="rotate(90 50 50)" />
            <ellipse cx="50" cy="62" rx="8" ry="14" transform="rotate(135 50 50)" />
            <ellipse cx="50" cy="62" rx="8" ry="14" transform="rotate(180 50 50)" />
            <ellipse cx="50" cy="62" rx="8" ry="14" transform="rotate(225 50 50)" />
            <ellipse cx="50" cy="62" rx="8" ry="14" transform="rotate(270 50 50)" />
            <ellipse cx="50" cy="62" rx="8" ry="14" transform="rotate(315 50 50)" />
          </g>
          {/* Center circle */}
          <circle cx="50" cy="50" r="14" fill="#8B1A1A" />
          {/* ISKCON text area */}
          <text x="50" y="47" textAnchor="middle" fill="white" fontSize="6.5" fontWeight="bold" fontFamily="serif">ISKCON</text>
          <text x="50" y="56" textAnchor="middle" fill="white" fontSize="5" fontFamily="serif">KOLKATA</text>
        </svg>
      </div>
    </div>
  );
}

// ── Facebook Icon ──────────────────────────────────────────────────────────
function FacebookIcon() {
  return (
    <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24" fill="currentColor">
      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
    </svg>
  );
}

// ── Google Icon ────────────────────────────────────────────────────────────
function GoogleIcon() {
  return (
    <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
    </svg>
  );
}

// ── Component ──────────────────────────────────────────────────────────────
export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [serverError,  setServerError]  = useState<string | null>(null);
  const [success,      setSuccess]      = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (values: LoginFormValues) => {
    setServerError(null);
    try {
      const res = await loginRequest({ email: values.email, password: values.password });
      // TODO (production): use a proper auth context / global state instead of localStorage
      localStorage.setItem("token", res.token);
      localStorage.setItem("user",  JSON.stringify(res.user));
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
          <h2 className="text-2xl font-bold text-foreground">Login Successful!</h2>
          <p className="text-muted-foreground text-sm">
            Welcome back. You are now logged in.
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
          {/* ISKCON Kolkata Logo */}
          <motion.div variants={itemVariants}>
            <IskconLogo />
          </motion.div>

          {/* Header */}
          <motion.div variants={itemVariants} className="mb-6 text-center">
            <h1 className="text-3xl font-bold text-foreground">Welcome back!</h1>
            <p className="text-muted-foreground text-sm mt-1">
              Log in to continue learning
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

            {/* Email */}
            <motion.div variants={itemVariants} className="mb-4">
              <Label htmlFor="email" className="sr-only">Email</Label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207" />
                  </svg>
                </span>
                <Input
                  id="email"
                  type="email"
                  placeholder="Email*"
                  autoComplete="email"
                  aria-invalid={!!errors.email}
                  aria-describedby={errors.email ? "email-error" : undefined}
                  className="pl-10"
                  {...register("email")}
                />
              </div>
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
            <motion.div variants={itemVariants} className="mb-2">
              <Label htmlFor="password" className="sr-only">Password</Label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
                  </svg>
                </span>
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Password*"
                  autoComplete="current-password"
                  aria-invalid={!!errors.password}
                  aria-describedby={errors.password ? "password-error" : undefined}
                  className="pl-10 pr-10"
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

            {/* Forgot Password */}
            <motion.div variants={itemVariants} className="flex justify-start mb-5">
              <Link
                to="/forgot-password"
                className="text-sm text-primary hover:underline underline-offset-4"
              >
                Forgot Password?
              </Link>
            </motion.div>

            {/* Submit */}
            <motion.div variants={itemVariants} className="mb-5">
              <Button
                type="submit"
                className="w-full"
                disabled={isSubmitting}
                aria-label="Log in"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Logging in…
                  </>
                ) : (
                  "Log in"
                )}
              </Button>
            </motion.div>

            {/* OR Divider */}
            <motion.div variants={itemVariants} className="relative flex items-center mb-5">
              <div className="flex-grow border-t border-border" />
              <span className="mx-3 text-xs text-muted-foreground font-medium">OR</span>
              <div className="flex-grow border-t border-border" />
            </motion.div>

            {/* Social Login */}
            <motion.div variants={itemVariants} className="grid grid-cols-2 gap-3 mb-6">
              <Button
                type="button"
                variant="outline"
                className="w-full bg-[#1877F2] text-white border-[#1877F2] hover:bg-[#166FE5] hover:text-white"
                onClick={() => alert("Facebook OAuth — wire up your provider here.")}
                aria-label="Log in with Facebook"
              >
                <FacebookIcon />
                Log in with Facebook
              </Button>
              <Button
                type="button"
                variant="outline"
                className="w-full"
                onClick={() => alert("Google OAuth — wire up your provider here.")}
                aria-label="Log in with Google"
              >
                <GoogleIcon />
                Log in with Google
              </Button>
            </motion.div>

          </form>

          {/* Create account link */}
          <motion.p variants={itemVariants} className="text-center text-sm text-muted-foreground mb-6">
            Don't have an account yet?{" "}
            <Link
              to="/signup"
              className="text-primary underline-offset-4 hover:underline font-medium"
            >
              Create an account
            </Link>
          </motion.p>

          {/* Footer */}
          <motion.p variants={itemVariants} className="text-center text-xs text-muted-foreground">
            © 2026 Dot Net Tricks Innovation Pvt. Ltd. | All Rights Reserved.{" "}
            <Link
              to="/privacy-policy"
              className="text-primary hover:underline underline-offset-4"
            >
              Privacy Policy
            </Link>
          </motion.p>

        </motion.div>
      </div>
    </div>
  );
}

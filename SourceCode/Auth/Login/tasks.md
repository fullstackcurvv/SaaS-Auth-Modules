# Login Module — Task Breakdown

> **Module:** Auth / Login
> **Assigned by:** Orchestrator Agent
> **Source:** `spec.md`

This file breaks the Login spec into concrete, assignable tasks.
Each task maps to a specific agent and output file.

---

## 🔧 Backend Agent Tasks

### Task B-1 — Database Config
- **File:** `backend/src/config/db.js`
- **Agent:** Backend
- **Done when:** `connectDB()` exported, connects to `process.env.MONGO_URI`,
  logs host on success, calls `process.exit(1)` on failure

### Task B-2 — User Model (Shared)
- **File:** `backend/src/models/User.js`
- **Agent:** Backend (+ Security review)
- **Fields:** `name`, `email`, `password`, `role`, `isVerified`, `lastLogin`, `timestamps`
- **Done when:** Schema defined, `select: false` on password, `unique` index on email,
  `pre('save')` hook hashes password, `matchPassword` instance method,
  `toJSON` strips `_id/__v/password` and renames to `id`
- **Note:** Shared with Signup module — same MongoDB collection `users`

### Task B-3 — JWT Utility
- **File:** `backend/src/utils/token.util.js`
- **Agent:** Backend (+ Security review)
- **Done when:** `generateToken(payload)` signs with env secret + expiry + issuer/audience,
  `verifyToken(token)` verifies with same claims

### Task B-4 — Auth Service
- **File:** `backend/src/services/auth.service.js`
- **Agent:** Backend
- **Done when:** `loginUser({ email, password })` →
  1. `findOne({ email }).select("+password")`
  2. Generic 401 if not found
  3. `matchPassword` compare — generic 401 if mismatch
  4. Update `lastLogin = new Date()`
  5. `generateToken({ id, email, role })`
  6. Return `{ token, user: user.toJSON() }`

### Task B-5 — Auth Controller
- **File:** `backend/src/controllers/auth.controller.js`
- **Agent:** Backend
- **Done when:** `login` handler wrapped in `asyncHandler`, calls `loginUser`,
  returns 200 with `{ success, message, token, user }`

### Task B-6 — Auth Routes
- **File:** `backend/src/routes/auth.routes.js`
- **Agent:** Backend (Integration review)
- **Done when:** `POST /login` wired as `loginRateLimiter → validate(loginSchema) → login`

### Task B-7 — server.js
- **File:** `backend/server.js`
- **Agent:** Backend (Integration review)
- **Done when:** dotenv loaded, CORS configured from `CLIENT_URL` env var,
  JSON body parsing, health check `/health`, routes mounted at `/api/auth`,
  error handlers last, server listens on `PORT`

---

## ✅ Validation Agent Tasks

### Task V-1 — Backend Zod Schema
- **File:** `backend/src/validators/auth.validator.js`
- **Agent:** Validation
- **Done when:** `loginSchema` exports Zod object with:
  - `email` — trimmed, lowercased, valid email
  - `password` — non-empty string (no strength rules for login)

### Task V-2 — Frontend Zod Schema
- **File:** `frontend/src/validators/auth.validator.ts`
- **Agent:** Validation
- **Done when:** Same rules as V-1, `LoginFormValues` type exported

---

## 🔒 Security Agent Tasks

### Task S-1 — Prevent Credential Enumeration
- **File:** `backend/src/services/auth.service.js`
- **Agent:** Security
- **Done when:** Same error message `"Invalid email or password."` for both
  "user not found" and "wrong password" cases — no field-level hints

### Task S-2 — Harden JWT Utility
- **File:** `backend/src/utils/token.util.js` (shared with Signup)
- **Agent:** Security
- **Done when:** `JWT_SECRET` presence checked before signing,
  `issuer` + `audience` claims present

### Task S-3 — Strict Login Rate Limiter
- **File:** `backend/src/middleware/rateLimiter.middleware.js`
- **Agent:** Security
- **Done when:** 15-min window, **max: 10** (stricter than Signup's 100),
  JSON handler, skip in test env

### Task S-4 — Error Middleware
- **File:** `backend/src/middleware/error.middleware.js`
- **Agent:** Security
- **Done when:** JWT errors → 401, stack trace dev-only,
  no body echo in 500s, Mongoose dup key → 409

---

## 🎨 Frontend Agent Tasks

### Task F-1 — Project Config
- **Files:** `vite.config.ts`, `tsconfig.json`, `tailwind.config.js`,
  `postcss.config.js`, `index.html`, `package.json`
- **Agent:** Frontend
- **Done when:** Vite proxy `/api → localhost:5000`, `@` alias,
  shadcn tokens in Tailwind, title "Log In — SaaS App"

### Task F-2 — CSS Variables
- **File:** `frontend/src/index.css`
- **Agent:** Frontend
- **Done when:** All shadcn HSL variables defined for light + dark mode

### Task F-3 — Utils
- **File:** `frontend/src/lib/utils.ts`
- **Agent:** Frontend
- **Done when:** `cn()` function exported using `clsx + tailwind-merge`

### Task F-4 — UI Components
- **Files:** `frontend/src/components/ui/{button,input,label,image-slider}.tsx`
- **Agent:** Frontend
- **Done when:** All 4 components match the shadcn/OriginUI pattern (shared with Signup)

### Task F-5 — Axios Service
- **File:** `frontend/src/services/auth.service.ts`
- **Agent:** Frontend (Integration review)
- **Done when:** `authApi` instance configured, `loginRequest(payload)` typed and exported,
  `signupRequest` also exported for cross-navigation

### Task F-6 — Login Page
- **File:** `frontend/src/pages/LoginPage.tsx`
- **Agent:** Frontend
- **Done when:**
  - Split-screen layout (ImageSlider + form)
  - ISKCON Kolkata logo SVG (inline, top of form)
  - "Welcome back!" heading + "Log in to continue learning" subheading
  - Email field with @ icon prefix
  - Password field with lock icon prefix + show/hide toggle
  - "Forgot Password?" link → /forgot-password
  - "Log in" button with isSubmitting spinner
  - OR divider
  - Facebook + Google social login buttons (placeholders)
  - "Create an account" → /signup (React Router Link)
  - Footer: copyright + Privacy Policy link
  - Framer Motion animated inline errors
  - Server error banner on 401
  - Success state stores token in localStorage

### Task F-7 — Signup Page (Cross-link support)
- **File:** `frontend/src/pages/SignupPage.tsx`
- **Agent:** Frontend
- **Done when:** Included in Login frontend app so `/signup` route renders
  full signup form (enables "Create an account" navigation without switching apps)

### Task F-8 — App Router + Entry
- **Files:** `frontend/src/App.tsx`, `frontend/src/main.tsx`
- **Agent:** Frontend
- **Done when:** `BrowserRouter` with routes:
  - `/` + `/login` → LoginPage
  - `/signup` → SignupPage
  - `*` → Navigate to /login

---

## 🔗 Integration Agent Tasks

### Task I-1 — API Path Audit
- **Done when:** `/api/auth/login` matches in routes, server mount, and Axios service

### Task I-2 — Env Var Audit
- **Done when:** All vars in backend `.env` + `.env.example`:
  ```
  PORT=5000
  MONGO_URI=mongodb://localhost:27017/saas_modules
  JWT_SECRET=jwt_key
  JWT_EXPIRES_IN=7d
  NODE_ENV=development
  CLIENT_URL=http://localhost:5173
  ```

### Task I-3 — CORS + Proxy Audit
- **Done when:** `CLIENT_URL=http://localhost:5173` in CORS matches Vite dev port,
  Vite proxy target matches `PORT=5000`

### Task I-4 — Response Shape Audit
- **Done when:** `AuthResponse` TS interface matches exact backend JSON output,
  including `lastLogin` field

### Task I-5 — Smoke Test
- **Done when:** Both servers run, `POST /api/auth/login` returns 200 from curl,
  frontend form submits and stores token in localStorage

---

## ✅ Completion Criteria

All tasks above marked done, and:

- [x] `SourceCode/Auth/Login/backend/` has all files
- [x] `SourceCode/Auth/Login/frontend/` has all files
- [x] `HOW_TO_RUN.md` documents quick start, API contract, folder structure
- [x] `.env` values match spec exactly
- [ ] `npm install && npm run dev` works in both directories without error
- [ ] "Log in" link on Signup page navigates to Login page
- [ ] "Create an account" link on Login page navigates to Signup page

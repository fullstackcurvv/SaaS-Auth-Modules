# Signup Module — Task Breakdown

> **Module:** Auth / Signup
> **Assigned by:** Orchestrator Agent
> **Source:** `spec.md`

This file breaks the Signup spec into concrete, assignable tasks.
Each task maps to a specific agent and output file.

---

## 🔧 Backend Agent Tasks

### Task B-1 — Database Config
- **File:** `backend/src/config/db.js`
- **Agent:** Backend
- **Done when:** `connectDB()` exported, connects to `process.env.MONGO_URI`,
  logs host on success, calls `process.exit(1)` on failure

### Task B-2 — User Model
- **File:** `backend/src/models/User.js`
- **Agent:** Backend (+ Security review)
- **Fields:** `name`, `email`, `password`, `role`, `isVerified`, `lastLogin`, `timestamps`
- **Done when:** Schema defined, `select: false` on password, `unique` index on email,
  `pre('save')` hook hashes password, `matchPassword` instance method,
  `toJSON` strips `_id/__v/password` and renames to `id`

### Task B-3 — JWT Utility
- **File:** `backend/src/utils/token.util.js`
- **Agent:** Backend (+ Security review)
- **Done when:** `generateToken(payload)` signs with env secret + expiry + issuer/audience,
  `verifyToken(token)` verifies with same claims

### Task B-4 — Auth Service
- **File:** `backend/src/services/auth.service.js`
- **Agent:** Backend
- **Done when:** `signupUser({ name, email, password })` checks duplicate →
  creates user → generates token → returns `{ token, user: user.toJSON() }`

### Task B-5 — Auth Controller
- **File:** `backend/src/controllers/auth.controller.js`
- **Agent:** Backend
- **Done when:** `signup` handler wrapped in `asyncHandler`, calls `signupUser`,
  returns 201 with `{ success, message, token, user }`

### Task B-6 — Auth Routes
- **File:** `backend/src/routes/auth.routes.js`
- **Agent:** Backend (Integration review)
- **Done when:** `POST /signup` wired as `rateLimiter → validate(signupSchema) → signup`

### Task B-7 — server.js
- **File:** `backend/server.js`
- **Agent:** Backend (Integration review)
- **Done when:** dotenv loaded, CORS configured from env, JSON body parsing,
  health check, routes mounted, error handlers last, server listens on `PORT`

---

## ✅ Validation Agent Tasks

### Task V-1 — Backend Zod Schema
- **File:** `backend/src/validators/auth.validator.js`
- **Agent:** Validation
- **Done when:** `signupSchema` exports Zod object validating `name`, `email`, `password`
  with all rules from spec (trim, lowercase, 8–72 chars, regex rules)

### Task V-2 — Frontend Zod Schema
- **File:** `frontend/src/validators/auth.validator.ts`
- **Agent:** Validation
- **Done when:** Same rules as V-1 + `confirmPassword` refinement,
  `SignupFormValues` type exported

---

## 🔒 Security Agent Tasks

### Task S-1 — Harden User Model
- **File:** `backend/src/models/User.js` (patch)
- **Agent:** Security
- **Done when:** 12 salt rounds confirmed, `isModified` guard in place,
  `select: false` verified, password stripped from `toJSON`

### Task S-2 — Harden JWT Utility
- **File:** `backend/src/utils/token.util.js` (patch)
- **Agent:** Security
- **Done when:** `JWT_SECRET` presence checked before signing,
  `issuer` + `audience` claims present

### Task S-3 — Rate Limiter Middleware
- **File:** `backend/src/middleware/rateLimiter.middleware.js`
- **Agent:** Security
- **Done when:** 15-min window, 100 max, JSON handler, skip in test env

### Task S-4 — Error Middleware (Security Concerns)
- **File:** `backend/src/middleware/error.middleware.js` (patch)
- **Agent:** Security
- **Done when:** Mongo dup key → 409, JWT errors → 401,
  stack trace dev-only, no body echo in 500s

---

## 🎨 Frontend Agent Tasks

### Task F-1 — Project Config
- **Files:** `vite.config.ts`, `tsconfig.json`, `tailwind.config.js`,
  `postcss.config.js`, `index.html`, `package.json`
- **Agent:** Frontend
- **Done when:** Vite proxy `/api → localhost:5000`, `@` alias, shadcn tokens in Tailwind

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
- **Done when:** All 4 components match the shadcn/OriginUI pattern,
  `ImageSlider` has dot navigation and Framer Motion transitions

### Task F-5 — Axios Service
- **File:** `frontend/src/services/auth.service.ts`
- **Agent:** Frontend (Integration review)
- **Done when:** `authApi` instance configured, `signupRequest(payload)` typed and exported

### Task F-6 — Signup Page
- **File:** `frontend/src/pages/SignupPage.tsx`
- **Agent:** Frontend
- **Done when:** Split-screen layout (ImageSlider + form), all 4 fields, password strength
  meter, show/hide toggles, animated field errors, server error banner, success state,
  `react-hook-form` + zod resolver, `isSubmitting` spinner, accessible aria attributes

### Task F-7 — App Router + Entry
- **Files:** `frontend/src/App.tsx`, `frontend/src/main.tsx`
- **Agent:** Frontend
- **Done when:** `BrowserRouter` with `/` and `/signup` routes pointing to `SignupPage`

---

## 🔗 Integration Agent Tasks

### Task I-1 — API Path Audit
- **Done when:** `/api/auth/signup` matches in routes, server mount, and Axios service

### Task I-2 — Env Var Audit
- **Done when:** All vars in backend `.env` + `.env.example`, frontend `.env` correct

### Task I-3 — CORS + Proxy Audit
- **Done when:** `CLIENT_URL` in CORS matches Vite dev port,
  Vite proxy target matches backend PORT

### Task I-4 — Response Shape Audit
- **Done when:** `AuthResponse` TS interface matches exact backend JSON output

### Task I-5 — Smoke Test
- **Done when:** Both servers run, `POST /api/auth/signup` returns 201 from curl,
  frontend form submits and stores token

---

## ✅ Completion Criteria

All tasks above marked done, and:

- [ ] `SourceCode/Auth/Signup/backend/` has all files
- [ ] `SourceCode/Auth/Signup/frontend/` has all files
- [ ] `HOW_TO_RUN.md` documents quick start, API contract, folder structure
- [ ] `npm install && npm run dev` works in both directories without error

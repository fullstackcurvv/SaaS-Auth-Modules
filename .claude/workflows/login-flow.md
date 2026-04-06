# Login Module — Build Workflow

> **Module:** Auth / Login
> **Triggered by:** Orchestrator Agent
> **Input:** `.claude/modules/auth/login/spec.md`
> **Output:** `SourceCode/Auth/Login/`

---

## How to Invoke This Workflow

Tell Claude:

> "Follow `.claude/core/agents/orchestrator.md`.
> Input: `.claude/modules/auth/login/spec.md`.
> Execute: `.claude/workflows/login-flow.md`."

---

## Pre-flight Checks

Before starting any build steps, verify:

- [ ] `.claude/CLAUDE.md` has been read
- [ ] `.claude/modules/auth/login/spec.md` has been read
- [ ] `.claude/modules/auth/login/tasks.md` has been read
- [ ] `SourceCode/Auth/Signup/` exists (reference module for shared patterns)
- [ ] Output directory `SourceCode/Auth/Login/` is accessible for writing

---

## Phase 1 — Backend + Validation Foundation

Run simultaneously (no dependencies between them):

### 1A. Backend Agent
**Prompt:** `.claude/core/agents/backend-agent.md`

Tasks to complete:
- B-1: `backend/src/config/db.js`
- B-2: `backend/src/models/User.js` (copied/adapted from Signup)
- B-3: `backend/src/utils/token.util.js` (copied/adapted from Signup)
- B-4: `backend/src/services/auth.service.js` ← Login-specific
- B-5: `backend/src/controllers/auth.controller.js` ← Login-specific
- B-6: `backend/src/routes/auth.routes.js` ← Login-specific
- B-7: `backend/server.js`

Also creates:
- `backend/src/middleware/validate.middleware.js`
- `backend/src/middleware/error.middleware.js` (draft — Security will patch)
- `backend/.env` + `backend/.env.example`
- `backend/package.json`

### 1B. Validation Agent
**Prompt:** `.claude/core/agents/validation-agent.md`

Tasks to complete:
- V-1: `backend/src/validators/auth.validator.js`
- V-2: `frontend/src/validators/auth.validator.ts`

✅ **Phase 1 done when:** All B-1 through B-7 and V-1, V-2 files exist.

---

## Phase 2 — Security Hardening

**Wait for Phase 1 to complete.**

### Security Agent
**Prompt:** `.claude/core/agents/security-agent.md`

Tasks to complete:
- S-1: Patch `auth.service.js` — verify enumeration prevention
- S-2: Patch `token.util.js` — verify JWT_SECRET check + claims
- S-3: Create `backend/src/middleware/rateLimiter.middleware.js` — max 10
- S-4: Patch `backend/src/middleware/error.middleware.js` — JWT → 401, dup key → 409

✅ **Phase 2 done when:** All S-1 through S-4 verified and patched.

---

## Phase 3 — Frontend Build

**Wait for Phase 2 to complete.**

### Frontend Agent
**Prompt:** `.claude/core/agents/frontend-agent.md`

Tasks to complete:
- F-1: Project config files (vite.config.ts, tsconfig.json, tailwind, package.json, index.html)
- F-2: `frontend/src/index.css` — shadcn CSS variables
- F-3: `frontend/src/lib/utils.ts` — cn() utility
- F-4: UI components (button, input, label, image-slider)
- F-5: `frontend/src/services/auth.service.ts`
- F-6: `frontend/src/pages/LoginPage.tsx` ← Primary deliverable
- F-7: `frontend/src/pages/SignupPage.tsx` ← For /signup cross-navigation
- F-8: `frontend/src/App.tsx` + `frontend/src/main.tsx`

Also creates:
- `frontend/.env`

✅ **Phase 3 done when:** All F-1 through F-8 files exist and TypeScript compiles.

---

## Phase 4 — Integration Audit

**Wait for Phase 3 to complete.**

### Integration Agent
**Prompt:** `.claude/core/agents/integration-agent.md`

Tasks to complete:
- I-1: API path audit (`/api/auth/login` consistent in routes + server + frontend)
- I-2: Env var audit (all 6 vars in `.env` + `.env.example`)
- I-3: CORS + Proxy audit (ports 5000 and 5173 match)
- I-4: Response shape audit (`AuthResponse` includes `lastLogin?`)
- I-5: Smoke test (curl + browser form submit)

✅ **Phase 4 done when:** All audits pass, smoke test confirms 200 response.

---

## Phase 5 — Documentation

Create `SourceCode/Auth/Login/HOW_TO_RUN.md` with:

```markdown
# Auth / Login Module — Quick Start

## Prerequisites
- Node.js v18+
- MongoDB running on localhost:27017

## Backend Setup
cd SourceCode/Auth/Login/backend
npm install
# Edit .env if needed (defaults work for local dev)
npm run dev
# → Server running on http://localhost:5000

## Frontend Setup
cd SourceCode/Auth/Login/frontend
npm install
npm run dev
# → App running on http://localhost:5173

## Test Login API
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"SecurePass@1"}'

## Routes
- GET  /health              → { status: "ok" }
- POST /api/auth/login      → 200 { success, message, token, user }

## Environment Variables
PORT=5000
MONGO_URI=mongodb://localhost:27017/saas_modules
JWT_SECRET=jwt_key
JWT_EXPIRES_IN=7d
NODE_ENV=development
CLIENT_URL=http://localhost:5173
```

---

## Final Completion Checklist

- [ ] All files listed in `tasks.md` are present
- [ ] `SourceCode/Auth/Login/backend/` — complete
- [ ] `SourceCode/Auth/Login/frontend/` — complete
- [ ] `SourceCode/Auth/Login/HOW_TO_RUN.md` — present
- [ ] `.env` matches spec exactly
- [ ] `npm install && npm run dev` works in both directories
- [ ] "Create an account" on Login → navigates to `/signup`
- [ ] "Log in" on Signup → navigates to `/login`
- [ ] `POST /api/auth/login` returns 200 with correct JSON
- [ ] `POST /api/auth/login` returns same 401 for both wrong email and wrong password
- [ ] Rate limiter blocks after 10 attempts

---

## Module Registry Update

After completion, update `.claude/CLAUDE.md`:

```
| Auth / Login    | ✅ Done    | `SourceCode/Auth/Login/`           |
```

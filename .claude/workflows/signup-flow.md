# Signup Module — Execution Workflow

> **File:** `.claude/workflows/signup-flow.md`
> **Purpose:** Step-by-step script Claude follows to build the Signup module end-to-end.
> **Trigger:** Tell Claude — *"Execute the signup workflow"* or *"Follow signup-flow.md"*

---

## How to Invoke

Paste this into a Claude Cowork chat:

```
Read .claude/CLAUDE.md for project context.
Then follow .claude/workflows/signup-flow.md exactly.
Input spec: .claude/modules/auth/signup/spec.md
Task list:  .claude/modules/auth/signup/tasks.md
Output to:  SourceCode/Auth/Signup/
```

---

## Workflow

```
START
  │
  ▼
┌─────────────────────────────────────────────────────────┐
│  PHASE 0 — CONTEXT LOAD                                │
│                                                         │
│  1. Read .claude/CLAUDE.md                             │
│     → Understand workspace, tech stack, conventions    │
│                                                         │
│  2. Read .claude/modules/auth/signup/spec.md           │
│     → Extract: inputs, outputs, rules, API contract    │
│     → Confirm output path: SourceCode/Auth/Signup/     │
│                                                         │
│  3. Read .claude/modules/auth/signup/tasks.md          │
│     → Present task list to user                        │
│     → Confirm before proceeding                        │
└─────────────────────────────────────────────────────────┘
  │
  ▼
┌─────────────────────────────────────────────────────────┐
│  PHASE 1 — BACKEND AGENT                               │
│  Ref: .claude/core/agents/backend-agent.md             │
│                                                         │
│  Create (in order):                                    │
│  ├── backend/src/config/db.js              [Task B-1]  │
│  ├── backend/src/models/User.js            [Task B-2]  │
│  ├── backend/src/utils/token.util.js       [Task B-3]  │
│  ├── backend/src/services/auth.service.js  [Task B-4]  │
│  ├── backend/src/controllers/             [Task B-5]  │
│  │       auth.controller.js                            │
│  ├── backend/src/routes/auth.routes.js    [Task B-6]  │
│  ├── backend/server.js                    [Task B-7]  │
│  └── backend/package.json                             │
│                                                         │
│  ✅ Phase done when all B-* tasks complete             │
└─────────────────────────────────────────────────────────┘
  │
  ▼
┌─────────────────────────────────────────────────────────┐
│  PHASE 2 — VALIDATION AGENT                            │
│  Ref: .claude/core/agents/validation-agent.md          │
│                                                         │
│  Create:                                               │
│  ├── backend/src/validators/              [Task V-1]  │
│  │       auth.validator.js  (Zod, CommonJS)            │
│  └── frontend/src/validators/            [Task V-2]  │
│          auth.validator.ts  (Zod, TypeScript)          │
│                                                         │
│  Rules: email, name, password (same on BE + FE)        │
│  FE only: confirmPassword refinement                   │
│                                                         │
│  ✅ Phase done when both schemas exported & typed       │
└─────────────────────────────────────────────────────────┘
  │
  ▼
┌─────────────────────────────────────────────────────────┐
│  PHASE 3 — SECURITY AGENT                              │
│  Ref: .claude/core/agents/security-agent.md            │
│                                                         │
│  Review & patch:                                        │
│  ├── User.js          → 12 salt rounds, select:false   │
│  ├── token.util.js    → issuer+audience claims         │
│  ├── auth.service.js  → duplicate check before create  │
│  └── error.middleware → 11000→409, JWT→401            │
│                                                         │
│  Create:                                               │
│  └── backend/src/middleware/              [Task S-3]  │
│          rateLimiter.middleware.js                      │
│                                                         │
│  ✅ Phase done when all S-* tasks pass checklist        │
└─────────────────────────────────────────────────────────┘
  │
  ▼
┌─────────────────────────────────────────────────────────┐
│  PHASE 4 — FRONTEND AGENT                              │
│  Ref: .claude/core/agents/frontend-agent.md            │
│                                                         │
│  Create config:                                        │
│  ├── frontend/vite.config.ts    (proxy + @ alias)      │
│  ├── frontend/tsconfig.json     (strict + paths)       │
│  ├── frontend/tailwind.config.js (shadcn tokens)       │
│  ├── frontend/postcss.config.js                        │
│  ├── frontend/index.html                               │
│  └── frontend/package.json                             │
│                                                         │
│  Create source:                                        │
│  ├── src/index.css              (CSS variables)        │
│  ├── src/lib/utils.ts           (cn helper)            │
│  ├── src/services/auth.service.ts (Axios client)       │
│  ├── src/components/ui/         (4 components)         │
│  │   ├── button.tsx                                    │
│  │   ├── input.tsx                                     │
│  │   ├── label.tsx                                     │
│  │   └── image-slider.tsx                              │
│  ├── src/pages/SignupPage.tsx   (full interactive page)│
│  ├── src/App.tsx                (router)               │
│  └── src/main.tsx               (entry)               │
│                                                         │
│  ✅ Phase done when all F-* tasks complete             │
└─────────────────────────────────────────────────────────┘
  │
  ▼
┌─────────────────────────────────────────────────────────┐
│  PHASE 5 — INTEGRATION AGENT                           │
│  Ref: .claude/core/agents/integration-agent.md         │
│                                                         │
│  Audit (in order):                                     │
│  ├── [I-1] API paths match spec across 3 locations     │
│  ├── [I-2] All .env vars present + .env.example clean  │
│  ├── [I-3] CORS origin = CLIENT_URL = Vite port 5173   │
│  ├── [I-4] AuthResponse TS type matches backend JSON   │
│  └── [I-5] Smoke test — curl + browser verified        │
│                                                         │
│  Fix any mismatches found during audit                 │
│                                                         │
│  ✅ Phase done when all I-* tasks pass                  │
└─────────────────────────────────────────────────────────┘
  │
  ▼
┌─────────────────────────────────────────────────────────┐
│  PHASE 6 — MERGE & SAVE                                │
│                                                         │
│  Write HOW_TO_RUN.md with:                             │
│  ├── Quick start commands                              │
│  ├── API contract (curl example)                       │
│  ├── Full folder structure                             │
│  └── Environment variables table                       │
│                                                         │
│  Final folder structure at output path:                │
│  SourceCode/Auth/Signup/                               │
│  ├── backend/  (all BE files)                          │
│  ├── frontend/ (all FE files)                          │
│  └── HOW_TO_RUN.md                                     │
└─────────────────────────────────────────────────────────┘
  │
  ▼
END
  │
  └── Report to user:
      "✅ Auth/Signup module built.
       Backend:  cd SourceCode/Auth/Signup/backend && npm install && npm run dev
       Frontend: cd SourceCode/Auth/Signup/frontend && npm install && npm run dev
       Open: http://localhost:5173"
```

---

## Error Handling During Workflow

| Situation                           | Action                                              |
|-------------------------------------|-----------------------------------------------------|
| Spec is ambiguous                   | Stop. Ask user for clarification before proceeding |
| Agent produces incomplete output    | Re-run that agent only, then continue              |
| TypeScript errors in frontend       | Fix in-place, do not move to next phase            |
| Backend server fails to start       | Debug before calling Integration Agent             |
| API path mismatch found             | Fix backend routes AND frontend service together   |

---

## Reusability Note

This workflow is **module-agnostic**. To build a new module (e.g. Login, RBAC, Billing):

1. Create `.claude/modules/<domain>/<module>/spec.md` with new inputs/outputs/rules
2. Create `.claude/modules/<domain>/<module>/tasks.md` (copy signup tasks, adapt)
3. Create `.claude/workflows/<module>-flow.md` (copy this file, update paths)
4. Tell Claude: *"Execute `.claude/workflows/<module>-flow.md`"*

The 5 agents and their `.md` files are **shared and reused** across all modules.

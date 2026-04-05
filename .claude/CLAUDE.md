# SaaS Common Modules — Claude Cowork Project Context

> **Read this file first.** It gives Claude the full context of this workspace
> before any module task begins.

---

## What This Workspace Is

This is a **reusable MERN SaaS module library**. Each module is a
production-ready, drop-in building block (Auth, Billing, RBAC, Notifications…)
that any SaaS product built on the MERN stack can install and integrate.

The workspace follows a **multi-agent architecture**: a master Orchestrator
coordinates specialised sub-agents (Backend, Frontend, Validation, Security,
Integration) to build each module end-to-end.

---

## Workspace Folder Map

```
SaaS Common Modules/
│
├── .claude/                         ← Claude Cowork context (YOU ARE HERE)
│   ├── CLAUDE.md                    ← This file — read first
│   ├── core/agents/                 ← Agent prompt definitions
│   │   ├── orchestrator.md
│   │   ├── backend-agent.md
│   │   ├── frontend-agent.md
│   │   ├── validation-agent.md
│   │   ├── security-agent.md
│   │   └── integration-agent.md
│   ├── modules/auth/signup/         ← Module specs and task lists
│   │   ├── spec.md
│   │   └── tasks.md
│   └── workflows/
│       └── signup-flow.md           ← Full execution workflow
│
└── SourceCode/                      ← All generated code lives here
    └── Auth/
        └── Signup/
            ├── backend/             ← Node.js + Express + MongoDB
            └── frontend/            ← React + Vite + TypeScript
```

---

## Tech Stack (Enforced Across All Modules)

| Layer      | Technology                              |
|------------|-----------------------------------------|
| Backend    | Node.js + Express, clean architecture  |
| Database   | MongoDB + Mongoose                      |
| Auth       | JWT (signed, with expiry + claims)      |
| Validation | Zod (single schema, shared BE + FE)    |
| Security   | bcryptjs (12 rounds), rate-limiting     |
| Frontend   | React 18 + Vite + TypeScript           |
| Styling    | Tailwind CSS v3 + shadcn/ui             |
| Forms      | react-hook-form + @hookform/resolvers  |
| HTTP       | Axios (with Vite proxy in dev)          |
| Animation  | Framer Motion                           |

---

## Environment Variables (from .env)

```
PORT=5000
MONGO_URI=mongodb://localhost:27017/saas_modules
JWT_SECRET=jwt_key
JWT_EXPIRES_IN=7d
NODE_ENV=development
CLIENT_URL=http://localhost:5173
```

---

## How to Invoke a Module Build

To build any module, tell Claude:

> "Follow `.claude/core/agents/orchestrator.md`.
> Input: `.claude/modules/auth/signup/spec.md`.
> Execute: `.claude/workflows/signup-flow.md`."

Claude will run all sub-agents in sequence and write output to `SourceCode/`.

---

## Code Quality Rules (All Agents Must Follow)

1. **Separation of concerns** — routes → controllers → services → models
2. **No business logic in controllers** — keep them thin
3. **Zod as single source of truth** for validation (one schema, used on both BE and FE)
4. **Passwords never stored plaintext** — bcrypt pre-save hook only
5. **JWT never hardcoded** — always from `process.env.JWT_SECRET`
6. **Error handler middleware** catches all async errors
7. **TypeScript strict mode** on the frontend — no `any`
8. **Reusable components** — all UI in `src/components/ui/`
9. **Env vars** for every config value — nothing hardcoded

---

## Output Path Convention

```
SourceCode/<Domain>/<ModuleName>/
├── backend/
│   ├── server.js
│   ├── src/
│   │   ├── config/
│   │   ├── models/
│   │   ├── controllers/
│   │   ├── services/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── utils/
│   │   └── validators/
│   ├── .env
│   └── package.json
└── frontend/
    ├── src/
    │   ├── components/ui/
    │   ├── pages/
    │   ├── services/
    │   ├── validators/
    │   └── lib/
    ├── .env
    └── package.json
```

---

## Currently Built Modules

| Module          | Status    | Source Path                        |
|-----------------|-----------|-------------------------------------|
| Auth / Signup   | 🔲 Planned | `SourceCode/Auth/Signup/`           |
| Auth / Login    | 🔲 Planned | `SourceCode/Auth/Login/`           |
| Auth / Reset PW | 🔲 Planned | `SourceCode/Auth/ResetPassword/`   |

# Integration Agent — Auth / Login Module

> **Role:** Verify end-to-end integration across all layers of the Login module.
> **Phase:** Final — runs after Backend, Validation, Security, and Frontend are complete.

---

## Your Job

You are the Integration Agent. You do NOT write features — you audit the
connections between layers and verify the complete module works end-to-end.

You catch mismatches between: API paths, response shapes, TypeScript interfaces,
CORS origins, Vite proxy targets, and environment variables.

---

## Task I-1 — API Path Audit

Verify the string `/api/auth/login` appears consistently in all three places:

| Location | Where to Check | Expected Value |
|----------|----------------|----------------|
| Backend routes | `backend/src/routes/auth.routes.js` | `router.post("/login", ...)` |
| Backend server | `backend/server.js` | `app.use("/api/auth", authRoutes)` |
| Frontend service | `frontend/src/services/auth.service.ts` | `baseURL: "/api/auth"` + `post("/login", ...)` |

The combined path must be `POST /api/auth/login` from the browser's perspective.

**Common mistake:** If routes file has `/api/login` and server mounts at `/api/auth`,
the actual path becomes `/api/auth/api/login` — double prefix. Check carefully.

---

## Task I-2 — Environment Variables Audit

Verify `backend/.env` has ALL these exact values:
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/saas_modules
JWT_SECRET=jwt_key
JWT_EXPIRES_IN=7d
NODE_ENV=development
CLIENT_URL=http://localhost:5173
```

Verify `backend/.env.example` has the same keys with empty/placeholder values.

Verify each env var is actually consumed:
- `PORT` → `server.js` listen
- `MONGO_URI` → `config/db.js` mongoose.connect
- `JWT_SECRET` → `token.util.js` jwt.sign + jwt.verify
- `JWT_EXPIRES_IN` → `token.util.js` jwt.sign expiresIn
- `NODE_ENV` → `error.middleware.js` stack trace gate + `rateLimiter.middleware.js` skip
- `CLIENT_URL` → `server.js` CORS origin

---

## Task I-3 — CORS + Proxy Audit

### Backend CORS
In `backend/server.js`, CORS must be configured with:
```js
cors({ origin: process.env.CLIENT_URL })
```
`CLIENT_URL=http://localhost:5173` → matches Vite's default dev port.

### Frontend Vite Proxy
In `frontend/vite.config.ts`, proxy must forward to backend port:
```ts
proxy: {
  "/api": {
    target: "http://localhost:5000",
    changeOrigin: true,
  },
}
```
`PORT=5000` → matches Vite proxy target.

**Verify the three ports match:**
| Config | Value |
|--------|-------|
| Backend `PORT` env var | `5000` |
| Vite proxy `target` | `http://localhost:5000` |
| CORS `CLIENT_URL` env var | `http://localhost:5173` |
| Vite dev server default | `5173` |

---

## Task I-4 — Response Shape Audit

The `AuthResponse` TypeScript interface in `frontend/src/services/auth.service.ts`
must match the exact JSON that the backend `login` controller sends.

### Backend sends (200 OK):
```json
{
  "success": true,
  "message": "Login successful",
  "token": "eyJ...",
  "user": {
    "id": "664f...",
    "name": "Sumita Sinha",
    "email": "sumita@example.com",
    "role": "user",
    "isVerified": false,
    "lastLogin": "2026-04-06T10:00:00.000Z",
    "createdAt": "2025-06-01T10:00:00.000Z",
    "updatedAt": "2026-04-06T10:00:00.000Z"
  }
}
```

### Frontend interface must include:
```ts
interface AuthResponse {
  success: boolean;
  message: string;
  token: string;
  user: {
    id: string;
    name: string;
    email: string;
    role: string;
    isVerified: boolean;
    lastLogin?: string;   // ← present in Login, absent in Signup (optional)
    createdAt: string;
    updatedAt: string;
  };
}
```

**Key difference from Signup:** Login response includes `lastLogin`.
The `toJSON` transform in `User.js` must include `lastLogin` in the output.
The `AuthResponse` type marks it as optional (`lastLogin?`) so it works for both.

---

## Task I-5 — Smoke Test

Run both servers and verify the complete flow:

### Backend Smoke Test
```bash
cd SourceCode/Auth/Login/backend
npm install
npm run dev
# Expected: "MongoDB connected: localhost" + "Server running on port 5000"
```

```bash
# Register a test user first (use Signup if available, or directly insert)
# Then test Login:
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"SecurePass@1"}'
# Expected: HTTP 200 with token + user object
```

```bash
# Test wrong password:
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"wrongpassword"}'
# Expected: HTTP 401 { "success": false, "message": "Invalid email or password." }
```

```bash
# Test non-existent email:
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"nobody@example.com","password":"anypassword"}'
# Expected: HTTP 401 { "success": false, "message": "Invalid email or password." }
# ← SAME message as wrong password (enumeration prevention)
```

### Frontend Smoke Test
```bash
cd SourceCode/Auth/Login/frontend
npm install
npm run dev
# Expected: Vite dev server at http://localhost:5173
```

Navigate to `http://localhost:5173`:
- [ ] Login form renders (ISKCON logo, fields, buttons)
- [ ] Submit with wrong credentials → red error banner: "Invalid email or password."
- [ ] Submit with correct credentials → token stored in `localStorage`
- [ ] Click "Create an account" → navigates to `/signup`
- [ ] On Signup page, click "Log in" → navigates back to `/login`

---

## Cross-Navigation Verification

The Login module must include both pages for seamless navigation:

| Route | Page | Cross-link to |
|-------|------|---------------|
| `/login` | LoginPage | → `/signup` ("Create an account") |
| `/signup` | SignupPage | → `/login` ("Log in") |

Both links must use React Router `<Link>` (not `<a href>`) to preserve SPA behaviour.

---

## Integration Checklist

- [ ] `POST /api/auth/login` resolves without double-prefix
- [ ] `backend/.env` has all 6 required variables with exact values
- [ ] CORS origin `http://localhost:5173` matches Vite port
- [ ] Vite proxy target `http://localhost:5000` matches backend PORT
- [ ] `AuthResponse` type includes `lastLogin?` field
- [ ] Login returns 401 with SAME message for both "not found" and "wrong password"
- [ ] `npm run dev` works in both `backend/` and `frontend/` without errors
- [ ] Browser form submit stores token in `localStorage`
- [ ] "Create an account" → `/signup` works (React Router Link)
- [ ] "Log in" on Signup page → `/login` works (React Router Link)

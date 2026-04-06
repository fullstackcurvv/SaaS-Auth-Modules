# Login Module — Specification

> **Module:** Auth / Login
> **Status:** ✅ Built — `SourceCode/Auth/Login/`
> **Version:** 1.0.0

---

## Goal

Create a reusable, production-ready Login module for MERN SaaS applications.
Any new SaaS product can drop this module in and get a fully working
user authentication system with JWT-based session management immediately.

---

## Inputs

| Field    | Type   | Required | Rules                                  |
|----------|--------|----------|----------------------------------------|
| email    | string | Yes      | Valid email format, trimmed, lowercase |
| password | string | Yes      | Non-empty string (min 1 character)     |

---

## Outputs

| Field  | Type   | Description                                    |
|--------|--------|------------------------------------------------|
| token  | string | Signed JWT (7-day expiry by default)           |
| user   | object | Sanitised user object (no password, no __v)    |

**User object shape:**
```json
{
  "id":         "mongo_object_id",
  "name":       "Sumita Sinha",
  "email":      "user@example.com",
  "role":       "user",
  "isVerified": false,
  "lastLogin":  "2026-04-06T10:00:00.000Z",
  "createdAt":  "2025-01-01T00:00:00.000Z",
  "updatedAt":  "2026-04-06T10:00:00.000Z"
}
```

---

## Business Rules

1. **Email must exist** — return 401 if no account matches the email
2. **Password must match** — bcrypt compare against stored hash
3. **Generic 401 message** — same error for "not found" AND "wrong password" (prevents enumeration)
4. **lastLogin updated** — timestamp set on every successful login
5. **Password never returned** — `select: false` on schema + `toJSON` transform
6. **JWT signed with env secret** — never hardcoded
7. **Strict rate limiting** — 10 requests per 15 minutes per IP (stricter than Signup)
8. **Input sanitised** — Zod parses and coerces all fields before reaching DB

---

## Tech Constraints

| Layer      | Technology                            |
|------------|---------------------------------------|
| Backend    | Node.js v18+ + Express v4             |
| Database   | MongoDB + Mongoose v8                 |
| Auth       | JWT (`jsonwebtoken` v9)               |
| Hashing    | `bcryptjs` v2 (compare only)          |
| Validation | `zod` v3 — both backend and frontend  |
| Rate limit | `express-rate-limit` v7               |
| Frontend   | React 18 + Vite + TypeScript strict   |
| Styling    | Tailwind CSS v3 + shadcn/ui tokens    |
| Forms      | `react-hook-form` + zod resolver      |
| HTTP client| `axios` + Vite dev proxy              |
| Animation  | Framer Motion v11                     |

---

## API Contract

### Endpoint
```
POST /api/auth/login
```

### Request
```json
{
  "email":    "sumita@example.com",
  "password": "SecurePass@1"
}
```

### Success Response — 200 OK
```json
{
  "success": true,
  "message": "Login successful",
  "token":   "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id":         "664f1a2b3c4d5e6f7a8b9c0d",
    "name":       "Sumita Sinha",
    "email":      "sumita@example.com",
    "role":       "user",
    "isVerified": false,
    "lastLogin":  "2026-04-06T10:00:00.000Z",
    "createdAt":  "2025-06-01T10:00:00.000Z",
    "updatedAt":  "2026-04-06T10:00:00.000Z"
  }
}
```

### Error Responses

**400 — Validation Failed**
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    { "field": "email",    "message": "Invalid email address" },
    { "field": "password", "message": "Password is required" }
  ]
}
```

**401 — Invalid Credentials**
```json
{
  "success": false,
  "message": "Invalid email or password."
}
```

**429 — Rate Limited**
```json
{
  "success": false,
  "message": "Too many login attempts from this IP — please try again after 15 minutes."
}
```

**500 — Server Error**
```json
{
  "success": false,
  "message": "Internal Server Error",
  "stack": "..." // development only
}
```

---

## Environment Variables

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/saas_modules
JWT_SECRET=jwt_key
JWT_EXPIRES_IN=7d
NODE_ENV=development
CLIENT_URL=http://localhost:5173
```

---

## Frontend UI

| Element               | Detail                                              |
|-----------------------|-----------------------------------------------------|
| Layout                | Split-screen — ImageSlider left, form right         |
| Logo                  | ISKCON Kolkata (inline SVG, top of form)            |
| Heading               | "Welcome back!"                                     |
| Subheading            | "Log in to continue learning"                       |
| Fields                | Email (@ icon) + Password (lock icon + show/hide)   |
| Links                 | "Forgot Password?" → /forgot-password               |
| Primary CTA           | "Log in" button with loading spinner                |
| Social login          | Facebook + Google buttons (OAuth placeholders)      |
| Crosslink             | "Create an account" → /signup                       |
| Footer                | Copyright + Privacy Policy                          |

---

## Output Path

```
SourceCode/Auth/Login/
├── backend/
└── frontend/
```

---

## Future Enhancements (Not in v1.0)

- [ ] Refresh token with httpOnly cookie
- [ ] "Remember me" persistent session
- [ ] OAuth (Google / Facebook) login
- [ ] Account lockout after N failed attempts
- [ ] Multi-factor authentication (MFA)
- [ ] Audit log of login events

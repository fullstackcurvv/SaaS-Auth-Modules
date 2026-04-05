# Signup Module — Specification

> **Module:** Auth / Signup
> **Status:** ✅ Built — `SourceCode/Auth/Signup/`
> **Version:** 1.0.0

---

## Goal

Create a reusable, production-ready Signup module for MERN SaaS applications.
Any new SaaS product can drop this module in and get a fully working
user registration system with JWT-based authentication immediately.

---

## Inputs

| Field    | Type   | Required | Rules                                               |
|----------|--------|----------|-----------------------------------------------------|
| name     | string | Yes      | 2–80 characters, trimmed                           |
| email    | string | Yes      | Valid email format, unique, stored lowercase        |
| password | string | Yes      | 8–72 chars, uppercase, lowercase, digit, special   |

---

## Outputs

| Field  | Type   | Description                                    |
|--------|--------|------------------------------------------------|
| token  | string | Signed JWT (7-day expiry by default)           |
| user   | object | Sanitised user object (no password, no __v)    |

**User object shape:**
```json
{
  "id":        "mongo_object_id",
  "name":      "Sumita Sinha",
  "email":     "user@example.com",
  "role":      "user",
  "isVerified": false,
  "createdAt": "2025-01-01T00:00:00.000Z",
  "updatedAt": "2025-01-01T00:00:00.000Z"
}
```

---

## Business Rules

1. **Email must be unique** — return 409 Conflict if email already exists
2. **Password must be hashed** — bcrypt with 12 salt rounds, via pre-save hook
3. **Return error if user exists** — before attempting to create, check duplicate
4. **Password never returned** — `select: false` on schema + `toJSON` transform
5. **JWT signed with env secret** — never hardcoded
6. **Rate limiting** — 100 requests per 15 minutes per IP (adjust for prod)
7. **Input sanitised** — Zod parses and coerces all fields before reaching DB

---

## Tech Constraints

| Layer      | Technology                            |
|------------|---------------------------------------|
| Backend    | Node.js v18+ + Express v4             |
| Database   | MongoDB + Mongoose v8                 |
| Auth       | JWT (`jsonwebtoken` v9)               |
| Hashing    | `bcryptjs` v2 (12 rounds)             |
| Validation | `zod` v3 — both backend and frontend  |
| Rate limit | `express-rate-limit` v7               |
| Frontend   | React 18 + Vite + TypeScript strict   |
| Styling    | Tailwind CSS v3 + shadcn/ui tokens    |
| Forms      | `react-hook-form` + zod resolver      |
| HTTP client| `axios` + Vite dev proxy              |

---

## API Contract

### Endpoint
```
POST /api/auth/signup
```

### Request
```json
{
  "name":     "Sumita Sinha",
  "email":    "sumita@example.com",
  "password": "SecurePass@1"
}
```

### Success Response — 201 Created
```json
{
  "success": true,
  "message": "Account created successfully",
  "token":   "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id":         "664f1a2b3c4d5e6f7a8b9c0d",
    "name":       "Sumita Sinha",
    "email":      "sumita@example.com",
    "role":       "user",
    "isVerified": false,
    "createdAt":  "2025-06-01T10:00:00.000Z",
    "updatedAt":  "2025-06-01T10:00:00.000Z"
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
    { "field": "password", "message": "Must contain at least one uppercase letter" }
  ]
}
```

**409 — Duplicate Email**
```json
{
  "success": false,
  "message": "An account with this email already exists."
}
```

**429 — Rate Limited**
```json
{
  "success": false,
  "message": "Too many requests from this IP — please try again after 15 minutes."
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

## Output Path

```
SourceCode/Auth/Signup/
├── backend/
└── frontend/
```

---

## Future Enhancements (Not in v1.0)

- [ ] Email verification flow (`isVerified` field is ready)
- [ ] OAuth (Google / GitHub) signup
- [ ] Refresh token with httpOnly cookie
- [ ] CAPTCHA integration
- [ ] Welcome email on signup

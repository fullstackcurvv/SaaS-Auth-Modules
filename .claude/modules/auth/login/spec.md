# Login Module — Specification

> **Module:** Auth / Login
> **Status:** 🔲 Planned — `SourceCode/Auth/Login/`
> **Version:** 1.0.0

---

## Goal

Create a reusable, production-ready Login module for MERN SaaS applications.
Any new SaaS product can drop this module in and get a fully working
user authentication system (email + password → JWT) immediately.

---

## Inputs

| Field    | Type   | Required | Rules                                               |
|----------|--------|----------|-----------------------------------------------------|
| email    | string | Yes      | Valid email format, stored lowercase                |
| password | string | Yes      | 8–72 chars (validation only — no regex rules on login) |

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

1. **Email must exist** — return 401 Unauthorised if email not found (do not hint which field is wrong)
2. **Password must match** — use `matchPassword()` instance method; return 401 if mismatch
3. **Single ambiguous error** — always return "Invalid email or password" (prevents user enumeration)
4. **Password never returned** — `select: false` on schema + `toJSON` transform
5. **JWT signed with env secret** — never hardcoded
6. **Rate limiting** — 10 requests per 15 minutes per IP on the login endpoint (lower than signup)
7. **Input sanitised** — Zod parses and coerces all fields before reaching DB
8. **Update lastLogin** — set `lastLogin: new Date()` on successful login

---

## Tech Constraints

Same as the Signup module (see `SourceCode/modules/auth/signup/spec.md`).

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
    { "field": "email", "message": "Invalid email address" }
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
  "message": "Too many login attempts — please try again after 15 minutes."
}
```

---

## Environment Variables

Same set as Signup. No new variables required.

---

## Output Path

```
SourceCode/Auth/Login/
├── backend/
└── frontend/
```

---

## Differences from Signup

| Aspect | Signup | Login |
|--------|--------|-------|
| Fields | name + email + password + confirm | email + password only |
| Rate limit | 100/15min | 10/15min |
| Success code | 201 Created | 200 OK |
| Error on bad creds | N/A | 401 (ambiguous) |
| Post-success action | Create user + JWT | JWT + update lastLogin |
| FE form fields | 4 fields + strength meter | 2 fields, no strength meter |

---

## Future Enhancements (Not in v1.0)

- [ ] "Remember me" checkbox → longer JWT expiry or refresh token
- [ ] Failed login attempt counter → lockout after N attempts
- [ ] Login notification email
- [ ] OAuth (Google / GitHub) login

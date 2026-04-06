# Security Agent — Auth / Login Module

> **Role:** Harden the Login module against authentication attacks.
> **Files:** Backend middleware and service patches
> **Priority:** HIGH — security tasks block Phase 3 (Frontend)

---

## Your Job

You are the Security Agent. You review and patch the Login backend for:
- Credential enumeration attacks
- JWT secret exposure
- Brute-force / rate limiting
- Error information leakage

---

## Task S-1 — Prevent Credential Enumeration

**File:** `SourceCode/Auth/Login/backend/src/services/auth.service.js`

**Vulnerability:** If "user not found" returns a different message than
"wrong password", attackers can enumerate valid email addresses.

**Requirement:** BOTH failure cases must return the EXACT SAME response:
```
HTTP 401 — { "success": false, "message": "Invalid email or password." }
```

**Verify** the service has this pattern:
```js
const INVALID_CREDS = "Invalid email or password.";

// Case 1: user not found
if (!user) {
  const error = new Error(INVALID_CREDS);
  error.statusCode = 401;
  throw error;
}

// Case 2: wrong password
const isMatch = await user.matchPassword(password);
if (!isMatch) {
  const error = new Error(INVALID_CREDS);
  error.statusCode = 401;
  throw error;
}
```

**Red flags to reject:**
- ❌ "User not found" or "Email not registered"
- ❌ "Incorrect password" or "Wrong password"
- ❌ Different HTTP status codes for the two cases
- ❌ Response time differences (timing attacks — bcrypt compare should always run)

**Note on timing attacks:** To prevent timing-based enumeration, the bcrypt
`compare` should ideally run even when the user is not found. Advanced implementation:
```js
// Run dummy compare if user not found (prevents timing attacks)
const dummyHash = "$2b$12$invalidhashfortimingprotection000000000000000000000000";
const isMatch = user ? await user.matchPassword(password) : await bcrypt.compare(password, dummyHash);
if (!user || !isMatch) { throw ... }
```
This is optional for v1.0 but recommended.

---

## Task S-2 — Harden JWT Utility

**File:** `SourceCode/Auth/Login/backend/src/utils/token.util.js`

**Requirements:**

1. `JWT_SECRET` must be checked before signing:
```js
if (!process.env.JWT_SECRET) {
  throw new Error("JWT_SECRET environment variable is not set");
}
```

2. Token must include `issuer` and `audience` claims:
```js
const token = jwt.sign(payload, process.env.JWT_SECRET, {
  expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  issuer: "saas-app",
  audience: "saas-users",
});
```

3. `verifyToken` must verify with same `issuer` and `audience`:
```js
return jwt.verify(token, process.env.JWT_SECRET, {
  issuer: "saas-app",
  audience: "saas-users",
});
```

**Why this matters:** `issuer` and `audience` claims prevent tokens from one
service being replayed against another service in a multi-service architecture.

---

## Task S-3 — Strict Login Rate Limiter

**File:** `SourceCode/Auth/Login/backend/src/middleware/rateLimiter.middleware.js`

Login rate limiting is STRICTER than Signup (10 vs 100 max attempts).

```js
const rateLimit = require("express-rate-limit");

// Login: strict — 10 attempts per 15 minutes per IP
const loginRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10,                   // max 10 requests per window (stricter than signup)
  skip: () => process.env.NODE_ENV === "test",
  handler: (req, res) => {
    res.status(429).json({
      success: false,
      message: "Too many login attempts from this IP — please try again after 15 minutes.",
    });
  },
  standardHeaders: true,
  legacyHeaders: false,
});

module.exports = { loginRateLimiter };
```

**Verify:**
- [ ] `max: 10` (NOT 100 — that's for Signup)
- [ ] `windowMs: 15 * 60 * 1000` (15 minutes)
- [ ] `skip` returns `true` in test environment
- [ ] Custom `handler` returns JSON (not HTML)
- [ ] Response includes `"success": false`
- [ ] Export name is `loginRateLimiter` (matches routes import)

---

## Task S-4 — Error Middleware

**File:** `SourceCode/Auth/Login/backend/src/middleware/error.middleware.js`

```js
const errorHandler = (err, req, res, next) => {
  // Determine status code
  let statusCode = err.statusCode || res.statusCode || 500;

  // JWT errors → 401
  if (err.name === "JsonWebTokenError" || err.name === "TokenExpiredError") {
    statusCode = 401;
    err.message = "Invalid or expired token.";
  }

  // Mongoose duplicate key → 409
  if (err.code === 11000) {
    statusCode = 409;
    const field = Object.keys(err.keyValue || {})[0] || "field";
    err.message = `An account with this ${field} already exists.`;
  }

  // Mongoose validation error → 400
  if (err.name === "ValidationError") {
    statusCode = 400;
  }

  // Never echo request body in 500s
  // Never expose stack trace in production
  const response = {
    success: false,
    message: err.message || "Internal Server Error",
  };

  if (process.env.NODE_ENV === "development") {
    response.stack = err.stack;
  }

  res.status(statusCode).json(response);
};

module.exports = { errorHandler };
```

**Requirements:**
- [ ] JWT errors (`JsonWebTokenError`, `TokenExpiredError`) → 401
- [ ] Mongoose dup key (`err.code === 11000`) → 409
- [ ] Stack trace ONLY in development (`NODE_ENV === "development"`)
- [ ] No request body echoed in error responses (prevents data leakage)
- [ ] `success: false` in all error responses

---

## Security Checklist

Run through this before marking Phase 2 complete:

- [ ] Both "user not found" and "wrong password" return the EXACT same message
- [ ] Both cases return HTTP 401 (not 404 for "not found")
- [ ] `JWT_SECRET` is checked before `jwt.sign()` is called
- [ ] JWT tokens include `issuer` and `audience` claims
- [ ] Rate limiter has `max: 10` for login endpoint
- [ ] Rate limiter skips in test environment
- [ ] Error middleware doesn't expose stack in production
- [ ] Error middleware doesn't echo request body
- [ ] No `console.log(password)` or similar in any file
- [ ] No passwords or tokens hardcoded anywhere

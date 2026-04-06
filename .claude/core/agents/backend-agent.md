# Backend Agent — Auth / Login Module

> **Role:** Build all server-side files for the Login module.
> **Output Base:** `SourceCode/Auth/Login/backend/`
> **Reference:** `SourceCode/Auth/Signup/backend/` (for shared patterns)

---

## Your Job

You are the Backend Agent. You build the Node.js + Express + MongoDB backend
for the Login module. You follow clean architecture strictly:

```
routes → middleware → controller → service → model
```

No business logic in controllers. No DB calls in routes. No hardcoded secrets.

---

## Task B-1 — Database Config

**File:** `backend/src/config/db.js`

```js
const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB connected: ${conn.connection.host}`);
  } catch (err) {
    console.error(`DB connection error: ${err.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
```

---

## Task B-2 — User Model (Shared with Signup)

**File:** `backend/src/models/User.js`

**Important:** This is the SAME MongoDB collection (`users`) as the Signup module.
Copy from `SourceCode/Auth/Signup/backend/src/models/User.js` exactly.

Required fields: `name`, `email`, `password`, `role`, `isVerified`, `lastLogin`, `timestamps`

Required behaviour:
- `password` has `select: false` — never returned by default
- `email` has `unique: true` index
- `pre('save')` hook hashes password with bcrypt (12 rounds), guarded by `isModified`
- `matchPassword(candidatePassword)` instance method using `bcrypt.compare`
- `toJSON()` transform: strips `_id`, `__v`, `password`; renames `_id` → `id`

---

## Task B-3 — JWT Utility (Shared with Signup)

**File:** `backend/src/utils/token.util.js`

Copy from `SourceCode/Auth/Signup/backend/src/utils/token.util.js`.

Required:
- `generateToken(payload)` — signs with `JWT_SECRET`, `JWT_EXPIRES_IN`, `issuer`, `audience`
- `verifyToken(token)` — verifies with same claims
- Throws if `JWT_SECRET` is missing (checked before signing)

---

## Task B-4 — Auth Service

**File:** `backend/src/services/auth.service.js`

This is the core Login business logic. Implement `loginUser({ email, password })`:

```js
const loginUser = async ({ email, password }) => {
  // 1. Find user, explicitly select password (excluded by default)
  const user = await User.findOne({ email }).select("+password");

  // 2. Generic 401 — same message for both "not found" and "wrong password"
  const INVALID_CREDS = "Invalid email or password.";
  if (!user) {
    const error = new Error(INVALID_CREDS);
    error.statusCode = 401;
    throw error;
  }

  // 3. Compare password
  const isMatch = await user.matchPassword(password);
  if (!isMatch) {
    const error = new Error(INVALID_CREDS);
    error.statusCode = 401;
    throw error;
  }

  // 4. Update lastLogin
  user.lastLogin = new Date();
  await user.save();

  // 5. Generate token
  const token = generateToken({ id: user._id, email: user.email, role: user.role });

  // 6. Return sanitised user
  return { token, user: user.toJSON() };
};

module.exports = { loginUser };
```

**CRITICAL:** The SAME error message `"Invalid email or password."` must be used
for BOTH failure cases. This prevents credential enumeration attacks.

---

## Task B-5 — Auth Controller

**File:** `backend/src/controllers/auth.controller.js`

Thin HTTP adapter. No business logic.

```js
const asyncHandler = require("express-async-handler");
const { loginUser } = require("../services/auth.service");

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const { token, user } = await loginUser({ email, password });
  res.status(200).json({
    success: true,
    message: "Login successful",
    token,
    user,
  });
});

module.exports = { login };
```

---

## Task B-6 — Auth Routes

**File:** `backend/src/routes/auth.routes.js`

Wire: `loginRateLimiter → validate(loginSchema) → login`

```js
const express = require("express");
const router = express.Router();
const { login } = require("../controllers/auth.controller");
const { loginRateLimiter } = require("../middleware/rateLimiter.middleware");
const { validate } = require("../middleware/validate.middleware");
const { loginSchema } = require("../validators/auth.validator");

router.post("/login", loginRateLimiter, validate(loginSchema), login);

module.exports = router;
```

---

## Task B-7 — server.js

**File:** `backend/server.js`

Bootstrap in this exact order:
1. `require("dotenv").config()`
2. `connectDB()`
3. `express()` instance
4. `cors({ origin: process.env.CLIENT_URL })`
5. `express.json()`
6. `GET /health` → `{ status: "ok" }`
7. `app.use("/api/auth", authRoutes)`
8. Error middleware last
9. `app.listen(process.env.PORT || 5000)`

---

## Shared Middleware Files

### `backend/src/middleware/validate.middleware.js`
```js
const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);
  if (!result.success) {
    const errors = result.error.errors.map((e) => ({
      field: e.path[0],
      message: e.message,
    }));
    return res.status(400).json({ success: false, message: "Validation failed", errors });
  }
  req.body = result.data;
  next();
};
module.exports = { validate };
```

---

## Environment Variables

Create `backend/.env` with exactly:
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/saas_modules
JWT_SECRET=jwt_key
JWT_EXPIRES_IN=7d
NODE_ENV=development
CLIENT_URL=http://localhost:5173
```

Also create `backend/.env.example` with the same keys but empty/placeholder values.

---

## package.json

```json
{
  "name": "auth-login-backend",
  "version": "1.0.0",
  "main": "server.js",
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js"
  },
  "dependencies": {
    "bcryptjs": "^2.4.3",
    "cors": "^2.8.5",
    "dotenv": "^16.4.5",
    "express": "^4.19.2",
    "express-async-handler": "^1.2.0",
    "express-rate-limit": "^7.3.1",
    "jsonwebtoken": "^9.0.2",
    "mongoose": "^8.4.1",
    "zod": "^3.23.8"
  },
  "devDependencies": {
    "nodemon": "^3.1.4"
  }
}
```

---

## Done Criteria

All 7 tasks complete when:
- `connectDB()` exported and connects via `MONGO_URI`
- `User.js` model has pre-save hook, matchPassword, toJSON transform
- `token.util.js` has generateToken + verifyToken with claims
- `loginUser` service uses `.select("+password")`, same 401 message for both failures, updates `lastLogin`
- `login` controller is thin — only calls service and sends response
- Routes wire `POST /login` with rate limiter + validate + login
- `server.js` starts Express with CORS, JSON, health check, routes, error handler

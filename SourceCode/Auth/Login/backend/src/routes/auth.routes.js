// ─────────────────────────────────────────────────────────────────────────────
// Layer: Routing
// Role:  Maps HTTP methods + paths to controller handlers.
//        Middleware chain: rateLimiter → validate(schema) → controller
//        Mounted in server.js under /api/auth → final paths: POST /api/auth/signup, POST /api/auth/login
// ─────────────────────────────────────────────────────────────────────────────
const { Router }        = require("express");
const loginRateLimiter  = require("../middleware/rateLimiter.middleware");
const { validate }      = require("../middleware/validate.middleware");
const { loginSchema, signupSchema }   = require("../validators/auth.validator");
const { signup, login } = require("../controllers/auth.controller");

const router = Router();

// POST /api/auth/signup
router.post("/signup", loginRateLimiter, validate(signupSchema), signup);

// POST /api/auth/login
router.post("/login", loginRateLimiter, validate(loginSchema), login);

module.exports = router;

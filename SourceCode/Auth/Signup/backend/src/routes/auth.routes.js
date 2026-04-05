// ─────────────────────────────────────────────────────────────────────────────
// Layer: Routing
// Role:  Maps HTTP methods + paths to controller handlers.
//        Middleware chain: rateLimiter → validate(schema) → controller
//        Mounted in server.js under /api/auth → final path: POST /api/auth/signup
// ─────────────────────────────────────────────────────────────────────────────
const { Router }       = require("express");
const rateLimiter      = require("../middleware/rateLimiter.middleware");
const { validate }     = require("../middleware/validate.middleware");
const { signupSchema } = require("../validators/auth.validator");
const { signup }       = require("../controllers/auth.controller");

const router = Router();

// POST /api/auth/signup
router.post("/signup", rateLimiter, validate(signupSchema), signup);

module.exports = router;

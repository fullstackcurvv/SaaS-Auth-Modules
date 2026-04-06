// ─────────────────────────────────────────────────────────────────────────────
// Layer: Middleware / Security
// Role:  Express rate limiter for auth/login endpoint.
//        Stricter than signup — login is a brute-force target.
//        Returns JSON (not the default HTML) on limit exceeded.
// ─────────────────────────────────────────────────────────────────────────────
const rateLimit = require("express-rate-limit");

const loginRateLimiter = rateLimit({
  windowMs:        15 * 60 * 1000, // 15-minute sliding window
  max:             10,              // 10 attempts per window per IP (strict for login)
  standardHeaders: true,            // expose RateLimit-* headers to clients
  legacyHeaders:   false,           // disable deprecated X-RateLimit-* headers
  handler: (_req, res) => {
    res.status(429).json({
      success: false,
      message: "Too many login attempts from this IP — please try again after 15 minutes.",
    });
  },
  skip: (req) => process.env.NODE_ENV === "test", // skip in test env to avoid flaky tests
});

module.exports = loginRateLimiter;

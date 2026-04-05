// ─────────────────────────────────────────────────────────────────────────────
// Layer: Middleware / Security
// Role:  Express rate limiter for auth endpoints.
//        Prevents brute-force and credential-stuffing attacks.
//        Returns JSON (not the default HTML) on limit exceeded.
// ─────────────────────────────────────────────────────────────────────────────
const rateLimit = require("express-rate-limit");

const authRateLimiter = rateLimit({
  windowMs:       15 * 60 * 1000, // 15-minute sliding window
  max:            100,             // 100 requests per window (reduce to ~10 in production)
  standardHeaders: true,           // expose RateLimit-* headers to clients
  legacyHeaders:  false,           // disable deprecated X-RateLimit-* headers
  handler: (_req, res) => {
    res.status(429).json({
      success: false,
      message: "Too many requests from this IP — please try again after 15 minutes.",
    });
  },
  skip: (req) => process.env.NODE_ENV === "test", // skip in test env to avoid flaky tests
});

// TODO (production): lower max to ~10 and consider express-slow-down for progressive delays

module.exports = authRateLimiter;

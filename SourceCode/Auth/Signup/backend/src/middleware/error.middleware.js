// ─────────────────────────────────────────────────────────────────────────────
// Layer: Middleware / Error Handling
// Role:  Global error handler. Must be registered LAST in server.js.
//        Maps known error types to appropriate HTTP status codes.
//        Stack trace only exposed in development mode.
// ─────────────────────────────────────────────────────────────────────────────

/**
 * 404 Not Found — catches requests that don't match any route.
 */
const notFound = (req, res, next) => {
  const error = new Error(`Not Found — ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
};

/**
 * Global error handler.
 * Handles: Mongoose dup key, Mongoose validation, JWT errors, custom, and fallback 500.
 */
// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, _next) => {
  let statusCode = err.statusCode || 500;
  let message    = err.message    || "Internal Server Error";

  // ── Mongoose duplicate key (e.g. unique email) → 409 Conflict ────────────
  if (err.code === 11000) {
    statusCode = 409;
    const field = Object.keys(err.keyValue || {})[0] || "field";
    message = `An account with this ${field} already exists.`;
  }

  // ── Mongoose validation error → 400 Bad Request ───────────────────────────
  if (err.name === "ValidationError") {
    statusCode = 400;
    message = Object.values(err.errors)
      .map((e) => e.message)
      .join(", ");
  }

  // ── JWT errors → 401 Unauthorised ─────────────────────────────────────────
  if (err.name === "JsonWebTokenError" || err.name === "TokenExpiredError") {
    statusCode = 401;
    message = "Invalid or expired token";
  }

  // ── Never echo req.body in error responses (may contain passwords) ────────
  res.status(statusCode).json({
    success: false,
    message,
    // Stack trace in development only — never expose in production
    ...(process.env.NODE_ENV === "development" && { stack: err.stack }),
  });
};

module.exports = { notFound, errorHandler };

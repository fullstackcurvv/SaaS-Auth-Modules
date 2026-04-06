// ─────────────────────────────────────────────────────────────────────────────
// Layer: Middleware / Validation
// Role:  Generic Zod middleware factory.
//        Parses req.body against the given schema, mutates req.body
//        with sanitised values, and calls next().
//        On ZodError: returns a structured 400 response.
// ─────────────────────────────────────────────────────────────────────────────
const { ZodError } = require("zod");

/**
 * Zod validation middleware factory.
 * @param {import("zod").ZodSchema} schema
 * @returns Express middleware
 */
const validate = (schema) => (req, res, next) => {
  try {
    req.body = schema.parse(req.body); // replaces body with Zod-cleaned, coerced values
    next();
  } catch (err) {
    if (err instanceof ZodError) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: err.errors.map((e) => ({
          field:   e.path.join("."),
          message: e.message,
        })),
      });
    }
    next(err); // unexpected error — forward to global error handler
  }
};

module.exports = { validate };

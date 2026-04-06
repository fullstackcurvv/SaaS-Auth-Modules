// ─────────────────────────────────────────────────────────────────────────────
// Layer: Utility / Auth
// Role:  Centralised JWT helpers.
//        generateToken — signs a payload.
//        verifyToken   — verifies and decodes.
//        All secrets come from environment variables — never hardcoded.
// ─────────────────────────────────────────────────────────────────────────────
const jwt = require("jsonwebtoken");

/**
 * Sign a JWT for the given payload.
 * @param {object} payload - Data to embed (e.g. { id, email, role })
 * @returns {string} Signed JWT string
 */
const generateToken = (payload) => {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is not defined in environment variables");
  }
  return jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
    issuer:   "saas-common-modules",  // prevents token reuse across services
    audience: "saas-client",
  });
};

/**
 * Verify a JWT and return the decoded payload.
 * @param {string} token
 * @returns {object} Decoded payload
 * @throws JsonWebTokenError | TokenExpiredError
 */
const verifyToken = (token) => {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is not defined in environment variables");
  }
  return jwt.verify(token, process.env.JWT_SECRET, {
    issuer:   "saas-common-modules",
    audience: "saas-client",
  });
};

module.exports = { generateToken, verifyToken };

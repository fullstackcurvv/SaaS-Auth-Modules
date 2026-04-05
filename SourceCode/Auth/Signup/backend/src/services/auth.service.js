// ─────────────────────────────────────────────────────────────────────────────
// Layer: Business Logic / Service
// Role:  All Auth business rules live here.
//        Controllers stay thin — they only call this layer.
//        No req/res access — this layer is transport-agnostic.
// ─────────────────────────────────────────────────────────────────────────────
const User          = require("../models/User");
const { generateToken } = require("../utils/token.util");

/**
 * Register a new user.
 * @param {{ name: string, email: string, password: string }} data
 * @returns {{ token: string, user: object }}
 * @throws 409 if email already exists
 */
const signupUser = async ({ name, email, password }) => {
  // ── Guard: check for duplicate email before attempting to create ─────────
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    const error = new Error("An account with this email already exists.");
    error.statusCode = 409;
    throw error;
  }

  // ── Create user (password hashed by pre-save hook in User model) ─────────
  const user = await User.create({ name, email, password });

  // ── Sign JWT with user id, email, and role ───────────────────────────────
  const token = generateToken({ id: user._id, email: user.email, role: user.role });

  return { token, user: user.toJSON() };
};

module.exports = { signupUser };

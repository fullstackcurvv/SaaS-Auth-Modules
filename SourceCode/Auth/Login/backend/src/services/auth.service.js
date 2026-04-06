// ─────────────────────────────────────────────────────────────────────────────
// Layer: Business Logic / Service
// Role:  All Login business rules live here.
//        Controllers stay thin — they only call this layer.
//        No req/res access — transport-agnostic.
// ─────────────────────────────────────────────────────────────────────────────
const User              = require("../models/User");
const { generateToken } = require("../utils/token.util");

/**
 * Register a new user.
 * @param {{ name: string, email: string, password: string }} data
 * @returns {{ token: string, user: object }}
 * @throws 400 on duplicate email or validation errors
 */
const signupUser = async ({ name, email, password }) => {
  // ── Check if user already exists ──────────────────────────────────────────
  let user = await User.findOne({ email });
  if (user) {
    const error = new Error("Email already registered.");
    error.statusCode = 400;
    throw error;
  }

  // ── Create new user ──────────────────────────────────────────────────────
  user = new User({ name, email, password });
  await user.save(); // password is hashed in pre-save hook

  // ── Sign JWT with user id, email, and role ───────────────────────────────
  const token = generateToken({ id: user._id, email: user.email, role: user.role });

  return { token, user: user.toJSON() };
};

/**
 * Authenticate an existing user.
 * @param {{ email: string, password: string }} data
 * @returns {{ token: string, user: object }}
 * @throws 401 on invalid credentials (generic message — no field enumeration)
 */
const loginUser = async ({ email, password }) => {
  // ── Find user and explicitly select password (excluded by default) ─────────
  const user = await User.findOne({ email }).select("+password");

  // ── Security: use same generic message for both "not found" and "wrong pw" ─
  //    This prevents account enumeration attacks.
  const INVALID_CREDS = "Invalid email or password.";

  if (!user) {
    const error = new Error(INVALID_CREDS);
    error.statusCode = 401;
    throw error;
  }

  // ── Compare candidate password against stored bcrypt hash ─────────────────
  const isMatch = await user.matchPassword(password);
  if (!isMatch) {
    const error = new Error(INVALID_CREDS);
    error.statusCode = 401;
    throw error;
  }

  // ── Update lastLogin timestamp ────────────────────────────────────────────
  user.lastLogin = new Date();
  await user.save();

  // ── Sign JWT with user id, email, and role ───────────────────────────────
  const token = generateToken({ id: user._id, email: user.email, role: user.role });

  return { token, user: user.toJSON() };
};

module.exports = { signupUser, loginUser };

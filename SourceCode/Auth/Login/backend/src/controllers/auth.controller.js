// ─────────────────────────────────────────────────────────────────────────────
// Layer: Controller
// Role:  Thin HTTP adapter.
//        Receives validated req.body, delegates to the service,
//        and shapes the HTTP response. No business logic here.
// ─────────────────────────────────────────────────────────────────────────────
const asyncHandler = require("express-async-handler");
const { signupUser, loginUser } = require("../services/auth.service");

/**
 * POST /api/auth/signup
 * Registers a new user and returns a signed JWT + sanitised user object.
 */
const signup = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body; // already validated + sanitised by Zod middleware

  const { token, user } = await signupUser({ name, email, password });

  res.status(201).json({
    success: true,
    message: "Account created successfully",
    token,
    user,
  });
});

/**
 * POST /api/auth/login
 * Authenticates an existing user and returns a signed JWT + sanitised user object.
 */
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body; // already validated + sanitised by Zod middleware

  const { token, user } = await loginUser({ email, password });

  res.status(200).json({
    success: true,
    message: "Login successful",
    token,
    user,
  });
});

module.exports = { signup, login };

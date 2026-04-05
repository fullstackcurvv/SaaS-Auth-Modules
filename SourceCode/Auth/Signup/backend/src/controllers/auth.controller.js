// ─────────────────────────────────────────────────────────────────────────────
// Layer: Controller
// Role:  Thin HTTP adapter.
//        Receives validated req.body, delegates to the service,
//        and shapes the HTTP response. No business logic here.
// ─────────────────────────────────────────────────────────────────────────────
const asyncHandler  = require("express-async-handler");
const { signupUser } = require("../services/auth.service");

/**
 * POST /api/auth/signup
 * Creates a new user account and returns a signed JWT + sanitised user object.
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

module.exports = { signup };

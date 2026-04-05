// ─────────────────────────────────────────────────────────────────────────────
// Entry Point: Express Application Server
// Role:  Bootstraps the server — dotenv, middleware, routes, error handlers.
//        All config from environment variables — nothing hardcoded.
// ─────────────────────────────────────────────────────────────────────────────
require("dotenv").config(); // must be first — loads env vars before any module uses them

const express    = require("express");
const cors       = require("cors");
const connectDB  = require("./src/config/db");
const authRoutes = require("./src/routes/auth.routes");
const { notFound, errorHandler } = require("./src/middleware/error.middleware");

// ── Connect to MongoDB ────────────────────────────────────────────────────────
connectDB();

const app = express();

// ── Security: CORS — explicit origin only (not "*") ──────────────────────────
app.use(
  cors({
    origin:      process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true, // required for cookie/auth header support
  })
);

// TODO (production): add helmet() for security headers
// const helmet = require("helmet");
// app.use(helmet());

// ── Body parsing ──────────────────────────────────────────────────────────────
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ── Health check ──────────────────────────────────────────────────────────────
app.get("/health", (_req, res) => {
  res.json({ status: "ok", env: process.env.NODE_ENV, timestamp: new Date().toISOString() });
});

// ── Routes ────────────────────────────────────────────────────────────────────
app.use("/api/auth", authRoutes);

// ── Error handlers (must be last) ────────────────────────────────────────────
app.use(notFound);
app.use(errorHandler);

// ── Start server ─────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(
    `🚀  Auth-Signup service running in ${process.env.NODE_ENV || "development"} mode on port ${PORT}`
  );
});

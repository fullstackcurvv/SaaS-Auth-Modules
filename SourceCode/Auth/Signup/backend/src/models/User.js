// ─────────────────────────────────────────────────────────────────────────────
// Layer: Data / Model
// Role:  Mongoose schema for the User entity.
//        Handles password hashing via pre-save hook.
//        Strips sensitive fields from all JSON serialisations.
// ─────────────────────────────────────────────────────────────────────────────
const mongoose = require("mongoose");
const bcrypt   = require("bcryptjs");

const userSchema = new mongoose.Schema(
  {
    name: {
      type:     String,
      required: [true, "Name is required"],
      trim:     true,
      minlength: 2,
      maxlength: 80,
    },
    email: {
      type:     String,
      required: [true, "Email is required"],
      unique:   true,          // DB-level uniqueness guard
      lowercase: true,
      trim:     true,
    },
    password: {
      type:     String,
      required: [true, "Password is required"],
      select:   false,         // never returned in queries by default
    },
    role: {
      type:    String,
      enum:    ["user", "admin"],
      default: "user",
    },
    isVerified: {
      type:    Boolean,
      default: false,
      // TODO (production): wire up email verification flow
    },
    lastLogin: {
      type: Date,
    },
  },
  {
    timestamps: true, // adds createdAt + updatedAt automatically
  }
);

// ── Pre-save hook: hash password only when it is new or modified ──────────────
userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next(); // guard: skip on unrelated saves
  const salt = await bcrypt.genSalt(12);           // 12 rounds (security requirement)
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// ── Instance method: compare a candidate password against the stored hash ────
userSchema.methods.matchPassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// ── toJSON transform: rename _id → id, strip __v and password ────────────────
userSchema.set("toJSON", {
  virtuals: true,
  transform: (_doc, ret) => {
    ret.id = ret._id;
    delete ret._id;
    delete ret.__v;
    delete ret.password; // safety net — password should already be excluded
    return ret;
  },
});

module.exports = mongoose.model("User", userSchema);

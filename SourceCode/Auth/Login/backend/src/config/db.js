// ─────────────────────────────────────────────────────────────────────────────
// Layer: Infrastructure / Database Configuration
// Role:  Connects the application to MongoDB using Mongoose.
//        Exported as connectDB() — called once at server start.
// ─────────────────────────────────────────────────────────────────────────────
const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`✅  MongoDB connected: ${conn.connection.host}`);
  } catch (err) {
    console.error(`❌  MongoDB connection error: ${err.message}`);
    process.exit(1); // fail fast — do not start server without a DB connection
  }
};

module.exports = connectDB;

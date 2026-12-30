const mongoose = require("mongoose");

/**
 * Connects the application to MongoDB using the URI in MONGODB_URI.
 * Exits the process if the initial connection fails so errors are obvious early.
 */
async function connectDB() {
  const mongoUri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/todo_app";

  try {
    await mongoose.connect(mongoUri);
    console.log("Connected to MongoDB");
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
    process.exit(1);
  }
}

module.exports = connectDB;

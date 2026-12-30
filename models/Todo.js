const mongoose = require("mongoose");

/**
 * Todo Schema
 * Each task has a short title, a completion flag, and automatic timestamps.
 */
const todoSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Task title is required"],
      trim: true,
      maxlength: [200, "Task title cannot exceed 200 characters"],
    },
    completed: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true, // Automatically adds createdAt and updatedAt fields
  }
);

module.exports = mongoose.model("Todo", todoSchema);

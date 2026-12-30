const express = require("express");
const mongoose = require("mongoose");
const Todo = require("../models/Todo");

const router = express.Router();

/**
 * Route 1: GET /api/todos
 * Returns all to-do items, newest first.
 */
router.get("/", async (req, res) => {
  try {
    const todos = await Todo.find().sort({ createdAt: -1 });
    res.json(todos);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch to-dos", error: error.message });
  }
});

/**
 * Route 2: POST /api/todos
 * Creates a new to-do item from req.body.title.
 */
router.post("/", async (req, res) => {
  try {
    const title = typeof req.body.title === "string" ? req.body.title.trim() : "";

    if (!title) {
      return res.status(400).json({ message: "Please provide a non-empty task title" });
    }

    const newTodo = await Todo.create({ title });
    res.status(201).json(newTodo);
  } catch (error) {
    res.status(400).json({ message: "Failed to create to-do", error: error.message });
  }
});

/**
 * Route 3: PATCH /api/todos/:id
 * Updates a to-do's title and/or completed status.
 */
router.patch("/:id", async (req, res) => {
  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ message: "Invalid to-do ID" });
  }

  try {
    const updates = {};

    if (req.body.title !== undefined) {
      const trimmedTitle = typeof req.body.title === "string" ? req.body.title.trim() : "";
      if (!trimmedTitle) {
        return res.status(400).json({ message: "Task title cannot be empty" });
      }
      updates.title = trimmedTitle;
    }

    if (req.body.completed !== undefined) {
      if (typeof req.body.completed !== "boolean") {
        return res.status(400).json({ message: "'completed' must be true or false" });
      }
      updates.completed = req.body.completed;
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ message: "Provide 'title' or 'completed' to update" });
    }

    const updatedTodo = await Todo.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    });

    if (!updatedTodo) {
      return res.status(404).json({ message: "To-do not found" });
    }

    res.json(updatedTodo);
  } catch (error) {
    res.status(500).json({ message: "Failed to update to-do", error: error.message });
  }
});

/**
 * Route 4: DELETE /api/todos/:id
 * Deletes a to-do item by its ID.
 */
router.delete("/:id", async (req, res) => {
  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ message: "Invalid to-do ID" });
  }

  try {
    const deletedTodo = await Todo.findByIdAndDelete(id);

    if (!deletedTodo) {
      return res.status(404).json({ message: "To-do not found" });
    }

    res.json({ message: "To-do deleted", id: deletedTodo._id });
  } catch (error) {
    res.status(500).json({ message: "Failed to delete to-do", error: error.message });
  }
});

module.exports = router;

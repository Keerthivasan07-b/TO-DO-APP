const path = require("path");
const express = require("express");
require("dotenv").config();

const connectDB = require("./config/db");
const todoRoutes = require("./routes/todoRoutes");

const app = express();
const PORT = process.env.PORT || 3000;

// Allow requests if index.html is opened via Live Server or file://
app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Methods", "GET, POST, PATCH, DELETE, OPTIONS");
  res.header("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") {
    return res.sendStatus(204);
  }
  next();
});

// Parse incoming JSON request bodies
app.use(express.json());

// Serve the simple frontend from the /public folder
app.use(express.static(path.join(__dirname, "public")));

// Mount the 4 To-Do API routes under /api/todos
app.use("/api/todos", todoRoutes);

// Return JSON for unexpected server errors instead of an HTML page
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ message: err.message || "Internal server error" });
});

// Connect to MongoDB first, then start the HTTP server
connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
  });
});

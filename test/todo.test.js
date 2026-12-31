const { describe, it, after } = require("node:test");
const assert = require("node:assert/strict");
const http = require("node:http");
const express = require("express");

const Todo = require("../models/Todo");
const todoRoutes = require("../routes/todoRoutes");

describe("Todo Mongoose Model", () => {
  it("requires a non-empty title", () => {
    const todo = new Todo({});
    const err = todo.validateSync();
    assert.ok(err);
    assert.equal(err.errors.title.message, "Task title is required");
  });

  it("trims title and defaults completed to false", () => {
    const todo = new Todo({ title: "  Practice CI/CD  " });
    const err = todo.validateSync();
    assert.equal(err, undefined);
    assert.equal(todo.title, "Practice CI/CD");
    assert.equal(todo.completed, false);
  });

  it("rejects titles longer than 200 characters", () => {
    const todo = new Todo({ title: "a".repeat(201) });
    const err = todo.validateSync();
    assert.ok(err);
    assert.equal(err.errors.title.message, "Task title cannot exceed 200 characters");
  });
});

describe("Todo API Route Validation", () => {
  const app = express();
  app.use(express.json());
  app.use("/api/todos", todoRoutes);

  const server = http.createServer(app);
  let baseUrl;

  it("starts test server", async () => {
    await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
    const { port } = server.address();
    baseUrl = `http://127.0.0.1:${port}/api/todos`;
  });

  it("POST /api/todos returns 400 when title is empty", async () => {
    const res = await fetch(baseUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: "   " }),
    });
    const body = await res.json();
    assert.equal(res.status, 400);
    assert.equal(body.message, "Please provide a non-empty task title");
  });

  it("PATCH /api/todos/:id returns 400 for an invalid ObjectId", async () => {
    const res = await fetch(`${baseUrl}/not-a-valid-id`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ completed: true }),
    });
    const body = await res.json();
    assert.equal(res.status, 400);
    assert.equal(body.message, "Invalid to-do ID");
  });

  it("DELETE /api/todos/:id returns 400 for an invalid ObjectId", async () => {
    const res = await fetch(`${baseUrl}/not-a-valid-id`, {
      method: "DELETE",
    });
    const body = await res.json();
    assert.equal(res.status, 400);
    assert.equal(body.message, "Invalid to-do ID");
  });

  after(() => {
    server.close();
  });
});

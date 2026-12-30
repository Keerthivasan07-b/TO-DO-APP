// If opened via file:// or a static preview server (e.g. Live Server on :5500),
// send API requests to the Express backend on port 3000; otherwise use same origin.
const API_BASE =
  window.location.protocol === "file:" ||
  ["5500", "5501", "8080"].includes(window.location.port)
    ? "http://localhost:3000"
    : "";
const API_URL = `${API_BASE}/api/todos`;

const todoForm = document.getElementById("todo-form");
const todoInput = document.getElementById("todo-input");
const todoList = document.getElementById("todo-list");
const taskSummary = document.getElementById("task-summary");
const errorBanner = document.getElementById("error-banner");

/** Shows or clears an error message at the top of the list. */
function showError(message) {
  if (!message) {
    errorBanner.hidden = true;
    errorBanner.textContent = "";
    return;
  }
  errorBanner.textContent = message;
  errorBanner.hidden = false;
}

/**
 * Helper for calling the backend API and parsing JSON errors consistently.
 */
async function requestJSON(url, options = {}) {
  let response;
  try {
    response = await fetch(url, {
      headers: { "Content-Type": "application/json" },
      ...options,
    });
  } catch {
    throw new Error(
      "Cannot connect to the backend server. Make sure MongoDB is running, start the server with 'npm start', and open http://localhost:3000."
    );
  }

  const contentType = response.headers.get("content-type") || "";
  const isJson = contentType.includes("application/json");
  const data = isJson ? await response.json().catch(() => ({})) : {};

  if (!response.ok) {
    throw new Error(
      data.message ||
        `Request failed (HTTP ${response.status}). Make sure 'npm start' is running and open http://localhost:3000.`
    );
  }

  if (!isJson) {
    throw new Error(
      "Unexpected response from server. Make sure you opened http://localhost:3000 served by Express."
    );
  }

  return data;
}

/** Route 1: Load all todos from GET /api/todos and render them. */
async function loadTodos() {
  try {
    showError("");
    const todos = await requestJSON(API_URL);
    renderTodos(todos);
  } catch (error) {
    taskSummary.textContent = "Could not load tasks";
    showError(error.message);
  }
}

/** Route 2: Create a todo via POST /api/todos. */
async function createTodo(title) {
  await requestJSON(API_URL, {
    method: "POST",
    body: JSON.stringify({ title }),
  });
  await loadTodos();
}

/** Route 3: Update a todo's title or completed state via PATCH /api/todos/:id. */
async function updateTodo(id, changes) {
  await requestJSON(`${API_URL}/${id}`, {
    method: "PATCH",
    body: JSON.stringify(changes),
  });
  await loadTodos();
}

/** Route 4: Delete a todo via DELETE /api/todos/:id. */
async function deleteTodo(id) {
  await requestJSON(`${API_URL}/${id}`, {
    method: "DELETE",
  });
  await loadTodos();
}

/** Renders the list of todos and updates the summary counter. */
function renderTodos(todos) {
  todoList.innerHTML = "";

  const completedCount = todos.filter((todo) => todo.completed).length;
  taskSummary.textContent =
    todos.length === 0
      ? "No tasks yet"
      : `${completedCount} of ${todos.length} completed`;

  if (todos.length === 0) {
    const emptyMessage = document.createElement("li");
    emptyMessage.className = "empty-state";
    emptyMessage.textContent = "Add your first task above to get started.";
    todoList.appendChild(emptyMessage);
    return;
  }

  for (const todo of todos) {
    const item = document.createElement("li");
    item.className = todo.completed ? "todo-item completed" : "todo-item";

    // Checkbox to toggle completed state
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = todo.completed;
    checkbox.ariaLabel = `Mark "${todo.title}" as completed`;
    checkbox.addEventListener("change", () => {
      updateTodo(todo._id, { completed: checkbox.checked }).catch((err) =>
        showError(err.message)
      );
    });

    // Task title text (using textContent prevents HTML injection)
    const titleSpan = document.createElement("span");
    titleSpan.className = "todo-title";
    titleSpan.textContent = todo.title;

    // Action buttons (Edit + Delete)
    const actions = document.createElement("div");
    actions.className = "todo-actions";

    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.className = "btn-small";
    editButton.textContent = "Edit";
    editButton.addEventListener("click", () => {
      const updatedTitle = window.prompt("Edit task title:", todo.title);
      if (updatedTitle === null) return;
      const trimmed = updatedTitle.trim();
      if (!trimmed) {
        showError("Task title cannot be empty");
        return;
      }
      updateTodo(todo._id, { title: trimmed }).catch((err) =>
        showError(err.message)
      );
    });

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "btn-small btn-delete";
    deleteButton.textContent = "Delete";
    deleteButton.addEventListener("click", () => {
      deleteTodo(todo._id).catch((err) => showError(err.message));
    });

    actions.append(editButton, deleteButton);
    item.append(checkbox, titleSpan, actions);
    todoList.appendChild(item);
  }
}

// Handle new task submission
todoForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const title = todoInput.value.trim();
  if (!title) return;

  try {
    showError("");
    await createTodo(title);
    todoInput.value = "";
    todoInput.focus();
  } catch (error) {
    showError(error.message);
  }
});

// Initial page load
loadTodos();

<<<<<<< HEAD
# Simple To-Do App

A clean, beginner-friendly To-Do application built with **Node.js**, **Express**, and **MongoDB** (via Mongoose), with a lightweight HTML/CSS/JS frontend.

## Project Structure

```text
to-do app/
├── config/
│   └── db.js          # Connects to MongoDB
├── models/
│   └── Todo.js        # Mongoose schema for a To-Do item
├── routes/
│   └── todoRoutes.js  # The 4 Express API routes
├── public/
│   ├── index.html     # Web UI
│   ├── style.css      # Styling
│   └── app.js         # Frontend fetch calls to the 4 routes
├── .env.example       # Example environment variables
├── .env               # Local environment variables
├── package.json       # Dependencies and scripts
└── server.js          # App entry point
```

## API Routes (4 Routes)

| Method | Path | Purpose | Request Body |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/todos` | Get all to-do items (newest first) | — |
| `POST` | `/api/todos` | Create a new to-do item | `{ "title": "Buy milk" }` |
| `PATCH` | `/api/todos/:id` | Update `title` and/or `completed` | `{ "completed": true }` |
| `DELETE` | `/api/todos/:id` | Delete a to-do item | — |

## Setup & Run

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Make sure MongoDB is running**

   Start your local MongoDB server (default URI in `.env` is `mongodb://127.0.0.1:27017/todo_app`), or update `MONGODB_URI` in `.env` with your MongoDB Atlas connection string.

3. **Start the server**

   ```bash
   npm start
   ```

   Or with auto-reload during development (Node 18.11+):

   ```bash
   npm run dev
   ```

4. **Open in browser**

   Visit `http://localhost:3000`.
=======
# TO-DO-APP
>>>>>>> b6826625d47fbbb73e9c847cdb56849bcc916b87

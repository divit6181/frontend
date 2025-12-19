# Project Management Tool

A simple React-based project management tool for managing tasks with a Node.js backend.

## Features

- Add new tasks
- Mark tasks as done or undo
- Delete tasks
- Backend API for data persistence

## Getting Started

1. Install dependencies:
   ```
   npm install
   ```

2. Install backend dependencies:
   ```
   cd backend
   npm install
   cd ..
   ```

3. Start the full application (frontend and backend):
   ```
   npm run dev:full
   ```

   Or start them separately:
   - Frontend: `npm run dev` (runs on http://localhost:5173)
   - Backend: `npm run server` (runs on http://localhost:5000)

## Usage

- Enter a task in the input field and click "Add Task" to add it to the list.
- Click "Done" to mark a task as completed (it will be crossed out).
- Click "Undo" to mark it as not done.
- Click "Delete" to remove the task from the list.
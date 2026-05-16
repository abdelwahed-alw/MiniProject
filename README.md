# Task Manager — Full-Stack Code Explanation

A full-stack task management application built with **Node.js**, **Express 5**, and vanilla **HTML/CSS/JS**. Uses JSON files for storage — no database required.

---

## Project Architecture (MVC Pattern)

```
task-manager/
├── server.js                 # Entry point — Express app setup
├── routes/                   # URL routing (maps endpoints to controllers)
│   ├── authRoutes.js
│   └── taskRoutes.js
├── controllers/              # Request handlers (business logic)
│   ├── authController.js
│   └── taskController.js
├── models/                   # Data access layer (reads/writes JSON files)
│   ├── db.js
│   ├── userModel.js
│   └── taskModel.js
├── middleware/               # Request pipeline middleware
│   └── auth.js
├── public/                   # Static frontend files
│   ├── index.html            # Login/Register page
│   ├── tasks.html            # Task dashboard page
│   └── style.css             # All styling
├── data/                     # JSON storage files (auto-created)
│   ├── users.json
│   └── tasks.json
└── .env                      # Environment configuration
```

The project follows **MVC (Model-View-Controller)** pattern:
- **Model** (`models/`) — handles data storage and retrieval
- **View** (`public/`) — the HTML/CSS/JS frontend
- **Controller** (`controllers/`) — contains the logic that processes requests
- **Routes** (`routes/`) — maps HTTP endpoints to controllers
- **Middleware** (`middleware/`) — runs between the request and the controller

---

## File-by-File Explanation

### 1. `server.js` — Entry Point

```js
require('dotenv').config();               // Load .env variables into process.env
const path = require('path');             // Node.js built-in for file paths
const express = require('express');       // Web framework
const authRoutes = require('./routes/authRoutes');
const taskRoutes = require('./routes/taskRoutes');

const app = express();
app.use(express.json());                  // Parse JSON request bodies
app.use(express.static(path.join(__dirname, 'public'))); // Serve static files

app.use('/api/auth', authRoutes);         // Mount auth routes at /api/auth
app.use('/api/tasks', taskRoutes);        // Mount task routes at /api/tasks

app.get('/', (req, res) => {              // Serve login page at root
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.use((err, req, res, next) => {        // Global error handler
  console.error(err);
  res.status(500).json({ error: 'Something went wrong' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
```

**What it does:**
- Loads environment variables from `.env` using `dotenv`
- Creates an Express application
- Registers middleware: `express.json()` for parsing JSON bodies, and static file serving for the `public/` folder
- Mounts the route modules under their respective URL prefixes
- Starts the server on the configured port (default 5000)

---

### 2. `routes/authRoutes.js` — Authentication Routes

```js
const express = require('express');
const { register, login } = require('../controllers/authController');
const router = express.Router();

router.post('/register', register);       // POST /api/auth/register
router.post('/login', login);             // POST /api/auth/login

module.exports = router;
```

**What it does:**
- Creates an Express Router to group related routes
- Defines two public endpoints (no auth required):
  - `POST /register` — creates a new user account
  - `POST /login` — authenticates and returns a JWT token
- Both endpoints delegate to their respective controller functions

---

### 3. `routes/taskRoutes.js` — Task Routes (Protected)

```js
const express = require('express');
const { getTasks, addTask, editTask, removeTask } = require('../controllers/taskController');
const auth = require('../middleware/auth');
const router = express.Router();

router.use(auth);                         // ALL routes below require JWT auth
router.get('/', getTasks);                // GET /api/tasks — list tasks
router.post('/', addTask);                // POST /api/tasks — create task
router.put('/:id', editTask);             // PUT /api/tasks/:id — update task
router.delete('/:id', removeTask);        // DELETE /api/tasks/:id — delete task

module.exports = router;
```

**What it does:**
- All routes in this file are **protected** by the `auth` middleware (applied via `router.use(auth)`)
- Defines CRUD endpoints for tasks, each delegating to the task controller
- Uses URL params (`:id`) to identify which task to update or delete

---

### 4. `middleware/auth.js` — JWT Authentication Middleware

```js
const jwt = require('jsonwebtoken');

const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'No token provided' });
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.userId;          // Attach userId to request object
    next();                               // Pass control to the next handler
  } catch (err) {
    return res.status(401).json({ error: 'Invalid token' });
  }
};

module.exports = authMiddleware;
```

**What it does:**
- Extracts the JWT token from the `Authorization: Bearer <token>` header
- Verifies the token using `jwt.verify()` with the secret from `.env`
- If valid, attaches the user's ID (`decoded.userId`) to `req.userId` so controllers can identify the user
- If invalid or missing, returns 401 and stops the request
- This is the security gate — without a valid token, task endpoints cannot be accessed

---

### 5. `controllers/authController.js` — Auth Business Logic

```js
const { createUser, findUserByEmail } = require('../models/userModel');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

const register = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password required' });
    }
    const user = await createUser(email, password);
    res.status(201).json({ message: 'User created', user });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = findUserByEmail(email);
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(401).json({ error: 'Invalid credentials' });

    const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, userId: user.id });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};

module.exports = { register, login };
```

**What it does:**

`register(email, password)`:
- Validates that email and password are provided
- Calls `createUser()` which hashes the password with bcrypt and stores the user
- Returns 201 on success, or 400 if the user already exists or fields are missing

`login(email, password)`:
- Looks up the user by email using `findUserByEmail()`
- Compares the provided password with the stored hash using `bcrypt.compare()`
- If valid, creates a JWT token containing the user's ID, signed with the secret, expiring in 7 days
- Returns the token and userId to the client
- Returns 401 for invalid email or password (same message to avoid leaking which is wrong)

---

### 6. `controllers/taskController.js` — Task Business Logic

```js
const { getUserTasks, createTask, updateTask, deleteTask } = require('../models/taskModel');

const getTasks = (req, res) => {
  let tasks = getUserTasks(req.userId);          // Get only this user's tasks

  if (req.query.completed !== undefined) {       // Filter by status
    const completed = req.query.completed === 'true';
    tasks = tasks.filter(t => t.completed === completed);
  }

  const page = parseInt(req.query.page) || 1;    // Pagination
  const limit = parseInt(req.query.limit) || 10;
  const start = (page - 1) * limit;
  const paginatedTasks = tasks.slice(start, start + limit);

  res.json({ tasks: paginatedTasks, total: tasks.length, page, limit });
};

const addTask = (req, res) => {
  const { title, description } = req.body;
  if (!title) return res.status(400).json({ error: 'Title required' });
  const task = createTask(req.userId, title, description);
  res.status(201).json(task);
};

const editTask = (req, res) => {
  const { id } = req.params;
  const { title, description, completed } = req.body;
  const updated = updateTask(id, req.userId, { title, description, completed });
  if (!updated) return res.status(404).json({ error: 'Task not found' });
  res.json(updated);
};

const removeTask = (req, res) => {
  const { id } = req.params;
  const deleted = deleteTask(id, req.userId);
  if (!deleted) return res.status(404).json({ error: 'Task not found' });
  res.status(204).send();                        // 204 = No Content
};
```

**What it does:**

Each controller function receives `req` (the request) and `res` (the response).

Key details:
- `req.userId` is set by the auth middleware — it identifies the logged-in user
- All functions filter by `userId` so users can only see/edit their own tasks
- `getTasks` supports optional filtering (`?completed=true/false`) and pagination (`?page=1&limit=10`)
- `addTask` requires a title; description is optional
- `editTask` updates only the provided fields (uses spread operator `...updates`)
- `removeTask` returns 204 (No Content) on success, unlike other endpoints that return JSON

---

### 7. `models/db.js` — JSON File Helpers

```js
const fs = require('fs');
const path = require('path');

const usersPath = path.join(__dirname, '../data/users.json');
const tasksPath = path.join(__dirname, '../data/tasks.json');

if (!fs.existsSync(usersPath)) fs.writeFileSync(usersPath, '[]');
if (!fs.existsSync(tasksPath)) fs.writeFileSync(tasksPath, '[]');

const readUsers = () => JSON.parse(fs.readFileSync(usersPath));
const writeUsers = (data) => fs.writeFileSync(usersPath, JSON.stringify(data, null, 2));

const readTasks = () => JSON.parse(fs.readFileSync(tasksPath));
const writeTasks = (data) => fs.writeFileSync(tasksPath, JSON.stringify(data, null, 2));

module.exports = { readUsers, writeUsers, readTasks, writeTasks };
```

**What it does:**
- Determines file paths for `users.json` and `tasks.json` in the `data/` folder
- **Auto-creates** the files with `[]` if they don't exist (so the app works immediately)
- Provides `readUsers/readTasks` — reads the file and parses JSON into JavaScript objects
- Provides `writeUsers/writeTasks` — serializes objects to JSON and writes to file
- All operations are synchronous (`readFileSync`/`writeFileSync`) — simple and sufficient for a small project

---

### 8. `models/userModel.js` — User Data Access

```js
const { readUsers, writeUsers } = require('./db');
const bcrypt = require('bcryptjs');

const createUser = async (email, password) => {
  const users = readUsers();
  const existing = users.find(u => u.email === email);
  if (existing) throw new Error('User already exists');

  const hashedPassword = await bcrypt.hash(password, 10);  // Salt rounds = 10
  const newUser = { id: Date.now().toString(), email, password: hashedPassword };
  users.push(newUser);
  writeUsers(users);
  return { id: newUser.id, email: newUser.email };         // Don't return password
};

const findUserByEmail = (email) => {
  const users = readUsers();
  return users.find(u => u.email === email);                // Returns full user (with password)
};

module.exports = { createUser, findUserByEmail };
```

**What it does:**
- `createUser`:
  - Reads all users, checks for duplicate email
  - Hashes the password using bcrypt with 10 salt rounds (industry standard)
  - Generates a unique ID using `Date.now()` (millisecond timestamp)
  - Saves to file and returns user data **without** the password hash
- `findUserByEmail`:
  - Reads all users and finds one by email (used during login)
  - Returns the user object including the stored password hash (only the server uses this)

---

### 9. `models/taskModel.js` — Task Data Access

```js
const { readTasks, writeTasks } = require('./db');

const getUserTasks = (userId) => { ... };     // Filter tasks by userId
const createTask = (userId, title, desc) => { ... };  // Add new task
const updateTask = (taskId, userId, updates) => { ... };  // Update if owned by user
const deleteTask = (taskId, userId) => { ... };  // Delete if owned by user
```

**What it does:**
- `getTasks(userId)` — returns only tasks belonging to the given user
- `createTask(userId, title, description)` — creates a new task with timestamps, default `completed: false`
- `updateTask(taskId, userId, updates)` — finds task by ID AND userId (security: user can only update their own), applies updates with spread operator, updates `updatedAt` timestamp
- `deleteTask(taskId, userId)` — filters out the task from the array, returns false if nothing was removed (task not found or not owned by user)

All functions use the helpers from `db.js` to read/write `tasks.json`.

---

### 10. `public/index.html` — Login/Register Page

The frontend authentication page with two tabs (Login / Register).

**HTML structure:**
- A centered card with the app title
- Tab buttons for Login/Register
- Form with email, password, and confirm password (register only) fields
- Error/success message area

**JavaScript logic:**
- `tabs.forEach(...)` — switches between Login and Register mode, toggles the confirm password field and button text
- `authForm.addEventListener('submit', ...)` — the main handler:
  - **Register mode**: validates passwords match (>= 6 characters), sends `POST /api/auth/register`, on success switches to Login tab with a green success message
  - **Login mode**: sends `POST /api/auth/login`, on success stores the JWT token in `localStorage` and redirects to `tasks.html`
  - **Error handling**: shows server error messages, or "Network error" if the server is unreachable
- `localStorage.getItem('token')` check on page load — redirects to tasks.html if already logged in

**Why localStorage?** The browser's `localStorage` persists data across page reloads. Storing the JWT token here allows the tasks page to read it and include it in API requests.

---

### 11. `public/tasks.html` — Task Dashboard

The main task management interface, accessible only with a valid JWT token.

**Key functions:**

| Function | Purpose |
|----------|---------|
| `getToken()` | Reads JWT from localStorage; redirects to login if missing |
| `logout()` | Clears localStorage and redirects to login |
| `apiFetch(url, options)` | Wrapper around `fetch()` that automatically adds the `Authorization: Bearer <token>` header and handles 401 (auto-logout) |
| `loadTasks()` | Fetches tasks with pagination, renders them into the DOM |
| `renderTask(task)` | Creates a task card (checkbox, title, description, edit/delete buttons) |
| `toggleTask(id, completed)` | Toggles completion status via `PUT /api/tasks/:id` |
| `editTask(id)` | Replaces task content with inline editable fields |
| `saveEdit(id)` | Saves edited task via `PUT /api/tasks/:id` |
| `deleteTask(id)` | Deletes task via `DELETE /api/tasks/:id` |
| `changePage(delta)` | Navigates pagination (prev/next) |
| `escapeHtml(text)` | Prevents XSS by safely encoding HTML entities |

**Data flow:**
1. On page load, `loadTasks()` fetches `GET /api/tasks?page=1&limit=10`
2. Server returns `{ tasks: [...], total, page, limit }`
3. Each task is rendered as a card with checkbox, title, description, edit/delete buttons
4. All mutations (create, update, delete) call the API then re-fetch the list

**Edge cases handled:**
- Empty state: shows "No tasks yet" when task list is empty
- Pagination: Previous/Next buttons are disabled at boundaries
- Delete last item on a page: automatically goes back one page
- Inline edit: replaces static content with input fields, Cancel reloads the list
- XSS prevention: `escapeHtml()` converts special characters before inserting into DOM

---

### 12. `public/style.css` — Styling

A clean, modern stylesheet with:

- **Flexbox layout** throughout (auth page centering, header, task items, form rows)
- **Card-based design** — white cards with subtle shadows for the auth form, add-task form, and each task
- **Color scheme** — indigo primary (`#4f46e5`), with danger red (`#ef4444`) for delete buttons
- **States** — hover effects on buttons and task items, focus rings on inputs, disabled pagination buttons
- **Responsive** — `@media (max-width: 600px)` breakpoint stacks form elements and header vertically on small screens
- **Utility classes** — `.hidden` for toggling visibility, `.btn-sm` for smaller buttons

---

## Request-Response Flow (End to End)

Here's what happens when a user creates a task:

```
Browser                          Server
  |                                |
  |-- POST /api/auth/login ------->|  (1) User logs in
  |   { email, password }          |
  |<-- { token, userId } ---------|  (2) Server returns JWT
  |                                |
  |-- POST /api/tasks ------------>|  (3) Create task request
  |   Authorization: Bearer <tok>  |     + Auth middleware verifies JWT
  |   { title, description }       |     + Controller creates task in JSON
  |<-- { id, title, ... } --------|  (4) Returns created task
  |                                |
  |-- GET /api/tasks?page=1&lim=10->| (5) Fetch updated list
  |   Authorization: Bearer <tok>  |
  |<-- { tasks: [...], total } ---|  (6) Returns paginated tasks
```

---

## Security

- **Passwords** are hashed with bcrypt (10 salt rounds) — never stored in plain text
- **JWT tokens** are signed with a secret from `.env` — cannot be forged without the secret
- **Token expiration** — tokens expire after 7 days
- **User isolation** — all task queries filter by `userId` from the token; one user cannot access another's tasks
- **XSS prevention** — user-provided task titles/descriptions are HTML-escaped before rendering
- **No database injection** — JSON file storage is not vulnerable to SQL injection

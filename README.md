# Task Manager API

A RESTful API for managing tasks with JWT-based authentication. Uses JSON file storage — no database required.

## Tech Stack

- **Runtime:** Node.js
- **Framework:** Express 5
- **Auth:** JSON Web Tokens (jsonwebtoken) + bcryptjs
- **Storage:** JSON files (data/users.json, data/tasks.json)

## Project Structure

```
.
├── controllers/
│   ├── authController.js   # Register & login handlers
│   └── taskController.js   # CRUD handlers for tasks
├── middleware/
│   └── auth.js             # JWT verification middleware
├── models/
│   ├── db.js               # JSON file read/write helpers
│   ├── userModel.js        # User data access
│   └── taskModel.js        # Task data access
├── routes/
│   ├── authRoutes.js       # POST /api/auth/register, /api/auth/login
│   └── taskRoutes.js       # CRUD /api/tasks (protected)
├── data/
│   ├── users.json          # User storage
│   └── tasks.json          # Task storage
├── .env                    # Environment variables
├── server.js               # Entry point
└── package.json
```

## Setup

```bash
# Install dependencies
npm install

# Configure environment (edit .env with your secret)
# PORT=5000
# JWT_SECRET=your_super_secret_key_change_this
```

## Running

```bash
# Development (with auto-reload via nodemon)
npm run dev

# Production
npm start
```

Server starts on `http://localhost:5000`.

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `5000` | Server port |
| `JWT_SECRET` | (required) | Secret key for signing JWT tokens |

## API Endpoints

### Auth (public)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Login, returns JWT token |

### Tasks (protected — requires `Authorization: Bearer <token>`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/tasks` | List user's tasks |
| POST | `/api/tasks` | Create a task |
| PUT | `/api/tasks/:id` | Update a task |
| DELETE | `/api/tasks/:id` | Delete a task |

**GET /api/tasks** supports optional query parameters:
- `?completed=true|false` — filter by completion status
- `?page=1&limit=10` — pagination

### Request/Response Examples

```bash
# Register
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"mypassword"}'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"mypassword"}'

# Response: { "token": "eyJhbGciOiJIUzI1NiIs...", "userId": "12345" }

# Create a task
curl -X POST http://localhost:5000/api/tasks \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{"title":"Buy groceries","description":"Milk, eggs, bread"}'

# Get all tasks
curl http://localhost:5000/api/tasks \
  -H "Authorization: Bearer <token>"

# Update a task
curl -X PUT http://localhost:5000/api/tasks/<task-id> \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{"completed":true}'

# Delete a task
curl -X DELETE http://localhost:5000/api/tasks/<task-id> \
  -H "Authorization: Bearer <token>"
```

### Task Object

```json
{
  "id": "1747345678901",
  "userId": "1747345678001",
  "title": "Buy groceries",
  "description": "Milk, eggs, bread",
  "completed": false,
  "createdAt": "2026-05-15T22:00:00.000Z",
  "updatedAt": "2026-05-15T22:00:00.000Z"
}
```

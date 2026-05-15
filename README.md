# Task Manager API

A simple REST API for managing tasks with JWT authentication.

## Setup

```bash
npm install
cp .env .env.local  # or edit .env directly
```

Configure your environment variables in `.env`.

## Running

```bash
# Development (with auto-reload)
npm run dev

# Production
npm start
```

Server starts on `http://localhost:5000`.

## Endpoints

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/auth/register` | Register a new user | No |
| POST | `/api/auth/login` | Login, returns JWT token | No |
| GET | `/api/tasks` | Get user's tasks (supports `?completed=true&page=1&limit=10`) | Yes |
| POST | `/api/tasks` | Create a task | Yes |
| PUT | `/api/tasks/:id` | Update a task | Yes |
| DELETE | `/api/tasks/:id` | Delete a task | Yes |

### Auth headers

```
Authorization: Bearer <token>
```

### Example requests

```bash
# Register
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"123456"}'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"123456"}'

# Get tasks (replace TOKEN with your JWT)
curl http://localhost:5000/api/tasks \
  -H "Authorization: Bearer TOKEN"
```

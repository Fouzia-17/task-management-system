# Task Management System API

A REST API to create, track and organise tasks, built with **Node.js**, **Express.js**, **MongoDB** and **Mongoose** as Milestone Project 3. It includes all optional bonus features: **JWT authentication**, **pagination**, **task categories**, **overdue tasks** and **Swagger (OpenAPI 3) documentation**.

- **GitHub repository:** https://github.com/Fouzia-17/task-management-system
- **Live API:** https://task-management-system-six-fawn.vercel.app
- **Live Swagger docs:** https://task-management-system-six-fawn.vercel.app/api-docs
- **Postman collection:** [`postman_collection.json`](./postman_collection.json)
- **OpenAPI spec:** [`docs/openapi.json`](./docs/openapi.json)

## Project description

Students and professionals often struggle to organise daily tasks, manage deadlines and track progress. This project provides the backend for a Task Management System. Every task is stored in MongoDB Atlas, so data remains available after the server restarts. The API supports full CRUD operations, schema validation with meaningful error messages, secure user registration/login with hashed passwords and JWT access tokens, pagination, categories, overdue-task detection, searching, filtering, sorting, summary statistics and interactive Swagger documentation.

## Features

- Create, view all, view one, update and delete tasks (full CRUD)
- Data stored in MongoDB Atlas through Mongoose models
- Default `status` (`Pending`), `priority` (`Medium`) and `category` (`General`)
- Input validation for required fields and allowed enum values
- Central error handling for invalid requests, invalid IDs, malformed JSON, oversized bodies, duplicate emails and missing tasks
- **JWT authentication** with `bcryptjs` password hashing, register/login/me endpoints and protected task routes
- Filter tasks by `status`, `priority` and `category` (can be combined)
- Search tasks by title (case-insensitive, regex special characters are escaped)
- Sort tasks by creation date (`latest`, `oldest`) or due date (`dueDate`)
- **Pagination** with `page` and `limit` (default 10, max 100)
- **Task categories**: `General`, `Work`, `Personal`, `Study`, `Other`
- **Overdue tasks**: computed `isOverdue` field plus a dedicated `GET /api/tasks/overdue` endpoint
- Task statistics: total, pending, in-progress, completed, overdue, by priority and by category
- **Swagger UI** at `/api-docs` and raw OpenAPI 3.0.3 JSON at `/api-docs.json`
- Serverless-ready deployment on Vercel with a cached MongoDB connection

## Tech stack

Node.js, Express.js, MongoDB Atlas, Mongoose, `jsonwebtoken`, `bcryptjs`, dotenv, Nodemon, Swagger UI / OpenAPI 3, Postman, Newman, Git/GitHub, Vercel

## Folder structure

```text
Aakila_150_project/
├── config/
│   └── db.js                     # Mongoose connection (cached for serverless)
├── controllers/
│   ├── authController.js         # Register, login and current user
│   └── taskController.js         # CRUD, filters, pagination, overdue and stats
├── middleware/
│   ├── authMiddleware.js         # protect middleware + JWT signing
│   ├── errorMiddleware.js        # routeNotFound + central errorHandler
│   └── validateId.js             # rejects malformed MongoDB ObjectIds
├── models/
│   ├── taskModel.js              # Task schema (category, isOverdue virtual, validation)
│   └── userModel.js              # User schema (unique email, bcrypt hashing)
├── routes/
│   ├── authRoutes.js             # /api/auth endpoints
│   └── taskRoutes.js             # Protected /api/tasks endpoints
├── docs/
│   ├── openapi.json              # OpenAPI 3.0.3 specification (Swagger)
│   ├── screenshots/              # Newman report and live Swagger / API screenshots
│   └── testing/                  # Newman HTML test reports (local and live)
├── .env.example                  # Template for environment variables
├── .gitignore                    # Excludes node_modules, .env and .vercel
├── package.json
├── postman_collection.json
├── server.js                     # Express app + DB middleware; exported for Vercel
└── README.md
```

## Prerequisites

- Node.js 20 or newer
- A MongoDB Atlas account (or a local MongoDB instance)
- Postman (optional, for testing)

## Setup

1. Clone the repository and open the project folder.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Copy `.env.example` to `.env` and fill in your MongoDB connection string and a strong `JWT_SECRET`:
   ```bash
   copy .env.example .env     # Windows
   cp .env.example .env       # macOS / Linux
   ```
4. Start the API:
   ```bash
   npm run dev    # development with Nodemon
   npm start      # production-style start
   ```
5. The API is available at `http://localhost:5000` and Swagger UI at `http://localhost:5000/api-docs`.

## Environment variables

| Name | Purpose | Example |
|------|---------|---------|
| `PORT` | Local server port (Vercel sets this automatically) | `5000` |
| `MONGO_URI` | MongoDB Atlas connection string used by Mongoose | `mongodb+srv://<user>:<password>@<cluster>/taskdb?retryWrites=true&w=majority` |
| `JWT_SECRET` | Secret used to sign and verify JWT access tokens (required) | a long random string |
| `JWT_EXPIRES_IN` | Optional token lifetime understood by `jsonwebtoken` | `7d` |

`.env` is listed in `.gitignore` and must never be committed. For the deployed API, set `MONGO_URI` and `JWT_SECRET` (and optionally `JWT_EXPIRES_IN`) in the Vercel project settings instead.

## API endpoints

Base URL (local): `http://localhost:5000`
Base URL (live): `https://task-management-system-six-fawn.vercel.app`

| Method | Endpoint | Auth | Purpose |
|--------|----------|------|---------|
| GET | `/` | Public | Server status and docs link |
| GET | `/api-docs` | Public | Interactive Swagger UI |
| GET | `/api-docs.json` | Public | Raw OpenAPI 3.0.3 document |
| POST | `/api/auth/register` | Public | Register a new user and receive a JWT |
| POST | `/api/auth/login` | Public | Login and receive a JWT |
| GET | `/api/auth/me` | Bearer | Get the logged-in user |
| POST | `/api/tasks` | Bearer | Create a new task |
| GET | `/api/tasks` | Bearer | List tasks with filters, search, sort and pagination |
| GET | `/api/tasks/:id` | Bearer | Retrieve a specific task |
| PATCH | `/api/tasks/:id` | Bearer | Partially update a task |
| DELETE | `/api/tasks/:id` | Bearer | Delete a task |
| GET | `/api/tasks/stats` | Bearer | Summary counts by status, overdue, priority and category |
| GET | `/api/tasks/overdue` | Bearer | List unfinished past-due tasks (supports filters, search, sort, pagination) |
| GET | `/api/tasks?status=Pending` | Bearer | Filter by status |
| GET | `/api/tasks?priority=High` | Bearer | Filter by priority |
| GET | `/api/tasks?category=Work` | Bearer | Filter by category |
| GET | `/api/tasks?search=assignment` | Bearer | Search by title |
| GET | `/api/tasks?sort=latest` | Bearer | Sort tasks |
| GET | `/api/tasks?page=1&limit=10` | Bearer | Paginate tasks |

### Authentication

All `/api/tasks` endpoints require an `Authorization: Bearer <token>` header. Tokens are returned by register and login.

Register — `POST /api/auth/register`:

```json
{
  "name": "Aakila",
  "email": "aakila@example.com",
  "password": "Password123"
}
```

Login — `POST /api/auth/login`:

```json
{
  "email": "aakila@example.com",
  "password": "Password123"
}
```

Both return `data.token` and `data.user` (the password hash is never returned):

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIs...",
    "user": {
      "_id": "6750c1f2a4b8e91d2c3f4a20",
      "name": "Aakila",
      "email": "aakila@example.com",
      "createdAt": "2026-12-27T10:00:00.000Z",
      "updatedAt": "2026-12-27T10:00:00.000Z"
    }
  }
}
```

Use the token on protected requests:

```bash
curl -H "Authorization: Bearer <token>" https://task-management-system-six-fawn.vercel.app/api/tasks
```

### Query options for `GET /api/tasks`

| Parameter | Allowed values | Notes |
|-----------|----------------|-------|
| `status` | `Pending`, `In Progress`, `Completed` | Optional filter |
| `priority` | `Low`, `Medium`, `High` | Optional filter |
| `category` | `General`, `Work`, `Personal`, `Study`, `Other` | Optional filter |
| `search` | any text | Case-insensitive literal search on `title` |
| `sort` | `latest` (default), `oldest`, `dueDate` | `latest`/`oldest` use `createdAt`; `dueDate` is ascending |
| `page` | positive integer, default `1` | 1-based page number |
| `limit` | integer `1`–`100`, default `10` | Items per page |

The parameters can be combined, for example `GET /api/tasks?status=Pending&category=Work&priority=High&sort=dueDate&page=1&limit=5`. Invalid filter, sort, page or limit values return `400`.

Task list responses include pagination metadata:

```json
{
  "success": true,
  "message": "Tasks retrieved",
  "count": 1,
  "total": 1,
  "page": 1,
  "limit": 10,
  "totalPages": 1,
  "hasNextPage": false,
  "hasPrevPage": false,
  "data": []
}
```

`count` is the number of tasks on the current page; `total` is the total number of matching tasks.

`GET /api/tasks/overdue` returns only tasks with a `dueDate` in the past whose `status` is not `Completed`. It accepts `priority`, `category`, `search`, `sort`, `page` and `limit`.

### Sample request body (`POST /api/tasks`)

```json
{
  "title": "Complete Node.js Assignment",
  "description": "Build a REST API using Express",
  "priority": "High",
  "status": "Pending",
  "category": "Study",
  "dueDate": "2026-12-30"
}
```

Only `title` is required. `description` and `dueDate` are optional. `status` defaults to `Pending`, `priority` to `Medium` and `category` to `General`.

### Sample responses

Create task — `201 Created`:

```json
{
  "success": true,
  "message": "Task created",
  "data": {
    "title": "Complete Node.js Assignment",
    "description": "Build a REST API using Express",
    "status": "Pending",
    "priority": "High",
    "category": "Study",
    "dueDate": "2026-12-30T00:00:00.000Z",
    "_id": "6750c1f2a4b8e91d2c3f4a10",
    "createdAt": "2026-12-27T10:00:00.000Z",
    "updatedAt": "2026-12-27T10:00:00.000Z",
    "__v": 0,
    "isOverdue": false,
    "id": "6750c1f2a4b8e91d2c3f4a10"
  }
}
```

`isOverdue` is a virtual field calculated on every response: it is `true` when `dueDate` is in the past and `status` is not `Completed`.

Task summary — `GET /api/tasks/stats` → `200 OK`:

```json
{
  "success": true,
  "message": "Task summary retrieved",
  "data": {
    "total": 5,
    "pending": 4,
    "inProgress": 0,
    "completed": 1,
    "overdue": 1,
    "byPriority": { "Low": 1, "Medium": 2, "High": 2 },
    "byCategory": { "General": 2, "Work": 1, "Personal": 1, "Study": 1, "Other": 0 }
  }
}
```

Validation error — `400 Bad Request`:

```json
{ "success": false, "message": "Title is required" }
```

Authentication errors — `401 Unauthorized`:

```json
{ "success": false, "message": "Not authorized, no token" }
```

```json
{ "success": false, "message": "Not authorized, invalid or expired token" }
```

```json
{ "success": false, "message": "Invalid email or password" }
```

Duplicate email — `409 Conflict`:

```json
{ "success": false, "message": "Email already registered" }
```

Not found — `404 Not Found`:

```json
{ "success": false, "message": "Task not found" }
```

## Validation and error rules

| Field | Rule |
|-------|------|
| `title` | Required, trimmed; empty or whitespace-only is rejected |
| `description` | Optional string, trimmed |
| `status` | `Pending`, `In Progress` or `Completed`; defaults to `Pending` |
| `priority` | `Low`, `Medium` or `High`; defaults to `Medium` |
| `category` | `General`, `Work`, `Personal`, `Study` or `Other`; defaults to `General` |
| `dueDate` | Optional valid date |

| User field | Rule |
|------------|------|
| `name` | Required, trimmed, max 50 characters |
| `email` | Required, valid email, stored lowercase, unique |
| `password` | Required, at least 8 characters, hashed with bcrypt and never returned |

- Unknown or protected task fields (`_id`, `createdAt`, `updatedAt`, `__v`, `isOverdue`) sent in the body are ignored.
- Unknown user fields (such as `role`) are stripped and never stored.
- Malformed task IDs return `400 Invalid task ID` before touching the database.
- Invalid JSON bodies return `400 Invalid JSON body`; bodies over 100 KB return `413`.
- Missing, malformed, invalid or expired tokens return `401`.
- Unexpected failures return `500 Server error` without exposing internals.

### HTTP status codes used

| Status code | Purpose |
|-------------|---------|
| `200` | Successful GET, PATCH, DELETE, login and Swagger UI |
| `201` | Task created or user registered |
| `400` | Invalid request, validation error, invalid ID, invalid query value or malformed JSON |
| `401` | Missing/invalid/expired token, wrong email or password |
| `404` | Task or route not found |
| `409` | Duplicate email registration |
| `413` | Request body too large (100 KB JSON limit) |
| `500` | Internal server error / database connection failure |

## Swagger / OpenAPI documentation

- Interactive Swagger UI: [`/api-docs`](https://task-management-system-six-fawn.vercel.app/api-docs)
- Raw OpenAPI 3.0.3 JSON: [`/api-docs.json`](https://task-management-system-six-fawn.vercel.app/api-docs.json)
- Source document: [`docs/openapi.json`](./docs/openapi.json)

The Swagger UI lists every endpoint with request bodies, query parameters, response examples and status codes. Use the **Authorize** button with a token from `/api/auth/register` or `/api/auth/login` to try protected task endpoints directly from the browser. The UI page loads the pinned `swagger-ui-dist@5.36.0` assets from jsDelivr so it works both locally and inside the Vercel serverless function.

## Testing with Postman

1. Import [`postman_collection.json`](./postman_collection.json) into Postman.
2. Set the `baseUrl` collection variable to `http://localhost:5000` (or your live Vercel URL).
3. Run the requests in order, or use the Collection Runner:
   - **Register user** generates a unique email at run time (`authEmail`) and creates the account.
   - **Login user** stores the returned JWT in the `token` collection variable, which every protected request sends as `Authorization: Bearer {{token}}`.
   - **Create task** and **Create overdue task** store their IDs in `taskId` and `overdueTaskId`.
   - The two delete requests remove those tasks so the database is left clean.

The collection contains **32 requests and 64 assertions** covering: server status, register validation/success/duplicate, login success/wrong password, `/api/auth/me`, create/list/single/update/delete, defaults, categories, overdue create/list/complete/exclude, pagination (including invalid values), status/priority/category/search/sort, extended stats, task validation errors, invalid IDs, not found, missing/invalid tokens and malformed JSON.

### Test results and screenshots

| Suite | Result |
|-------|--------|
| Local end-to-end suite (in-memory MongoDB, real Express server + exported Vercel-style handler) | **36/36 checks passed** |
| Local Newman run of the submitted Postman collection | **32 requests, 64 assertions, 0 failures** — [`docs/testing/newman-report.html`](./docs/testing/newman-report.html) |
| Live Newman run against the Vercel deployment | **32 requests, 64 assertions, 0 failures** — [`docs/testing/newman-report-live.html`](./docs/testing/newman-report-live.html) |
| Live end-to-end suite against the Vercel deployment (auth, CRUD, categories, pagination, overdue, stats, validation, errors, cleanup) | **22/22 checks passed** |
| `npm audit` | **0 vulnerabilities** |

The committed screenshots in [`docs/screenshots/`](./docs/screenshots/) were captured in a real external Microsoft Edge browser from the live deployment's Newman HTML report (`docs/testing/newman-report-live.html`), the live Swagger UI, and live API responses:

| Screenshot | Shows |
|------------|-------|
| `01-newman-live-summary.png` | Live Newman summary: 32 requests, 64 assertions, 0 failures |
| `02-register-user.png` | `POST /api/auth/register` → `201 Created` |
| `03-login-user.png` | `POST /api/auth/login` → `200 OK` (stores JWT) |
| `03b-current-user.png` | `GET /api/auth/me` with Bearer token → `200 OK` |
| `04-create-task.png` | `POST /api/tasks` → `201 Created` with category and `isOverdue` |
| `04b-create-overdue-task.png` | Past-due task created with `isOverdue: true` |
| `04c-all-tasks.png` | `GET /api/tasks` with pagination metadata |
| `05-read-single-task.png` | `GET /api/tasks/:id` → `200 OK` |
| `06-update-task.png` | `PATCH /api/tasks/:id` updates status, priority and category |
| `07-filter-category.png` | `GET /api/tasks?category=Study` → only Study tasks |
| `07b-filter-status.png` | `GET /api/tasks?status=Completed` → only Completed tasks |
| `08-search.png` | `GET /api/tasks?search=report` → matching titles |
| `09-sort-due-date.png` | `GET /api/tasks?sort=dueDate` → ascending due dates |
| `10-pagination.png` | `GET /api/tasks?page=1&limit=1` → paginated result |
| `11-stats.png` | `GET /api/tasks/stats` → status, overdue, priority and category counts |
| `12-overdue-tasks.png` | `GET /api/tasks/overdue` → unfinished past-due tasks |
| `12b-complete-overdue-task.png` | Completing an overdue task sets `isOverdue: false` |
| `13-delete-task.png` | `DELETE /api/tasks/:id` → `200 OK` |
| `14-error-missing-title.png` | Missing title → `400 Title is required` |
| `15-error-bad-category.png` | Invalid category → `400` with allowed values |
| `15b-error-invalid-pagination.png` | Invalid page → `400 Page must be a positive integer` |
| `16-error-invalid-id.png` | Malformed task ID → `400 Invalid task ID` |
| `17-error-task-not-found.png` | Unknown task ID → `404 Task not found` |
| `18-error-missing-token.png` | Protected route without token → `401 Not authorized, no token` |
| `18b-error-invalid-token.png` | Protected route with bad token → `401` invalid/expired token |
| `19-error-wrong-password.png` | Wrong password → `401 Invalid email or password` |
| `19b-error-duplicate-email.png` | Duplicate registration → `409 Email already registered` |
| `20-swagger-ui-live.png` | Live Swagger UI at `/api-docs` listing all endpoints |
| `21-live-api-root.png` | Live `GET /` JSON status response |
| `22-live-auth-protected.png` | Live `GET /api/tasks` without token → `401` |

> The screenshots come from the Newman HTML report and live browser captures. Screenshots from the Postman desktop app can be added alongside them by importing the collection and running the requests manually.

## Deployment (Vercel + MongoDB Atlas)

1. **MongoDB Atlas**
   - Create a free cluster and a database named `taskdb`.
   - Create a database user with read/write access.
   - Under *Network Access*, allow access from anywhere (`0.0.0.0/0`) so Vercel can connect.
   - Copy the Node.js driver connection string and replace `<password>`.
2. **GitHub**
   - Push this repository to GitHub. `.env` and `node_modules/` are excluded by `.gitignore`.
3. **Vercel**
   - Import the GitHub repository in Vercel (or run `vercel --prod` with the Vercel CLI).
   - Framework preset: *Other*. No build command is needed.
   - Add the environment variables `MONGO_URI` and `JWT_SECRET` (and optionally `JWT_EXPIRES_IN` and `PORT`, though Vercel sets `PORT` itself) in *Project Settings → Environment Variables*.
   - `server.js` exports the Express app, which Vercel detects automatically as a serverless function. A cached `connectDB` middleware connects to MongoDB once per instance and reuses the connection. No `vercel.json` or build command is required.
4. Open the live URL from the Vercel dashboard, for example `GET https://task-management-system-six-fawn.vercel.app/` or `/api-docs`.
5. Update the **Live API** link at the top of this README.

> Do not commit `.env`. Database credentials and `JWT_SECRET` live only in your local `.env` file and in Vercel's environment variables.

## AI usage note

AI assistants (Claude and OpenCode) were used to help generate the initial project code, the Postman collection and the README template, and later to review the project, fix deployment gaps (package configuration, Vercel entry point, cached database connection, error handling), implement and test the bonus features (JWT authentication, categories, overdue tasks, pagination, Swagger/OpenAPI documentation), and verify the API locally and live in an external browser. The author has reviewed the code, tested every endpoint and can explain how each part works.

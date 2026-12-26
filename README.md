# Task Management System API

A REST API to create, track and organise tasks, built with **Node.js**, **Express.js**, **MongoDB** and **Mongoose** as Milestone Project 3.

**Live API:** https://task-management-system-tau-liart.vercel.app
**Postman collection:** [`postman_collection.json`](./postman_collection.json)

## Project description

Students and professionals often struggle to organise daily tasks, manage deadlines and track progress. This project provides the backend for a Task Management System. Every task is stored in MongoDB, so data remains available after the server restarts. The API supports full CRUD operations, validation with meaningful error messages, and searching, filtering, sorting and summary counts.

## Features

- Create, view all, view one, update and delete tasks (full CRUD)
- Data stored in MongoDB Atlas through Mongoose models
- Default `status` (`Pending`) and `priority` (`Medium`)
- Input validation for required fields and allowed enum values
- Central error handling for invalid requests, invalid IDs, malformed JSON and missing tasks
- Filter tasks by status and priority (can be combined)
- Search tasks by title (case-insensitive, regex special characters are escaped)
- Sort tasks by creation date (`latest`, `oldest`) or due date (`dueDate`)
- Task summary: total, pending, in-progress and completed counts
- Serverless-ready deployment on Vercel with a cached MongoDB connection

## Tech stack

Node.js, Express.js, MongoDB Atlas, Mongoose, dotenv, Nodemon, Postman, Git/GitHub, Vercel

## Folder structure

```text
Aakila_150_project/
├── config/
│   └── db.js                 # Mongoose connection (cached for serverless)
├── controllers/
│   └── taskController.js     # CRUD, filter/search/sort and stats logic
├── middleware/
│   ├── errorMiddleware.js    # routeNotFound + central errorHandler
│   └── validateId.js         # rejects malformed MongoDB ObjectIds
├── models/
│   └── taskModel.js          # Task schema (validation, enums, defaults)
├── routes/
│   └── taskRoutes.js         # Express Router endpoints
├── docs/
│   ├── screenshots/          # Postman / API testing evidence
│   └── testing/              # Newman HTML test reports (local and live)
├── .env.example              # Template for environment variables
├── .gitignore                # Excludes node_modules, .env and .vercel
├── package.json
├── postman_collection.json
├── server.js                 # Express app + DB middleware; exported for Vercel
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
3. Copy `.env.example` to `.env` and fill in your MongoDB connection string:
   ```bash
   copy .env.example .env     # Windows
   cp .env.example .env       # macOS / Linux
   ```
4. Start the API:
   ```bash
   npm run dev    # development with Nodemon
   npm start      # production-style start
   ```
5. The API is available at `http://localhost:5000`.

## Environment variables

| Name | Purpose | Example |
|------|---------|---------|
| `PORT` | Local server port (Vercel sets this automatically) | `5000` |
| `MONGO_URI` | MongoDB Atlas connection string used by Mongoose | `mongodb+srv://<user>:<password>@<cluster>/taskdb?retryWrites=true&w=majority` |

`.env` is listed in `.gitignore` and must never be committed. For the deployed API, set `MONGO_URI` in the Vercel project settings instead.

## API endpoints

Base URL (local): `http://localhost:5000`
Base URL (live): `https://task-management-system-tau-liart.vercel.app`

| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | `/` | Server status |
| POST | `/api/tasks` | Create a new task |
| GET | `/api/tasks` | Retrieve all tasks |
| GET | `/api/tasks/:id` | Retrieve a specific task |
| PATCH | `/api/tasks/:id` | Update a task |
| DELETE | `/api/tasks/:id` | Delete a task |
| GET | `/api/tasks?status=Pending` | Filter by status |
| GET | `/api/tasks?priority=High` | Filter by priority |
| GET | `/api/tasks?search=assignment` | Search by title |
| GET | `/api/tasks?sort=latest` | Sort tasks |
| GET | `/api/tasks/stats` | Task summary counts |

### Query options for `GET /api/tasks`

| Parameter | Allowed values | Notes |
|-----------|----------------|-------|
| `status` | `Pending`, `In Progress`, `Completed` | Optional filter |
| `priority` | `Low`, `Medium`, `High` | Optional filter |
| `search` | any text | Case-insensitive search on `title` |
| `sort` | `latest` (default), `oldest`, `dueDate` | `latest`/`oldest` use `createdAt`; `dueDate` is ascending |

The parameters can be combined, for example `GET /api/tasks?status=Pending&priority=High&sort=dueDate`. Invalid filter or sort values return `400`.

### Sample request body (`POST /api/tasks`)

```json
{
  "title": "Complete Node.js Assignment",
  "description": "Build a REST API using Express",
  "priority": "High",
  "status": "Pending",
  "dueDate": "2026-12-30"
}
```

Only `title` is required. `description` and `dueDate` are optional.

### Sample responses

Create task — `201 Created`:

```json
{
  "success": true,
  "message": "Task created",
  "data": {
    "_id": "6750c1f2a4b8e91d2c3f4a10",
    "title": "Complete Node.js Assignment",
    "description": "Build a REST API using Express",
    "status": "Pending",
    "priority": "High",
    "dueDate": "2026-12-30T00:00:00.000Z",
    "createdAt": "2026-12-27T10:00:00.000Z",
    "updatedAt": "2026-12-27T10:00:00.000Z",
    "__v": 0
  }
}
```

Task summary — `200 OK`:

```json
{
  "success": true,
  "message": "Task summary retrieved",
  "data": { "total": 3, "pending": 1, "inProgress": 1, "completed": 1 }
}
```

Validation error — `400 Bad Request`:

```json
{ "success": false, "message": "Title is required" }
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
| `dueDate` | Optional valid date |

- Unknown or protected fields (`_id`, `createdAt`, `updatedAt`, `__v`) sent in the body are ignored.
- Malformed task IDs return `400 Invalid task ID` before touching the database.
- Invalid JSON bodies return `400 Invalid JSON body`.
- Unexpected failures return `500 Server error` without exposing internals.

### HTTP status codes used

| Status code | Purpose |
|-------------|---------|
| `200` | Successful GET, PATCH and DELETE |
| `201` | Task created successfully |
| `400` | Invalid request, validation error, invalid ID or invalid query value |
| `404` | Task or route not found |
| `413` | Request body too large (Express JSON limit) |
| `500` | Internal server error / database connection failure |

## Testing with Postman

1. Import [`postman_collection.json`](./postman_collection.json) into Postman.
2. Set the `baseUrl` collection variable to `http://localhost:5000` (or your live Vercel URL).
3. Run **Create task** first — its test script stores the new task's `_id` in the `taskId` variable used by the single/update/delete requests.
4. Run the remaining requests in order, or use the Collection Runner.

The collection covers: server status, create, list, single, update, all filters, search, sort, stats, delete and four error cases (missing title, bad status, invalid ID, task not found).

### Test results and screenshots

Running this collection with [Newman](https://github.com/postmanlabs/newman) (Postman's official CLI runner) gave **15 requests, 30 assertions, 0 failures** against an isolated local test database, and the same collection was run again against the live Vercel deployment (`https://task-management-system-tau-liart.vercel.app`) with **15 requests, 30 assertions, 0 failures**. An additional live end-to-end suite covering every CRUD operation, filters, search, sorting, stats, validation, malformed JSON, oversized bodies and cleanup passed **31/31** checks.

The committed screenshots in [`docs/screenshots/`](./docs/screenshots/) were captured from the local Newman HTML report ([`docs/testing/newman-report.html`](./docs/testing/newman-report.html)). The full report from the live deployment run is [`docs/testing/newman-report-live.html`](./docs/testing/newman-report-live.html):

| Screenshot | Shows |
|------------|-------|
| `01-newman-summary.png` | Run summary: 15 requests, 30 assertions, 0 failures |
| `02-create-task.png` | `POST /api/tasks` → `201 Created` |
| `03-read-single-task.png` | `GET /api/tasks/:id` → `200 OK` |
| `04-update-task.png` | `PATCH /api/tasks/:id` → `200 OK` |
| `05-delete-task.png` | `DELETE /api/tasks/:id` → `200 OK` |
| `06-stats.png` | `GET /api/tasks/stats` → `200 OK` |
| `07-error-missing-title.png` | Missing title validation → `400 Bad Request` |
| `08-error-bad-status.png` | Invalid status value → `400 Bad Request` |
| `09-error-invalid-id.png` | Malformed task ID → `400 Bad Request` |
| `10-error-task-not-found.png` | Unknown task ID → `404 Not Found` |

> These screenshots come from the Newman HTML report. Screenshots from the Postman desktop app can be added alongside them by importing the collection and running the requests manually.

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
   - Add the environment variable `MONGO_URI` (and optionally `PORT`, though Vercel sets it) in *Project Settings → Environment Variables*.
   - `server.js` exports the Express app, which Vercel detects automatically as a serverless function. A cached `connectDB` middleware connects to MongoDB once per instance and reuses the connection. No `vercel.json` or build command is required.
4. Open the live URL from the Vercel dashboard, for example `GET https://task-management-system-tau-liart.vercel.app/api/tasks`.
5. Update the **Live API** link at the top of this README.

> Do not commit `.env`. Database credentials live only in your local `.env` file and in Vercel's environment variables.

## AI usage note

AI assistants (Claude and OpenCode) were used to help generate the initial project code, the Postman collection and the README template, and later to review the project, fix deployment gaps (package configuration, Vercel entry point, cached database connection, error handling) and verify the API. The author has reviewed the code, tested every endpoint and can explain how each part works.

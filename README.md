# CIS 3339 Homework 1 – Student Management System (Vue 3 + Express + MongoDB)

A full-stack migration of the starter Student Management System:

- **Frontend:** Vue 3 (Composition API, `<script setup>`), Vue Router, Pinia, built with Vite
- **Backend:** Node.js + Express 5 REST API
- **Database:** MongoDB Community Edition (local) via Mongoose

Features: add / search / display / delete students; add / list / delete courses; enroll a student in a course (duplicates rejected); list all students in a course. Deleting a student or a course also deletes its enrollments.

---

## Required software

| Software | Version |
| --- | --- |
| Node.js | 20.19+ or 22.12+ (required by Vite) |
| npm | 10+ (bundled with Node.js) |
| MongoDB Community Edition | 6.0 or newer, running locally on port 27017 |

## Environment variables

The real `.env` file is committed in the **project root** and is read by the backend at startup:

```env
MONGODB_URI=mongodb://127.0.0.1:27017/cis3339_homework1
PORT=3000
```

| Variable | Purpose |
| --- | --- |
| `MONGODB_URI` | Local MongoDB connection string. The database does not need to exist. |
| `PORT` | Port for the Express server (defaults to `3000`). |

No passwords or cloud credentials are used.

## Start MongoDB Community Edition

MongoDB must be running locally before you start the app.

- **Windows:** MongoDB is normally installed as a service and starts automatically. If not: open *Services* → start **MongoDB Server**, or run `net start MongoDB` in an Administrator terminal.
- **macOS (Homebrew):** `brew services start mongodb-community`
- **Linux (systemd):** `sudo systemctl start mongod`
- **Any OS (manual):** `mongod --dbpath <path-to-an-empty-folder>`

No database setup is required. On startup the backend connects, and MongoDB creates the `cis3339_homework1` database, the `students`, `courses`, and `enrollments` collections, and all unique indexes automatically, even if the database is empty or does not exist yet. There is no seed, migration, or import step.

## Install, build, and run (production)

Run these commands from the **project root** (the folder containing this README):

```bash
npm install      # installs root, backend/ and frontend/ dependencies (via postinstall)
npm run build    # builds the Vue app into frontend/dist
npm start        # starts Express, which serves the API and the built Vue app
```

Then open **http://localhost:3000** in a browser.

The terminal should print:

```
Connected to MongoDB: cis3339_homework1
Server is running on http://localhost:3000
```

Refreshing any page (for example `http://localhost:3000/courses`) works, because Express falls back to `index.html` for client-side routes.

### Development mode (optional)

Hot-reload frontend with the API proxied to Express:

```bash
npm run dev:backend    # terminal 1 – API on http://localhost:3000
npm run dev:frontend   # terminal 2 – Vite on http://localhost:5173
```

---

## Project structure

```
.
├── .env                      # local MongoDB config (committed on purpose)
├── package.json              # root scripts: install / build / start
├── backend/
│   ├── server.js             # Express app, error handling, serves frontend/dist
│   ├── db.js                 # Mongo connection + automatic collection/index creation
│   ├── models/               # Mongoose schemas: Student, Course, Enrollment
│   └── routes/               # REST endpoints: students, courses, enrollments
└── frontend/
    ├── index.html
    ├── vite.config.js        # dev proxy /api -> :3000
    └── src/
        ├── main.js           # creates app, installs Pinia + Router
        ├── App.vue           # layout: header nav, <RouterView>, toasts
        ├── router/           # routes: /, /courses, /enrollments, 404
        ├── stores/           # Pinia: students, courses, enrollments, notifications
        ├── services/api.js   # fetch wrapper for the REST API
        ├── utils/validators.js
        ├── views/            # StudentsView, CoursesView, EnrollmentsView, NotFoundView
        └── components/       # reusable UI: forms, tables, status messages, etc.
```

## REST API

All responses are JSON. Errors look like `{ "error": "message" }`.

| Method | Endpoint | Description | Success | Errors |
| --- | --- | --- | --- | --- |
| GET | `/api/students?search=term` | List students; optional search by name (partial, case-insensitive) or exact student ID | 200 | |
| POST | `/api/students` | Body `{ name, studentId, phone, zip }` | 201 | 400 validation, 409 duplicate ID |
| DELETE | `/api/students/:id` | Delete student **and their enrollments** | 200 | 400, 404 |
| GET | `/api/courses` | List all courses | 200 | |
| POST | `/api/courses` | Body `{ courseId, name }` (course ID stored uppercase) | 201 | 400, 409 duplicate ID |
| DELETE | `/api/courses/:id` | Delete course **and its enrollments** | 200 | 400, 404 |
| GET | `/api/enrollments?course=:id` | Course roster: `{ course, students }` | 200 | 400, 404 |
| POST | `/api/enrollments` | Body `{ student, course }` (Mongo ids of existing records) | 201 | 400, 404 missing student/course, 409 duplicate |
| DELETE | `/api/enrollments/:id` | Remove a single enrollment | 200 | 400, 404 |
| GET | `/api/health` | Server / DB status | 200 | |

If MongoDB is unreachable at startup, the server prints a clear message and exits. If the connection drops while running, API calls return `503`.

## Data integrity

- `students.studentId` and `courses.courseId` have **unique indexes**; the API also checks for duplicates first and returns a friendly `409`.
- `enrollments` has a **compound unique index** on `{ student, course }`, so the same student can't be enrolled twice in one course.
- Enrollments store references (`ObjectId`) to existing students and courses, and the API verifies both exist before creating one.
- Deleting a student or a course runs `Enrollment.deleteMany(...)` to cascade.

## Manual test checklist (from the assignment)

1. Students: add John (1001, 555-1234, 77001), search “John”, add Jane (1002, 555-5678, 77002), try ID 1001 again (rejected), delete John.
2. Courses: add `CIS 3339` – Enterprise Applications Development and `CIS 3368` – Advanced Object-Oriented Programming, confirm both are listed, try `CIS 3339` again (rejected), delete one.
3. Enrollments: enroll a student, try the same enrollment again (rejected), enroll another student in the same course, list the roster, delete a student and confirm they disappear from the roster.
4. Persistence: stop the server (`Ctrl+C`), run `npm start` again, refresh – data is still there (stored in MongoDB, not JSON files).


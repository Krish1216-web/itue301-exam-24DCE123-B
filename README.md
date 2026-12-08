# MediSlot Clinic Appointment Booking System (ITUE301 Set B)

**Student:** Krish Sankhavara  
**Roll Number:** 24DCE123  
**Batch:** B  
**Subject:** ITUE301 - Advanced Web Development Frameworks  
**Question Paper:** SET B  
**Repository:** https://github.com/Krish1216-web/itue301-exam-24DCE123-B  

---

## 1. Project Introduction

**MediSlot** is a full-stack Clinic Appointment Booking System built for the ITUE301 Advanced Web Development Frameworks (Set B) practical examination. It allows patients to register, authenticate via JWT, browse clinic specialists, calculate consultation fees dynamically (in-person vs. video discount), book morning appointment slots with concurrency-safe double-booking prevention, filter and cancel bookings, and receive asynchronous appointment confirmation reminders. Doctors can log in to a dedicated lazy-loaded Doctor Panel to manage doctor availability and progress patient appointment statuses strictly forward.

---

## 2. Technology Stack

- **Frontend:** React 18, Vite 6, React Router DOM 6, Axios, Context API (`AuthContext`)
- **Backend:** Node.js, Express.js, Mongoose 8, MongoDB 8.2.3
- **Security & Auth:** JSON Web Tokens (`jsonwebtoken`, 1-hour expiry), `bcryptjs` password hashing, role-based access control (`authGuard`, `authorize`)
- **Performance & Events:** `node-cache` (60s TTL), Node.js `EventEmitter` (non-blocking async reminder listener)
- **Version Control & Verification:** Git, GitHub, Chrome DevTools / Headless Chrome CDP

---

## 3. Folder Structure

```text
MediSlot/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── AppointmentCard.jsx
│   │   │   ├── NavBar.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── pages/
│   │   │   ├── LoginPage.jsx
│   │   │   ├── BookAppointmentPage.jsx
│   │   │   ├── MyAppointmentsPage.jsx
│   │   │   └── DoctorPanel.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Doctor.js
│   │   └── Appointment.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── doctorController.js
│   │   └── appointmentController.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── doctorRoutes.js
│   │   └── appointmentRoutes.js
│   ├── middleware/
│   │   ├── requestLogger.js
│   │   ├── authGuard.js
│   │   ├── authorize.js
│   │   ├── validateAppointment.js
│   │   └── errorHandler.js
│   ├── events/
│   │   └── appointmentEvents.js
│   ├── listeners/
│   │   └── reminderListener.js
│   ├── utils/
│   │   └── cache.js
│   ├── seed.js
│   ├── server.js
│   ├── .env.example
│   └── package.json
├── screenshots/
│   ├── 01_login_page.png
│   ├── 02_book_appointment_video_fee.png
│   ├── 03_booking_confirmed.png
│   ├── 04_my_appointments.png
│   ├── 05_doctor_panel.png
│   ├── 06_backend_cache_events_build_evidence.png
│   ├── 07_production_build_chunk.png
│   └── 08_backend_console_reminder.png
├── README.md
├── .gitignore
└── 24DCE123_SetB_Report.pdf
```

---

## 4. Installation Steps

```bash
git clone https://github.com/Krish1216-web/itue301-exam-24DCE123-B.git
cd itue301-exam-24DCE123-B

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

---

## 5. Frontend Execution

```bash
cd frontend

# Start development server (http://localhost:5173)
npm run dev

# Build production bundle
npm run build

# Preview production bundle
npm run preview
```

---

## 6. Backend Execution

Ensure MongoDB is running locally, configure `backend/.env`, seed initial doctors and the doctor account, then start the Express server:

```bash
cd backend

# Seed initial doctors (4 doctors including 1 unavailable) and doctor user
npm run seed

# Start Express API (http://localhost:5000)
npm run dev
# or for production
npm start
```

---

## 7. MongoDB Configuration & Task 4 Business Rules

- **Database URI:** `mongodb://127.0.0.1:27017/medislot` (verified with local MongoDB `8.2.3`).
- **Collections & Validations (`timestamps: true` on all schemas):**
  - `User`: `name` (required), `email` (required, unique, lowercase), `password` (required, `select: false`, hashed via `bcryptjs`), `phone` (10-digit validation `/^\d{10}$/`), `role` (`patient`, `doctor`, `admin`, default `patient`).
  - `Doctor`: `name` (required), `specialization` (required), `consultationFee` (`min: 100`, `max: 5000`), `isAvailable` (Boolean, default `true`).
  - `Appointment`: `appointmentNo` (unique, required, `MS` + timestamp + 6 random digits), `patientId` (ref `User`), `doctorId` (ref `Doctor`), `date` (stored at UTC midnight), `timeSlot` (`09:00`–`12:30`), `visitType` (`in-person`, `video`), `fee` (`min: 0`), `status` (`booked`, `checked-in`, `in-consultation`, `completed`, `cancelled`, default `booked`).
- **Indexes on `Appointment`:**
  1. Partial unique compound index `{ doctorId: 1, date: 1, timeSlot: 1 }` with `partialFilterExpression: { status: { $in: ['booked', 'checked-in', 'in-consultation', 'completed'] } }` — enforces atomic database-level double-booking protection (`HTTP 409`) while allowing cancelled slots to be booked again.
  2. Compound query index `{ patientId: 1, date: -1 }` — optimizes newest-first patient appointment lookups.

---

## 8. Environment Variables

### `frontend/.env` (from `frontend/.env.example`)
```env
VITE_API_URL=http://localhost:5000/api/v1
```

### `backend/.env` (from `backend/.env.example`)
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/medislot
JWT_SECRET=replace_with_a_strong_random_jwt_secret
JWT_EXPIRES_IN=1h
CLIENT_ORIGIN=http://localhost:5173

# Secure seed configuration for initial doctor account
SEED_DOCTOR_NAME=Dr. Aarav Mehta
SEED_DOCTOR_EMAIL=doctor@medislot.local
SEED_DOCTOR_PHONE=9876543210
SEED_DOCTOR_PASSWORD=replace_with_a_strong_doctor_password
```

*(Security note: `.env` files are excluded via `.gitignore` and are never committed.)*

---

## 9. REST API Endpoints & Middleware

### Middleware Pipeline
1. `requestLogger` — logs `[METHOD] [PATH] [STATUS] [RESPONSE-TIME ms]` using `res.on('finish')`.
2. `authGuard` — verifies `Authorization: Bearer <token>`, attaches `req.user = { id, role }`, returns `401` for missing/invalid/expired tokens.
3. `authorize(...roles)` — returns `403` when `req.user.role` is not permitted.
4. `validateAppointment` — validates `doctorId` ObjectId, rejects past dates, enforces valid morning slots (`09:00`–`12:30`) and visit types (`in-person`, `video`) before DB queries.
5. `notFoundHandler` & `errorHandler` — returns `{ success: false, message }` with `400` (`ValidationError`/`CastError`), `401` (JWT errors), `404` (unknown routes), `409` (MongoDB duplicate key `11000`), and `500` (server errors).

### All 8 API Endpoints (`/api/v1`)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/auth/register` | Public | Registers user with `bcryptjs` hash; always assigns `patient` role; returns 1h JWT |
| `POST` | `/api/v1/auth/login` | Public | Authenticates user and returns 1h JWT (`{ id, role }`) without password hash |
| `GET` | `/api/v1/doctors` | Public | Lists doctors sorted by name; uses `node-cache` (`doctors:all`, `X-Cache: MISS/HIT`) |
| `PATCH` | `/api/v1/doctors/:id` | `doctor` | Updates `isAvailable` and invalidates `doctors:all` cache |
| `POST` | `/api/v1/appointments` | Authenticated | Validates input, computes fee server-side, creates booking (`201`), emits `appointment-booked` |
| `GET` | `/api/v1/appointments/my` | Authenticated | Returns logged-in patient's appointments sorted newest first with doctor `name` & `specialization` |
| `PATCH` | `/api/v1/appointments/:id/cancel` | Owner (`403` if non-owner) | Cancels a `booked` appointment (`400` if status is not `booked`) |
| `PATCH` | `/api/v1/appointments/:id/status` | `doctor` | Advances status strictly forward (`booked → checked-in → in-consultation → completed`) |

---

## 10. Richardson Maturity Model (RMM) Level

**Level 2 (Resources + HTTP Verbs + HTTP Status Codes)**  
MediSlot exposes noun-based resource URIs (`/api/v1/doctors`, `/api/v1/appointments`, `/api/v1/appointments/:id/cancel`) manipulated via standard HTTP methods (`GET`, `POST`, `PATCH`) with semantic status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`). It does not reach Level 3 because JSON responses do not embed HATEOAS hypermedia action links.

---

## 11. Task 2: Lazy-Loading Measurements

`DoctorPanel` is lazy-loaded via `React.lazy` and `Suspense` (`fallback` renders `"Loading doctor tools..."`), wrapped inside `ProtectedRoute` (`allowedRoles={['doctor']}`, redirecting non-doctors to `/my-appointments`).

| Build Stage | Main JS Bundle | Main Gzip | `DoctorPanel` Chunk | `DoctorPanel` Gzip | CSS Bundle |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Before Lazy Loading** (`cf7022d`) | `dist/assets/index-EVIGMBTr.js` (**249.31 kB**) | `82.46 kB` | None (bundled in main) | — | `8.69 kB` (`gzip: 2.42 kB`) |
| **After Lazy Loading** (`88b5793`) | `dist/assets/index-pzdOkiCM.js` (**246.59 kB**) | `82.20 kB` | `dist/assets/DoctorPanel-5q0TR99r.js` (**4.40 kB**) | `1.62 kB` | `8.69 kB` (`gzip: 2.42 kB`) |

### Testing Lazy Loading with Chrome DevTools (Slow 3G)
1. Run `npm run build && npm run preview` inside `frontend/`.
2. Open Chrome DevTools (`F12`) → **Network** tab → enable **Disable cache** and set throttling to **Slow 3G**.
3. Log in as a `patient`: `DoctorPanel-*.js` is not fetched, and visiting `/doctor` redirects immediately to `/my-appointments`.
4. Log in as a `doctor` and visit `/doctor`: `"Loading doctor tools..."` renders while `DoctorPanel-5q0TR99r.js` (`4.40 kB`) downloads on demand.

---

## 12. Task 5: Cache MISS/HIT Measurements & Async EventEmitter

### Observed `node-cache` Timings (`doctors:all`, 60s TTL)

| Measurement Round | Cache `MISS` Client Latency (Server Log) | Cache `HIT` Client Latency (Server Log) | `X-Cache` Sequence |
| :--- | :--- | :--- | :--- |
| **Run 1** | `5.55 ms` (`3.66 ms`) | `2.31 ms` (`0.66 ms`) | `MISS` → `HIT` |
| **Run 2** (after `PATCH /doctors/:id`) | `3.41 ms` (`2.21 ms`) | `1.47 ms` (`0.42 ms`) | `MISS` → `HIT` |
| **Run 3** (after `PATCH /doctors/:id`) | `4.88 ms` (`3.13 ms`) | `2.77 ms` (`0.56 ms`) | `MISS` → `HIT` |
| **Average** | **`4.61 ms`** (`3.00 ms` server) | **`2.18 ms`** (`0.55 ms` server) | **52.7% faster end-to-end** (`81.7%` less server work) |

**Performance Interpretation:** Serving `GET /api/v1/doctors` from `node-cache` reduces end-to-end client latency by over half (`4.61 ms` → `2.18 ms`) and cuts server-side execution time by ~82% (`3.00 ms` → `0.55 ms`) by avoiding MongoDB round-trips and BSON deserialization.

### Observed Asynchronous EventEmitter Output
- `[REMINDER] start | appointmentNo=MS1796721038176736561 | timestamp=2026-12-08T09:10:38.182Z`
- `[POST] [/api/v1/appointments] [201] [9.95 ms]` *(logged before reminder finishes)*
- `[REMINDER] done  | appointmentNo=MS1796721038176736561 | timestamp=2026-12-08T09:10:40.194Z` *(2.01s later)*

---

## 13. Scaling Analysis

Across three load-balanced backend instances, in-memory `node-cache` becomes inconsistent because `PATCH /doctors/:id` invalidates `doctors:all` on only the instance handling that request, leaving the other two instances serving stale availability for up to 60 seconds. Similarly, an in-process `EventEmitter` is volatile and process-bound—any crash or restart during the 2-second reminder delay drops pending SMS jobs, and events cannot be balanced across workers. Concurrent slot booking race conditions across multiple instances are safely prevented at the database layer via MongoDB's atomic partial unique index, avoiding brittle application-level locks. To keep API nodes truly stateless and horizontally scalable, replace `node-cache` with a centralized **Redis** cache, move async reminders onto a durable shared **message queue** (such as BullMQ on Redis or RabbitMQ), and rely on **atomic database unique constraints** for slot integrity.

---

## 14. Testing Instructions

1. **Frontend Build & UI Verification:**
   - Run `npm run build` in `frontend/` and verify zero compilation errors and a separate `DoctorPanel-*.js` chunk.
   - Start backend (`npm run dev` in `backend/`) and frontend (`npm run dev` in `frontend/`), register a patient at `/`, book both video (80% fee) and in-person (100% fee) slots at `/book`, verify combined filters and non-refetching cancellation at `/my-appointments`, and verify `doctor` access to `/doctor`.
2. **Backend API & Business Rule Verification:**
   - Run `npm run seed` in `backend/` to verify 4 seeded doctors (including 1 unavailable) and secure `doctor` account creation.
   - Verify all 8 endpoints: forced `patient` role on registration, `401` on invalid/expired JWT, `403` on patient accessing doctor endpoints or cancelling another patient's booking, `400` on invalid slot/past date/unavailable doctor/skipped status transition, `409` on concurrent duplicate booking, `201` non-blocking booking response before `[REMINDER] done`, and `X-Cache: MISS` → `HIT` → `MISS` after availability toggle.

---

## 15. Screenshot Evidence List

Genuine screenshots captured directly from the running application, Vite production build, and Express/MongoDB console:

| File | Exam Evidence / Description |
| :--- | :--- |
| [01_login_page.png](screenshots/01_login_page.png) | Live MediSlot Clinic Login & Patient Registration portal (`/`) |
| [02_book_appointment_video_fee.png](screenshots/02_book_appointment_video_fee.png) | Book Appointment page (`/book`) showing live doctors and render-derived 80% Video fee (`Rs 1200` -> `Rs 960`) |
| [03_booking_confirmed.png](screenshots/03_booking_confirmed.png) | Confirmation banner displaying server-generated `appointmentNo` (`MS...`) |
| [04_my_appointments.png](screenshots/04_my_appointments.png) | **Exam #1:** `MyAppointmentsPage` showing `AppointmentCard`s, all 5 colored status badges (`booked` blue, `checked-in` teal, `in-consultation` orange, `completed` green, `cancelled` grey), `VIDEO` badge, `Cancel` button, and both filters |
| [05_doctor_panel.png](screenshots/05_doctor_panel.png) | Lazy-loaded Doctor Panel (`/doctor`) with appointment status workflow and doctor availability controls |
| [06_backend_cache_events_build_evidence.png](screenshots/06_backend_cache_events_build_evidence.png) | Combined verification capture of Vite lazy-chunk build, `DoctorPanel` dynamic network trace, `X-Cache: MISS/HIT`, MongoDB 8.2.3 indexes, and async `EventEmitter` logs |
| [07_production_build_chunk.png](screenshots/07_production_build_chunk.png) | **Exam #4:** `npm run build` production output showing the separate `DoctorPanel-5q0TR99r.js` (`4.40 kB`) chunk |
| [08_backend_console_reminder.png](screenshots/08_backend_console_reminder.png) | **Exam #7:** Backend Express console showing `POST /api/v1/appointments [201]` logged by `requestLogger` before `[REMINDER] done` (+2s) |

*(Note: Interactive desktop GUI screenshots for **Postman** `#2/#3/#6`, **Chrome DevTools Slow 3G Network panel** `#5`, and **MongoDB Compass** `#8` cannot be captured in headless automation without fabricating UIs and should be snapped manually if needed during viva; the underlying endpoints, cache headers, lazy chunk request, and saved MongoDB documents are all verified live.)*

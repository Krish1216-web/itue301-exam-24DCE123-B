# itue301-exam-24DCE123-B
ITUE301 AWDF External Practical Examination - MediSlot Set B

**Student:** Krish Sankhavara  
**Roll Number:** 24DCE123  
**Batch:** B  
**Subject:** ITUE301 - Advanced Web Development Frameworks (Set B)  
**Project:** MediSlot Clinic Appointment Booking System  

---

## Frontend Setup & Execution (Tasks 1 & 2)

### Environment Configuration
Create `frontend/.env` from `frontend/.env.example`:

```env
VITE_API_URL=http://localhost:5000/api/v1
```

### Run Frontend
```bash
cd frontend
npm install
npm run dev
```

### Production Build
```bash
cd frontend
npm run build
```

---

## Task 2: API Integration & Lazy Loading Performance Evidence

### Implemented Integration
- Configured Axios instance in `frontend/src/services/api.js` using `VITE_API_URL`.
- `BookAppointmentPage` fetches doctors from `GET /api/v1/doctors`, derives payable fee during render (`consultationFee` for in-person, `Math.round(consultationFee * 0.8)` for video), submits `POST /api/v1/appointments`, and displays either the server-generated `appointmentNo` or server validation/conflict error.
- `MyAppointmentsPage` fetches `GET /api/v1/appointments/my` inside `useEffect` with `Authorization: Bearer <token>`, manages `appointments`, `loading`, and `error` (`"Unable to load your appointments. Please try again."`), handles HTTP `401` by calling `logout()` and redirecting to `/`, combines `status` and `visitType` filters locally without additional API requests, and cancels via `PATCH /api/v1/appointments/:id/cancel` updating state directly from the response.
- `DoctorPanel` is code-split with `React.lazy` and `Suspense` (`fallback` renders `"Loading doctor tools..."`), and non-doctor users are redirected to `/my-appointments` by `ProtectedRoute`.

### Bundle Size Comparison (Before vs After Lazy Loading)

| Build Stage | Main JS Chunk | Main JS Gzip | Separate `DoctorPanel` Chunk | `DoctorPanel` Gzip | CSS Bundle |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Before Lazy Loading** (`cf7022d`) | `dist/assets/index-EVIGMBTr.js` (**249.31 kB**) | `82.46 kB` | None (bundled into main chunk) | — | `8.69 kB` (`gzip: 2.42 kB`) |
| **After Lazy Loading** (`React.lazy` + `Suspense`) | `dist/assets/index-pzdOkiCM.js` (**246.59 kB**) | `82.20 kB` | `dist/assets/DoctorPanel-5q0TR99r.js` (**4.40 kB**) | `1.62 kB` | `8.69 kB` (`gzip: 2.42 kB`) |

### Testing Lazy Loading with Chrome DevTools (Slow 3G)
1. Build and preview the production bundle:
   ```bash
   cd frontend
   npm run build
   npm run preview
   ```
2. Open Chrome DevTools (`F12`) and switch to the **Network** tab.
3. Check **Disable cache** and set network throttling to **Slow 3G**.
4. Log in with a `patient` account: observe that `DoctorPanel-*.js` is **not** downloaded, and navigating to `/doctor` immediately redirects to `/my-appointments`.
5. Log in with a `doctor` account and navigate to `/doctor`: observe the `"Loading doctor tools..."` `Suspense` fallback displayed while `DoctorPanel-5q0TR99r.js` (`4.40 kB`) downloads over Slow 3G before rendering `DoctorPanel`.

---

## Backend Setup & Task 3 REST API

### Environment Configuration
Create `backend/.env` from `backend/.env.example`:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/medislot
JWT_SECRET=replace_with_a_strong_random_jwt_secret
JWT_EXPIRES_IN=1h
CLIENT_ORIGIN=http://localhost:5173
```

### Run Backend
```bash
cd backend
npm install
npm run dev
```

### Implemented Middleware Pipeline
1. `requestLogger` — uses `res.on('finish')` to log `[METHOD] [PATH] [STATUS] [RESPONSE-TIME ms]`.
2. `authGuard` — validates `Authorization: Bearer <token>`, verifies JWT, attaches `req.user = { id, role }`, and returns `401` on missing/invalid/expired tokens.
3. `authorize(...roles)` — returns `403` when `req.user.role` is not permitted.
4. `validateAppointment` — validates `doctorId` ObjectId, rejects past dates, enforces allowed morning slots (`09:00`–`12:30`) and visit types (`in-person`, `video`) before database queries.
5. `notFoundHandler` & `errorHandler` — returns structured `{ success: false, message }` JSON with HTTP `400` (`ValidationError` / `CastError`), `401` (JWT errors), `404` (unknown routes), `409` (MongoDB duplicate key `11000`), and `500` (server errors).

### Implemented REST API Endpoints (8 Endpoints)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/auth/register` | Public | Register user (password hashed via `bcryptjs`, role always forced to `patient`, returns 1h JWT) |
| `POST` | `/api/v1/auth/login` | Public | Authenticate user and return 1h JWT containing `{ id, role }` |
| `GET` | `/api/v1/doctors` | Public | List clinic doctors sorted by name |
| `PATCH` | `/api/v1/doctors/:id` | `doctor` | Update doctor `isAvailable` flag |
| `POST` | `/api/v1/appointments` | Authenticated | Validate input, compute fee server-side, generate `MS...` number, prevent clashes (`409`) |
| `GET` | `/api/v1/appointments/my` | Authenticated | Return logged-in patient's appointments sorted newest first with populated doctor details |
| `PATCH` | `/api/v1/appointments/:id/cancel` | Owner (`403` otherwise) | Cancel a `booked` appointment (`400` if status is not `booked`) |
| `PATCH` | `/api/v1/appointments/:id/status` | `doctor` | Advance appointment strictly along `booked → checked-in → in-consultation → completed` |

---

## MongoDB Configuration & Task 4 Business Rules

### Collections, Validations & Indexes
All schemas use `timestamps: true`:
- **`User`**: `name` (required), `email` (required, unique, lowercase), `password` (required, `select: false`, hashed via `bcryptjs` pre-save hook), `phone` (10-digit regex `/^\d{10}$/`), `role` (`patient`, `doctor`, `admin`, default `patient`).
- **`Doctor`**: `name` (required), `specialization` (required), `consultationFee` (`min: 100`, `max: 5000`), `isAvailable` (Boolean, default `true`).
- **`Appointment`**: `appointmentNo` (unique, required, `MS` + timestamp + 6 random digits), `patientId` (ref `User`), `doctorId` (ref `Doctor`), `date` (normalized to UTC midnight at both middleware and schema setter levels), `timeSlot` (`09:00`–`12:30`), `visitType` (`in-person`, `video`), `fee` (`min: 0`), `status` (`booked`, `checked-in`, `in-consultation`, `completed`, `cancelled`, default `booked`).
- **Indexes on `Appointment`**:
  1. Partial unique compound index `{ doctorId: 1, date: 1, timeSlot: 1 }` with `partialFilterExpression: { status: { $in: ['booked', 'checked-in', 'in-consultation', 'completed'] } }` — enforces atomic database-level uniqueness for active bookings while allowing cancelled slots to be booked again.
  2. Compound query index `{ patientId: 1, date: -1 }` — accelerates newest-first patient appointment queries.

### Database Seeding
Configure `SEED_DOCTOR_NAME`, `SEED_DOCTOR_EMAIL`, `SEED_DOCTOR_PHONE`, and `SEED_DOCTOR_PASSWORD` in `backend/.env` (never commit `.env`), then run:

```bash
cd backend
npm run seed
```

This idempotently seeds 4 doctors (3 available, 1 unavailable) and creates the `doctor` account with a `bcryptjs`-hashed password.

### Task 4 Verification Results (MongoDB 8.2.3)
- **Idempotent Seeding:** 4 doctors (1 unavailable) and 1 bcrypt-hashed `doctor` account created on first run; 0 duplicates on second run.
- **Schema & UTC Midnight:** Rejected invalid 10-digit phone and `consultationFee` outside `100..5000`; stored appointment dates at exact `YYYY-MM-DDT00:00:00.000Z`.
- **Server-Side Fee Calculation:** Ignored client-supplied fees; computed `850` for in-person (`100%`) and `266` (`Math.round(333 * 0.8)`) for video.
- **Concurrency Clash Protection:** 5 simultaneous `POST /api/v1/appointments` requests for the same `(doctorId, date, timeSlot)` produced **1 × HTTP 201** and **4 × HTTP 409**.
- **Cancellation & Slot Reuse:** Non-owner cancel returned `403`, owner cancel returned `200`, and 3 simultaneous rebooking requests on the cancelled slot produced **1 × HTTP 201** and **2 × HTTP 409**.
- **Status Transitions & Population:** Forward-only transitions (`booked → checked-in → in-consultation → completed`) succeeded (`200`), while skipped/backward transitions and cancelling a `checked-in` appointment returned `400`; `GET /api/v1/appointments/my` returned newest-first results populated with doctor `name` and `specialization`.

---

## Task 5: Caching, Asynchronous EventEmitter, RMM & Scaling Analysis

### Caching (`node-cache`) & Event-Driven Reminders
- **`backend/utils/cache.js`**: Configures `node-cache` with a 60-second TTL (`stdTTL: 60`) and cache key `doctors:all`.
- **`GET /api/v1/doctors`**: Returns `X-Cache: MISS` when querying MongoDB and populating `doctors:all`, and `X-Cache: HIT` when serving directly from memory.
- **`PATCH /api/v1/doctors/:id`**: Updates `isAvailable` (doctor-only) and invalidates `doctors:all` via `cache.del('doctors:all')` so the next `GET` returns `X-Cache: MISS`.
- **`backend/events/appointmentEvents.js` & `backend/listeners/reminderListener.js`**: Exports a single shared `AppointmentEvents` (`EventEmitter`) instance; `POST /api/v1/appointments` emits `appointment-booked` after saving and immediately returns HTTP `201`, while the startup-registered listener logs `[REMINDER] start`, simulates a 2-second async SMS delay, logs `[REMINDER] done`, and catches errors without crashing the server.

### Observed Cache MISS vs HIT Measurements (3 Runs Each)

| Measurement Round | Cache `MISS` Client Latency (Server Log) | Cache `HIT` Client Latency (Server Log) | Header Sequence |
| :--- | :--- | :--- | :--- |
| **Run 1** | `5.55 ms` (`3.66 ms`) | `2.31 ms` (`0.66 ms`) | `MISS` → `HIT` |
| **Run 2** (after `PATCH /doctors/:id`) | `3.41 ms` (`2.21 ms`) | `1.47 ms` (`0.42 ms`) | `MISS` → `HIT` |
| **Run 3** (after `PATCH /doctors/:id`) | `4.88 ms` (`3.13 ms`) | `2.77 ms` (`0.56 ms`) | `MISS` → `HIT` |
| **Average** | **`4.61 ms`** (`3.00 ms` server) | **`2.18 ms`** (`0.55 ms` server) | **52.7% faster end-to-end** (`81.7%` less server work) |

**Performance Interpretation:** Even on a local MongoDB 8.2.3 instance with only 4 doctor documents, serving `GET /api/v1/doctors` from `node-cache` cuts end-to-end response latency more than in half (`4.61 ms` → `2.18 ms`) and eliminates ~82% of server-side execution time (`3.00 ms` → `0.55 ms`) by avoiding database round-trips and BSON deserialization; under production network hops and larger collections, the relative gain increases substantially.

### Observed Asynchronous EventEmitter Output
- `[REMINDER] start | appointmentNo=MS1796721038176736561 | timestamp=2026-12-08T09:10:38.182Z`
- `[POST] [/api/v1/appointments] [201] [9.95 ms]` *(logged before reminder finishes)*
- `[REMINDER] done  | appointmentNo=MS1796721038176736561 | timestamp=2026-12-08T09:10:40.194Z` *(2.01s later)*

### Richardson Maturity Model (RMM) Level
**Level 2 (Resources + HTTP Verbs + HTTP Status Codes)**  
MediSlot exposes noun-based resource URIs (`/api/v1/doctors`, `/api/v1/appointments`, `/api/v1/appointments/:id/cancel`) manipulated via standard HTTP methods (`GET`, `POST`, `PATCH`) with semantic status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`). It does not reach Level 3 because JSON responses do not embed HATEOAS hypermedia action links.

### Scaling Analysis (Multi-Instance Stateless Deployment)
Across three load-balanced backend instances, in-memory `node-cache` becomes inconsistent because `PATCH /doctors/:id` invalidates `doctors:all` on only the instance handling that request, leaving the other two instances serving stale availability for up to 60 seconds. Similarly, an in-process `EventEmitter` is volatile and process-bound—any crash or restart during the 2-second reminder delay drops pending SMS jobs, and events cannot be balanced across workers. Concurrent slot booking race conditions across multiple instances are safely prevented at the database layer via MongoDB's atomic partial unique index, avoiding brittle application-level locks. To keep API nodes truly stateless and horizontally scalable, replace `node-cache` with a centralized **Redis** cache, move async reminders onto a durable shared **message queue** (such as BullMQ on Redis or RabbitMQ), and rely on **atomic database unique constraints** for slot integrity.

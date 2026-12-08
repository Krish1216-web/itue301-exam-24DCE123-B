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

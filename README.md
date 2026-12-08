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

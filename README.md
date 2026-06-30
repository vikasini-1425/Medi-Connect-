MediConnect Backend
===================

This is a ready-to-run Node.js + Express + MongoDB backend for the MediConnect frontend demo.

Quick start:
1. Copy `.env.example` to `.env` and set values.
2. npm install
3. npm run dev   (requires nodemon) or npm start
4. API runs on http://localhost:5000 by default.

Routes:
- POST /api/auth/register
- POST /api/auth/login
- POST /api/appointments  (protected)
- GET  /api/appointments/me (protected)
- PATCH /api/appointments/:id/status (protected, doctor/admin)
- POST /api/patients/vault (protected)
- GET  /api/patients/vault (protected)
- POST /api/doctors/feedback (protected)
- GET  /api/doctors/:doctorId/feedback

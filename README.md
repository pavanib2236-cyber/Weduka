# Wedding Event Management System

Full-stack platform connecting wedding customers with vendors, with an admin layer for verification and reporting.

## Structure
- `backend/` — Spring Boot (Java 21), MySQL, JWT auth, Razorpay, Cloudinary, iText
- `frontend/` — React + Vite + Tailwind
- `.github/workflows/` — CI/CD pipeline (build backend + frontend on push)

## Getting started

### Backend
```
cd backend
mvn spring-boot:run
```
Requires a local MySQL instance (`wedplan_db`) and env vars: `DB_USERNAME`, `DB_PASSWORD`, `JWT_SECRET`, `CLOUDINARY_*`, `RAZORPAY_*`.

### Frontend
```
cd frontend
npm install
npm run dev
```

## Build order
DB schema → auth/RBAC → vendor management → search/booking → payments → wedding planning tools (budget, guests, checklist) → notifications/reviews/wishlist → AI features → admin reports.

See `docs/wedding_event_management_build_prompt.md` for the full spec.

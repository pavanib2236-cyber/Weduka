# Build Prompt: Wedding Event Management System

Build a full-stack **Wedding Event Management System** — a platform connecting customers planning weddings with vendors (photographers, caterers, decorators, venues, makeup artists, etc.), with an admin layer for oversight.

## Tech stack
- **Backend:** Java 21, Spring Boot (Spring MVC, Spring Security, Spring Data JPA, Hibernate)
- **Frontend:** React with Tailwind CSS / Bootstrap
- **Database:** MySQL
- **Auth:** JWT-based authentication, BCrypt password hashing, role-based access control (Customer / Vendor / Admin)
- **Payments:** Razorpay (cards, UPI, net banking, wallets), supports partial payments and automatic refunds
- **File storage:** Cloudinary (vendor portfolio images, documents)
- **PDF generation:** iText / OpenPDF (booking invoices)
- **Deployment:** Backend on Render, frontend on Vercel, GitHub Actions for CI/CD

## Roles
1. **Customer** — plans a wedding, browses/books vendors, manages budget, guests, and checklist
2. **Vendor** — lists services, manages availability, responds to booking requests
3. **Admin** — verifies vendors, oversees platform activity, views reports

## Core modules & functional requirements

### Authentication & access
- Registration/login with JWT issuance and BCrypt-hashed passwords
- Role-based route and API restriction across Customer, Vendor, and Admin

### Vendor management
- Vendor profile creation with portfolio image upload (via Cloudinary)
- Service & pricing management with a live availability calendar
- Admin-driven vendor verification workflow before a vendor goes live

### Search & booking
- Vendor search/filter by category, city, budget range, and rating
- Booking request lifecycle: request → accept/reject → confirmed → completed, with status tracking
- Automatic PDF invoice generation on confirmed bookings

### Payments
- Razorpay checkout supporting partial payments
- Automatic refund handling for eligible cancellations

### Wedding planning tools
- Wedding profile with sub-events (Engagement, Haldi, Mehendi, Sangeet, Wedding, Reception)
- Budget planner with category-wise allocation and automatic deduction as bookings/payments occur
- Guest list management with RSVP tracking and invitation sending
- Wedding-day checklist/task tracker
- Notifications for booking updates, payment confirmations, and upcoming tasks
- Vendor reviews & ratings after service completion
- Wishlist for saved/shortlisted vendors

### AI-assisted features (medium priority — build last / first to cut if time-constrained)
- Vendor recommendations based on budget, location, and preferences
- Budget optimization suggestions
- Basic planning chatbot/assistant

### Admin
- Vendor verification queue and approval/rejection
- Platform reports: revenue, vendor performance, bookings, popularity trends

## Database schema (MySQL, 3NF)
Core entities: `Users`, `Roles`, `Vendors`, `VendorServices`, `Wedding`, `WeddingEvents`, `Bookings`, `Payments`, `Reviews`, `Guests`, `Invitations`, `Notifications`, `Wishlist`. Model relationships with proper foreign keys and cascade rules — one wedding has many events, guests, and bookings; one vendor has many services and bookings; one booking has one payment and can have one review.

## Non-functional requirements
- API response time under 800ms for standard requests
- Support at least 500 concurrent users
- Frontend page load under 2.5 seconds
- Secure password storage (BCrypt), JWT expiry/refresh handling
- Responsive UI across desktop and mobile

## What to deliver
1. A working Spring Boot backend exposing REST APIs for every module above, with proper DTOs, validation, and error handling
2. A React frontend with role-specific views (Customer dashboard, Vendor dashboard, Admin dashboard) and the auth flow wired end-to-end
3. MySQL schema/migration scripts matching the entity list, normalized to 3NF
4. Integration wiring for Razorpay, Cloudinary, and PDF invoice generation
5. A basic CI/CD setup (GitHub Actions) building and deploying backend to Render and frontend to Vercel

Build this incrementally in this order: **DB schema → auth/RBAC → vendor management → search/booking → payments → wedding planning tools (budget, guests, checklist) → notifications/reviews/wishlist → AI features → admin reports**, since each layer depends on the one before it.

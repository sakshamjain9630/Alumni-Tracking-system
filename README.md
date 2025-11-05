Alumni Tracking System (ATS)

Overview
- Three-tier web app for managing alumni, events, and engagement.
- Backend: Node.js + Express + MySQL
- Frontend: React + Vite + Tailwind CSS

Prerequisites
- Node.js 18+
- MySQL 8+

Setup: Database
1) Create schema and tables:
   - Import `sql/schema.sql` in MySQL
2) Optional seed data:
   - Import `sql/seed.sql`

Setup: Backend
1) Copy backend env:
   - Create `backend/.env` using environment variables described below
2) Install deps:
   - `cd backend && npm install`
3) Run dev server:
   - `npm run dev`

Backend Environment Variables (`backend/.env`)
- PORT=4000
- DB_HOST=localhost
- DB_PORT=3306
- DB_USER=root
- DB_PASSWORD=your_password
- DB_NAME=ats_db
- JWT_SECRET=super_secret_jwt_key_change_me
- JWT_EXPIRES_IN=1d
- CORS_ORIGIN=http://localhost:5173

Seed Admin
POST http://localhost:4000/api/auth/admin/seed
Body JSON: { "name":"Admin", "email":"admin@example.com", "password":"Passw0rd!" }

Auth
- Login: POST /api/auth/login { email, password }
- Register Alumni: POST /api/auth/alumni/register { fullName, email, password, deptId, batchId }

Key Endpoints (Admin)
- Departments: /api/departments (GET, POST, PUT/:id, DELETE/:id)
- Batches: /api/batches (GET, POST, PUT/:id, DELETE/:id)
- Events: /api/events (GET, POST, PUT/:id, DELETE/:id)
- Reports: /api/reports/*. 

Key Endpoints (Alumni)
- Me: GET/PUT /api/alumni/me
- Events: GET /api/events, POST /api/events/:id/register

Setup: Frontend
1) `cd frontend && npm install`
2) `npm run dev` (default: http://localhost:5173)

Notes
- Email verification and notifications are scaffold-ready for later integration.
- Ensure JWT token is sent as Authorization: Bearer <token>.



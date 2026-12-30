# HireHub — MERN Job Portal

A responsive full-stack job portal starter with separate employer and candidate experiences.

## Stack
- React + Vite + React Router
- Node.js + Express
- MongoDB + Mongoose
- JWT authentication + bcrypt password hashing
- Multer resume uploads (PDF only)
- Nodemailer email notifications (SMTP configurable)

## Run locally

### 1. Requirements
Node.js 20+, npm, and MongoDB (local or Atlas).

### 2. Backend
```bash
cd server
cp .env.example .env
npm install
npm run dev
```
Set `MONGODB_URI`, `JWT_SECRET`, and SMTP values in `server/.env`.

### 3. Frontend
In another terminal:
```bash
cd client
npm install
npm run dev
```
Open the Vite URL (normally http://localhost:5173).

## Included API
- `POST /api/auth/register` and `/api/auth/login`
- `GET /api/auth/me`
- `GET /api/jobs` (search, location, type, page)
- `GET /api/jobs/:id`
- `POST /api/jobs` (employer)
- `PATCH /api/jobs/:id` and `DELETE /api/jobs/:id` (owner employer)
- `POST /api/applications/:jobId` (candidate; PDF resume upload)
- `GET /api/applications/mine` (candidate)
- `GET /api/applications/employer` (employer's job applications)
- `PATCH /api/applications/:id/status` (employer)
- `PATCH /api/users/profile` (candidate profile)

## Production checklist
Use HTTPS, a strong JWT secret, managed object storage for resumes, rate limiting, CSRF strategy if using cookies, email provider credentials, malware scanning for uploads, database backups, and a production frontend origin in CORS. The local upload directory is for development only. Never commit `.env` or uploaded resumes.

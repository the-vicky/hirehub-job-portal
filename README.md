# HireHub — Full-Stack Job Portal

HireHub connects job seekers with employers through a responsive job portal. Candidates can discover jobs, manage their profiles and apply with a PDF resume. Employers can publish jobs and review applications.

## Features
- Candidate and employer registration/login with JWT authentication and bcrypt password hashing
- Job listings with text search, location and employment-type filters
- Employer-owned job creation, editing and deletion
- Candidate profile management
- PDF resume upload (5 MB limit)
- Application tracking and employer status updates
- Configurable email notifications
- Paginated job listings

## Tech stack
- Frontend: React 18, Vite, React Router, Lucide
- Backend: Node.js, Express 4, Mongoose
- Database: MongoDB
- Authentication: JWT and bcryptjs
- Uploads: Multer
- Email: Nodemailer

## Requirements
- Node.js 20 or newer
- npm
- MongoDB Community Server or MongoDB Atlas

## Local setup

### 1. Backend
```bash
cd server
npm install
```
Copy `.env.example` to `.env`, then set your local values:
```bash
# Windows PowerShell
Copy-Item .env.example .env
# macOS/Linux
cp .env.example .env
```
Start the API:
```bash
npm run dev
```
The API defaults to `http://localhost:5000`. Health check: `GET /api/health`.

### 2. Frontend
Open another terminal:
```bash
cd client
npm install
npm run dev
```
Open the Vite URL printed in the terminal (normally `http://localhost:5173`).

## API overview
| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| GET | `/api/auth/me` | Signed in |
| GET | `/api/jobs?q=&location=&type=&page=` | Public |
| GET | `/api/jobs/:id` | Public |
| POST | `/api/jobs` | Employer |
| PATCH | `/api/jobs/:id` | Owning employer |
| DELETE | `/api/jobs/:id` | Owning employer |
| POST | `/api/applications/:jobId` | Candidate |
| GET | `/api/applications/mine` | Candidate |
| GET | `/api/applications/employer` | Employer |
| PATCH | `/api/applications/:id/status` | Employer |

Authenticated endpoints expect a bearer token in the `Authorization` header.

## Environment variables
See [server/.env.example](server/.env.example). Never commit real credentials or a populated `.env` file.

## Development notes
- Resume uploads are stored locally in `server/uploads` for development. Use private object storage and malware scanning before production.
- Configure SMTP values to enable email notifications.
- Use a strong, unique JWT secret and restrict CORS to your frontend origin.
- Run the frontend production build with `cd client && npm run build`.
- Automated tests and full browser-level verification should be added before deployment.

## Repository structure
```text
client/   React + Vite application
server/   Express API, models, middleware and routes
```

## License
No license has been added yet. Contact the repository owner before reusing this project.

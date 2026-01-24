# External Integrations

**Analysis Date:** 2026-01-24

## APIs & External Services

**Email Service:**
- EmailJS - Email delivery for contact form submissions
  - SDK/Client: `@emailjs/browser` v4.4.1
  - Implementation: `src/components/Contact.jsx` uses `emailjs.send()` method
  - Auth vars: `REACT_APP_EMAILJS_SERVICE_ID`, `REACT_APP_EMAILJS_TEMPLATE_ID`, `REACT_APP_EMAILJS_PUBLIC_KEY`
  - Purpose: Sends contact form messages directly from browser without backend involvement

**Form Handling:**
- Netlify Forms - Form processing and spam protection
  - Integration: Hidden form in `public/index.html` with `netlify` attribute
  - Honeypot: `netlify-honeypot="bot-field"` for spam detection
  - Form submission: Configured form name="contact" in app component (`src/App.jsx` lines 661-705)
  - Purpose: Provides fallback form submission when JavaScript is disabled

**Backend API Bridge:**
- Custom REST API (optional)
  - Base URL: `REACT_APP_API_URL` environment variable (defaults to `http://localhost:4000`)
  - Purpose: Optional backend for admin operations and project data management
  - When disabled: Admin panel unavailable, static project data used
  - When enabled: Admin can create/update/delete projects via API

## Data Storage

**Databases:**
- PostgreSQL (primary)
  - Connection: `DATABASE_URL=postgresql://postgres:anypassword@127.0.0.1:5432/portfolio?schema=public`
  - Client: Prisma ORM v5.15.1 (`@prisma/client`)
  - Schema: `server/prisma/schema.prisma`
  - Models: Project, ProjectLink, ProjectMetric, ProjectGallery, DetailSection, CodeSnippet, ProjectRevision

- SQLite (alternative for development)
  - Script: `npm run db:use-sqlite` in `server/package.json`
  - Schema: `server/prisma/schema.sqlite.prisma`
  - Purpose: Local development without PostgreSQL dependency

**File Storage:**
- S3-compatible object storage (optional)
  - Env vars: `S3_BUCKET`, `S3_REGION`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`
  - Status: Configured in `.env.example` but implementation incomplete
  - Purpose: Store project gallery images and media

- Local filesystem (primary)
  - Public assets: `public/` directory
  - Images: `public/img/` (e.g., `diagram.png`)
  - Purpose: Static assets served directly by frontend and backend

**Caching:**
- None - No caching layer currently implemented

## Authentication & Identity

**Auth Provider:**
- Custom JWT-based authentication
  - Implementation: `server/src/auth.ts` and `server/src/authRoutes.ts`
  - Credentials: Development ID/password (`DEV_ADMIN_ID`, `DEV_ADMIN_KEY`)
  - Token: JWT signed with `JWT_SECRET`
  - Endpoint: `POST /auth/login` returns `{ token }`
  - Purpose: Admin panel access control

**Authorization:**
- Bearer token in Authorization header
  - Format: `Authorization: Bearer {token}`
  - Used by: Admin endpoints (`POST /projects`, `PUT /projects/{id}`, `DELETE /projects/{id}`)
  - Validation: Required for project mutations via `server/src/authRoutes.ts`

## Monitoring & Observability

**Error Tracking:**
- None detected in codebase
- Errors logged to console in client and server

**Logs:**
- Console logging in browser (`src/components/Contact.jsx` line 47: `console.error()`)
- Server console output (environment var logging in `server/src/index.ts`)
- Netlify build logs (if deployed)
- No persistent logging service

## CI/CD & Deployment

**Hosting:**
- Netlify (recommended)
  - Configuration: `public/_redirects` for SPA routing
  - Netlify Forms: Integrated form handling
  - Builds: Automatic on git push
  - Deploy preview: Available for pull requests

**CI Pipeline:**
- Not explicitly configured
- Relies on Netlify's automatic builds based on git commits

**Build Commands:**
- Frontend: `npm run build` (Create React App)
- Backend: `npm run build` (tsup with ESM and CommonJS output)

## Environment Configuration

**Required env vars (Frontend):**
- `REACT_APP_EMAILJS_SERVICE_ID` - EmailJS service ID
- `REACT_APP_EMAILJS_TEMPLATE_ID` - EmailJS template ID
- `REACT_APP_EMAILJS_PUBLIC_KEY` - EmailJS public key
- `REACT_APP_API_URL` - Backend API endpoint (optional)
- `REACT_APP_ADMIN_ID` - Admin username (optional)
- `REACT_APP_ADMIN_KEY` - Admin password (optional)

**Required env vars (Backend):**
- `DATABASE_URL` - PostgreSQL connection string
- `JWT_SECRET` - JWT signing key
- `CORS_ORIGIN` - Allowed origins
- `PORT` - Server port

**Secrets location:**
- Frontend: `.env` file (git-ignored in `.gitignore`)
- Backend: `server/.env` file (git-ignored)
- Example templates: `server/.env.example`

## Webhooks & Callbacks

**Incoming:**
- Netlify Forms submissions - Form data submitted to Netlify endpoint
  - Endpoint: `https://netlify.app` (managed by Netlify)
  - Method: POST
  - Payload: Form name, email, message
  - Spam protection: Honeypot field

**Outgoing:**
- EmailJS HTTP requests from browser
  - Endpoint: `https://api.emailjs.com/api/v1.0/email/send`
  - Method: POST
  - Authentication: Public key in request
  - Payload: Service ID, template ID, form data

- Admin API requests from React admin panel to backend
  - Endpoints: `/projects` (CRUD), `/auth/login`
  - Methods: GET, POST, PUT, PATCH, DELETE
  - Authentication: JWT Bearer token in headers

## Data Flow

**Contact Form Submission:**
1. User fills form in `src/components/Contact.jsx` or `src/App.jsx`
2. Frontend submits to EmailJS via `@emailjs/browser`
3. EmailJS forwards to email provider (configured in EmailJS dashboard)
4. Optional fallback: Netlify Forms receives submission if EmailJS fails
5. User receives confirmation message in UI

**Project Management (Admin):**
1. Admin authenticates via `POST /auth/login` with credentials
2. Backend returns JWT token
3. Admin performs CRUD operations with token in Authorization header
4. Server validates JWT via `server/src/authRoutes.ts`
5. Prisma ORM executes database query
6. PostgreSQL persists changes
7. Client updates local state and displays confirmation

**Project Display:**
1. Frontend fetches projects via `GET /projects` (if API enabled)
2. Fallback: Uses static data from `src/data/projects.js`
3. Projects rendered in grid view or detail pages
4. Images loaded from `public/img/` or S3 (if configured)

---

*Integration audit: 2026-01-24*

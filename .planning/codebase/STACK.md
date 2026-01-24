# Technology Stack

**Analysis Date:** 2026-01-24

## Languages

**Primary:**
- JavaScript/JSX - React frontend components (`src/components/`, `src/pages/`)
- TypeScript - Backend Node.js server (`server/src/`)
- SQL - Prisma ORM schema definitions (`server/prisma/`)

**Secondary:**
- CSS/Tailwind - Styling (`src/styles/`, `tailwind.config.js`)

## Runtime

**Environment:**
- Node.js v16+ (specified in README prerequisites)

**Package Manager:**
- npm
- Lockfile: `package-lock.json` present in both root and `server/` directories

## Frameworks

**Core:**
- React 18.2.0 - Frontend UI framework
- Express 4.19.2 - Backend REST API server (`server/src/index.ts`)
- Prisma 5.15.1 - Database ORM with type generation (`server/prisma/schema.prisma`)

**Styling:**
- Tailwind CSS 3.3.6 - Utility-first CSS framework (`tailwind.config.js`)
- PostCSS 8.4.32 - CSS transformation pipeline (`postcss.config.js`)
- Autoprefixer 10.4.16 - Vendor prefix generation

**Animation:**
- Framer Motion 10.16.4 - React animation library

**Build/Dev:**
- Create React App (react-scripts 5.0.1) - Frontend development tooling
- tsup 8.1.0 - TypeScript bundler for backend (`server/package.json`)
- tsx 4.16.2 - TypeScript runtime for Node.js (`server/src/index.ts` execution)

**Utilities:**
- Zod 3.23.8 - Runtime schema validation (`server/src/projects.zod.ts`)
- class-variance-authority 0.7.0 - Component variant management (`src/components/ui/`)
- clsx 2.0.0 - Conditional className utility
- tailwind-merge 2.0.0 - Tailwind class merging utility
- lucide-react 0.294.0 - Icon library

## Key Dependencies

**Critical:**
- @emailjs/browser 4.4.1 - Email delivery service integration for contact form (`src/components/Contact.jsx`)
- @prisma/client 5.15.1 - Database client for server-side data access (`server/src/`)
- express 4.19.2 - HTTP server framework
- jsonwebtoken 9.0.2 - JWT authentication token generation and verification (`server/src/auth.ts`)
- cors 2.8.5 - Cross-origin resource sharing middleware (`server/src/index.ts`)
- helmet 7.1.0 - Security headers middleware (`server/src/index.ts`)

**Frontend:**
- react-dom 18.2.0 - React DOM rendering
- react-markdown 10.1.0 - Markdown parsing for project content
- react-syntax-highlighter 15.6.6 - Code syntax highlighting

**Development:**
- typescript 5.6.2 - TypeScript language support
- @types/react 18.2.37 - React type definitions
- @types/react-dom 18.2.15 - React DOM type definitions
- @types/cors 2.8.19 - CORS types for Express
- cross-env 7.0.3 - Cross-platform environment variable setting
- dotenv 16.4.5 - Environment variable file loading (`server/.env`)

## Configuration

**Environment:**
- Frontend: `.env` file for REACT_APP_* variables
  - `REACT_APP_API_URL` - Backend API endpoint
  - `REACT_APP_ADMIN_ID` - Admin login username
  - `REACT_APP_ADMIN_KEY` - Admin login password
  - `REACT_APP_EMAILJS_SERVICE_ID` - EmailJS service identifier
  - `REACT_APP_EMAILJS_TEMPLATE_ID` - EmailJS template identifier
  - `REACT_APP_EMAILJS_PUBLIC_KEY` - EmailJS public API key

- Backend: `server/.env` file for deployment
  - `PORT` - Server port (default 4000)
  - `CORS_ORIGIN` - Allowed CORS origins
  - `DATABASE_URL` - PostgreSQL connection string
  - `JWT_SECRET` - JWT signing secret
  - `DEV_ADMIN_ID` - Test admin username
  - `DEV_ADMIN_KEY` - Test admin password
  - `SERVE_FRONTEND` - Whether to serve built frontend from API server
  - S3 credentials for object storage (optional: `S3_BUCKET`, `S3_REGION`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`)

**Build:**
- `tailwind.config.js` - Tailwind CSS customization
- `postcss.config.js` - PostCSS plugin configuration
- `tsconfig.json` in server/ - TypeScript compilation settings
- `package.json` scripts:
  - Frontend: `npm start` (dev), `npm build` (production), `npm test` (testing)
  - Backend: `npm run dev` (tsx watch), `npm run build` (tsup), `npm run migrate:dev`, `npm run seed`

## Platform Requirements

**Development:**
- Node.js v16+ (from README)
- npm (package manager)
- PostgreSQL database (or SQLite via `db:use-sqlite` script)

**Production:**
- Node.js runtime environment
- PostgreSQL database (configured via `DATABASE_URL`)
- Static file serving capability (Netlify recommended based on `_redirects` file)
- Optional: S3-compatible object storage for media

## Deployment

**Frontend:**
- Builds to `build/` directory via Create React App
- Static files served via Netlify (configured in `public/_redirects`)
- Netlify Forms integration for contact form handling (form defined in `public/index.html`)

**Backend:**
- Compiles to `server/dist/` (both CommonJS and ESM)
- Can optionally serve frontend when `SERVE_FRONTEND=true`
- Runs on configurable port (default 4000)
- Health endpoint at `/health`

---

*Stack analysis: 2026-01-24*

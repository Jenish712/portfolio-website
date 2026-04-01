# Codebase Structure

**Analysis Date:** 2026-01-24

## Directory Layout

```
portfolio-website/
├── src/                          # Frontend React application
│   ├── components/               # Reusable React components
│   │   ├── ui/                   # Base UI primitives (buttons, cards, inputs, etc.)
│   │   ├── admin/                # Admin-specific components (form editors)
│   │   ├── About.jsx             # About/hero section component
│   │   ├── Contact.jsx           # Contact form section
│   │   ├── Footer.jsx            # Footer component
│   │   ├── Header.jsx            # Navigation header
│   │   ├── Projects.jsx          # Projects grid with filtering
│   │   ├── ProjectCard.jsx       # Individual project card
│   │   ├── ProjectDetail.jsx     # Project detail page
│   │   └── Skills.jsx            # Skills grid section
│   ├── pages/                    # Full page views
│   │   ├── Admin.jsx             # Admin panel for CRUD operations
│   │   └── Home.jsx              # Main homepage (if separate)
│   ├── data/                     # Static data and client storage
│   │   ├── profile.js            # Profile/personal info
│   │   ├── projects.js           # Static projects list
│   │   ├── projects-store.js     # Client-side project storage (localStorage wrapper)
│   │   ├── skills.js             # Skills grouped by category
│   │   ├── experience.js         # Work experience timeline
│   │   └── misc.js               # Highlights, publications, CTA text
│   ├── utils/                    # Helper functions
│   │   ├── router.js             # Hash-based routing (useHashRoute hook)
│   │   ├── api.js                # API fetch wrapper for backend calls
│   │   └── cn.js                 # Tailwind class merge utility
│   ├── styles/                   # Global CSS
│   │   ├── index.css             # Base styles (tailwind imports, fonts)
│   │   └── App.css               # App-specific animations and overrides
│   ├── App.jsx                   # Root app component with routing logic
│   └── index.js                  # React entry point
│
├── server/                       # Optional backend (Node.js/Express)
│   ├── src/
│   │   ├── index.ts              # Express app setup, route mounting
│   │   ├── auth.ts               # JWT middleware, role-based access
│   │   ├── authRoutes.ts         # POST /auth/login endpoint
│   │   ├── projects.ts           # GET/POST/PUT/DELETE /projects routes
│   │   └── projects.zod.ts       # Zod schemas for project validation
│   ├── prisma/
│   │   ├── schema.prisma         # Database models (Project, ProjectLink, etc.)
│   │   └── migrations/           # Database migration history
│   ├── scripts/
│   │   └── seed.ts               # Database seeding script
│   ├── dist/                     # Compiled TypeScript output (generated)
│   ├── node_modules/             # Server dependencies (generated)
│   ├── package.json              # Server dependencies (Express, Prisma, TypeScript)
│   └── tsconfig.json             # TypeScript config
│
├── public/                       # Static assets
│   └── img/                      # Images (favicons, etc.)
│
├── build/                        # Production build output (generated)
│   ├── static/
│   │   ├── css/                  # Bundled CSS
│   │   └── js/                   # Bundled JavaScript
│   └── index.html                # HTML entry point
│
├── .planning/
│   └── codebase/                 # GSD codebase documentation
│       ├── ARCHITECTURE.md
│       └── STRUCTURE.md
│
├── .env                          # Environment variables (git-ignored)
├── .gitignore                    # Git ignore rules
├── package.json                  # Frontend dependencies (React, Tailwind, Framer Motion)
├── tailwind.config.js            # Tailwind CSS configuration
├── postcss.config.js             # PostCSS config (Tailwind pipeline)
├── tsconfig.json                 # TypeScript config (if using TS)
└── README.md                     # Project documentation
```

## Directory Purposes

**src/components/ui/:**
- Purpose: Reusable base UI components following design system patterns
- Contains: button.jsx, card.jsx, input.jsx, dialog.jsx, tabs.jsx, sheet.jsx, badge.jsx, separator.jsx, loading.jsx, markdown.jsx, led.jsx, background.jsx, live-signals.jsx
- Key files: `src/components/ui/button.jsx` (primary interaction element), `src/components/ui/card.jsx` (container primitive)

**src/components/admin/:**
- Purpose: Complex form editors for admin panel functionality
- Contains: StringListEditor.jsx (edit string arrays), DetailSectionsEditor.jsx (edit rich content sections), StructuredArrays.jsx (edit links, metrics, gallery)
- Key files: `src/components/admin/JsonPreview.jsx` (preview raw JSON structure)

**src/data/:**
- Purpose: Centralized data management - static content and dynamic storage
- Contains: Static exports (profile, projects, skills, experience) and runtime data functions
- Key files: `src/data/projects-store.js` (critical - merges all project sources), `src/data/profile.js` (portfolio owner info)

**src/utils/:**
- Purpose: Functional utilities consumed by multiple components
- Contains: Routing logic, API client, styling utilities
- Key files: `src/utils/router.js` (defines all route types), `src/utils/api.js` (all backend communication)

**src/styles/:**
- Purpose: Global CSS and component-level overrides
- Contains: Tailwind imports, custom animations, theme variables
- Key files: `src/styles/index.css` (base), `src/styles/App.css` (app-specific animations)

**server/src/:**
- Purpose: Backend REST API logic
- Contains: Route handlers, authentication, database models
- Key files: `server/src/projects.ts` (main CRUD routes), `server/src/auth.ts` (JWT middleware)

**server/prisma/:**
- Purpose: Database schema and migrations
- Contains: Prisma schema.prisma (data model), migration files for schema evolution
- Key files: `server/prisma/schema.prisma` (defines Project, ProjectLink, ProjectMetric, etc. models)

## Key File Locations

**Entry Points:**
- `src/index.js`: React app bootstrap - imports App, renders to #root DOM element
- `src/App.jsx`: Root component - route resolution, theme toggle, header/main/footer layout
- `server/src/index.ts`: Express app - mounts routes, loads env, optionally serves frontend build

**Configuration:**
- `tailwind.config.js`: Tailwind theming (colors, fonts, dark mode settings)
- `postcss.config.js`: PostCSS pipeline (Tailwind, Autoprefixer)
- `.env`: Environment variables (REACT_APP_API_URL, REACT_APP_ADMIN_ID, DATABASE_URL, JWT_SECRET)

**Core Logic:**
- `src/data/projects-store.js`: Merges static + localStorage + API projects into single source
- `src/utils/api.js`: All backend communication (login, list, create, update, delete)
- `src/utils/router.js`: Hash route parsing and navigation helpers
- `server/src/projects.ts`: All CRUD endpoints for projects resource
- `server/src/authRoutes.ts`: Authentication endpoint (JWT token issuance)

**Testing:**
- No test files detected in current structure

## Naming Conventions

**Files:**
- Components: PascalCase with .jsx extension (e.g., `ProjectCard.jsx`, `Admin.jsx`)
- Utilities: camelCase with .js extension (e.g., `router.js`, `api.js`)
- Data files: camelCase with .js extension (e.g., `profile.js`, `projects-store.js`)
- Styles: kebab-case or descriptive names (e.g., `index.css`, `App.css`)
- Server routes: camelCase with .ts extension (e.g., `authRoutes.ts`, `projects.ts`)

**Directories:**
- Feature directories: lowercase plural (e.g., `components`, `pages`, `utils`, `styles`)
- Sub-domains: lowercase (e.g., `src/components/ui`, `src/components/admin`)
- No suffix patterns (e.g., not `components.ts`, `utils/`)

**Variables & Functions:**
- Functions: camelCase (e.g., `getAllProjects()`, `useHashRoute()`, `useInView()`)
- Constants: UPPER_SNAKE_CASE in data files (e.g., `PROFILE`, `SKILLS`, `PROJECTS`)
- React hooks: camelCase with 'use' prefix (e.g., `useDarkMode()`, `useHashRoute()`)
- Component props: camelCase (e.g., `className`, `onClick`, `isLoading`)

## Where to Add New Code

**New Feature:**
- Primary code: `src/components/{FeatureName}.jsx` (create new component file)
- Data: `src/data/{feature}.js` (if static data needed)
- Utilities: `src/utils/{utility}.js` (if helper functions needed)
- Tests: Co-located test file `src/components/{FeatureName}.test.jsx` (if test framework added)

**New Component/Module:**
- UI primitive: `src/components/ui/{ComponentName}.jsx` (reusable across features)
- Feature-specific: `src/components/{FeatureName}.jsx` (single feature)
- Admin editor: `src/components/admin/{EditorName}.jsx` (admin-specific)
- Full page: `src/pages/{PageName}.jsx` (route-level page)

**Utilities:**
- Shared helpers: `src/utils/{utility}.js` (imported by multiple components)
- API calls: Use existing `src/utils/api.js` object (add method to api object)
- Styling: Add class to `src/styles/App.css` (component-specific) or `index.css` (global)

**Backend Features:**
- New route/resource: Add to `server/src/{resource}.ts` (create new file)
- New validation schema: Add to `server/src/{resource}.zod.ts` (co-located with routes)
- Database model: Update `server/prisma/schema.prisma`, run `npm run migrate:dev`
- Authentication: Use existing `src/server/auth.ts` middleware (requireAuth function)

## Special Directories

**node_modules/:**
- Purpose: Frontend dependencies
- Generated: Yes (by `npm install`)
- Committed: No (gitignored)

**server/node_modules/:**
- Purpose: Backend dependencies
- Generated: Yes (by `npm install` in server/)
- Committed: No (gitignored)

**build/:**
- Purpose: Production-ready frontend bundle
- Generated: Yes (by `npm run build`)
- Committed: No (gitignored)

**server/dist/:**
- Purpose: Compiled backend JavaScript
- Generated: Yes (by `npm run build` in server/)
- Committed: No (gitignored)

**server/prisma/migrations/:**
- Purpose: Track database schema changes
- Generated: Yes (by `prisma migrate dev`)
- Committed: Yes (essential for database reproduction)

**.env:**
- Purpose: Runtime configuration (API URL, credentials, secrets)
- Generated: No (manual creation)
- Committed: No (gitignored for security)

---

*Structure analysis: 2026-01-24*

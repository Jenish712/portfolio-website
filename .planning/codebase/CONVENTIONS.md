# Coding Conventions

**Analysis Date:** 2026-01-24

## Naming Patterns

**Files:**
- React components: PascalCase with `.jsx` extension (e.g., `ProjectCard.jsx`, `ArrayDndList.jsx`)
- Utility files: camelCase with `.js` extension (e.g., `router.js`, `cn.js`, `api.js`)
- UI component library: lowercase with `.jsx` extension (e.g., `button.jsx`, `card.jsx`)
- CSS: lowercase with `.css` extension (e.g., `App.css`, `index.css`)
- Data files: UPPERCASE with `.js` extension (e.g., `PROFILE.js`, `SKILLS.js`, `PROJECTS.js`)

**Functions:**
- Custom hooks: camelCase with `use` prefix (e.g., `useDarkMode()`, `useHashRoute()`)
- React components: PascalCase (e.g., `ProjectCard`, `MenuLinkCard`, `SocialTile`)
- Regular functions: camelCase (e.g., `parseRoute()`, `goProject()`, `reorder()`)
- Factory functions: camelCase with `make` prefix (e.g., `makeNew()`)
- Handler functions: camelCase with `on` prefix (e.g., `onDragStart()`, `onDrop()`)

**Variables:**
- State variables: camelCase (e.g., `dark`, `isHovered`, `activeTab`, `searchQuery`)
- Boolean variables: camelCase with `is`/`has` prefix (e.g., `isHovered`, `apiConfigured`, `assetsLoaded`)
- Array collections: camelCase, plural (e.g., `items`, `categories`, `filteredAndSortedProjects`)
- Constants: UPPERCASE_SNAKE_CASE for module-level constants (e.g., `MIN_BOOT_MS`, `API_URL`)
- Private/internal state: underscore prefix convention not consistently used (opportunity for improvement)

**Types:**
- No TypeScript in use; JSDoc comments sparse but present for component props
- Component prop objects destructured inline without formal type definitions
- Object property names: camelCase throughout (e.g., `projectsCount`, `menuLinks`, `filteredAndSortedProjects`)

## Code Style

**Formatting:**
- No `.eslintrc` or `.prettierrc` configuration files present
- No formal linting or auto-formatting setup detected
- Spacing: 2-space indentation observed consistently throughout codebase
- Line length: varies; no enforced limit detected
- Semicolons: used consistently at end of statements
- Quotes: double quotes for strings (e.g., `"react"`, `"../components/ui/button"`)

**Import Organization:**
- Imports grouped by category:
  1. React and core libraries (e.g., `import React, { useState } from "react"`)
  2. Third-party UI/animation libraries (e.g., `framer-motion`, `lucide-react`)
  3. Local component imports (e.g., `./components/ui/button`)
  4. Local utility imports (e.g., `./utils/router`)
  5. Data imports (e.g., `./data/profile`)
  6. Icon imports from lucide-react (grouped together)
- Path aliases: No aliases configured; uses relative paths throughout

**Example from `App.jsx` (lines 1-44):**
```jsx
import React, { useMemo, useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Button } from "./components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./components/ui/card";
// ... more UI imports
import { PROFILE } from "./data/profile";
import { SKILLS } from "./data/skills";
import './styles/App.css';
```

## Error Handling

**Patterns:**
- Silent catches with empty catch blocks: Used in localStorage access (e.g., `try { ... } catch {}`)
- Null coalescing: Uses optional chaining `?.` and nullish coalescing `??` for safe navigation
- API errors: Thrown as Error objects with message text
- Conditional loading states: Component-level state tracks `loading`, `booting`, `navLoading`, `loadingApi`
- Try-finally pattern: Used for cleanup in async effects

**Example from `App.jsx` (lines 47-76):**
```jsx
function useDarkMode() {
  const [dark, setDark] = useState(() => {
    try {
      const stored = localStorage.getItem("theme");
      if (stored === "dark" || stored === "light") return stored === "dark";
    } catch {}
    return true;
  });

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", dark);
    try {
      localStorage.setItem("theme", dark ? "dark" : "light");
    } catch {}
  }, [dark]);
}
```

**Example from `api.js` (lines 5-14):**
```jsx
async login(id, key) {
  if (!API_URL) throw new Error('API not configured');
  const res = await fetch(`${API_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id, key }),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}
```

## Logging

**Framework:** `console` (no logging framework)

**Patterns:**
- Grouped console logs by feature with bracket notation (e.g., `[Projects]`, `[Admin]`)
- Environment-aware logging: API calls logged with console.log
- Debug-friendly: Feature namespace prefix in all log messages
- Commented-out logs: Some disabled fetch logging in `Projects.jsx` line 49-50

**Example from `Projects.jsx` (lines 26-43):**
```jsx
console.log('[Projects] useEffect running');
console.log('[Projects] API configured:', apiConfigured);
console.log('[Projects] REACT_APP_API_URL:', process.env.REACT_APP_API_URL);

if (!apiConfigured) {
  console.log('[Projects] API not configured, skipping fetch');
  return;
}

setLoadingApi(true);
try {
  console.log('[Projects] Fetching published projects from API...');
  const response = await api.list({ status: 'published', pageSize: 50 });
  console.log('[Projects] API response:', response);
  setApiProjects(response.items || []);
} catch (error) {
  console.error('[Projects] Failed to fetch API projects:', error);
  setApiProjects([]);
}
```

## Comments

**When to Comment:**
- Inline comments used for non-obvious logic
- Block comments for major sections (e.g., `/* Logo/Brand Section */`, `/* Desktop social links */`)
- TODO/FIXME comments sparse; not systematically used
- Comments explain "why" for complex state flows (e.g., boot timing logic in App.jsx lines 86-116)

**Example from `App.jsx` (lines 90-116):**
```jsx
// Show loader for at least 5.2s (prevents flash on fast loads)
useEffect(() => {
  const MIN_BOOT_MS = 5200;
  const t = setTimeout(() => setMinBootElapsed(true), MIN_BOOT_MS);
  return () => clearTimeout(t);
}, []);

// Also wait until the page assets finish loading (or 8s safety cap)
useEffect(() => {
  if (document.readyState === "complete") {
    setAssetsLoaded(true);
    return;
  }
  // ... more code
});

// Booting ends only when both conditions are true
useEffect(() => {
  setBooting(!(minBootElapsed && assetsLoaded));
}, [minBootElapsed, assetsLoaded]);
```

## Function Design

**Size:** Functions generally keep to single responsibilities; component bodies can be large (700+ lines in App.jsx)

**Parameters:**
- Destructured props in component signatures (e.g., `({ project })` in ProjectCard)
- Named parameters in custom hooks
- Spread operator used for forwarding props in UI primitives

**Return Values:**
- Components return JSX (React elements)
- Utility functions return data (objects, arrays, strings, booleans)
- Async functions return Promises with JSON data or booleans
- Event handlers typically return void or undefined

**Example from `ProjectCard.jsx` (lines 22-145):**
```jsx
export function ProjectCard({ project }) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <motion.div
      whileHover={{ y: -5 }}
      transition={{ duration: 0.2 }}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
    >
      <Card
        className="group hover:shadow-[0_0_0_1px_rgba(16,185,129,.35)] ..."
        onClick={() => goProject(project.slug)}
      >
        {/* JSX content */}
      </Card>
    </motion.div>
  );
}
```

## Module Design

**Exports:**
- Named exports for utilities (e.g., `export function parseRoute()`, `export const api = {...}`)
- Default exports for React components (e.g., `export default App`)
- Barrel pattern not used; direct imports from specific files

**Module Structure:**
- UI primitives in `src/components/ui/` as independent, reusable components
- Admin-specific components in `src/components/admin/`
- Page components in `src/components/` at root level
- Utilities in `src/utils/` with focused responsibility (router, API, className utils)
- Data in `src/data/` with export constants
- Routes managed via hash navigation utility in `router.js`

**Example from `button.jsx`:**
```jsx
const Button = React.forwardRef(({ className, variant = "default", size = "default", asChild = false, ...props }, ref) => {
  const Comp = asChild ? "span" : "button";
  return (
    <Comp
      className={cn(
        "inline-flex items-center justify-center rounded-md text-sm font-medium ...",
        { /* variant styles */ },
        { /* size styles */ },
        className
      )}
      ref={ref}
      {...props}
    />
  );
});
Button.displayName = "Button";
export { Button };
```

## Styling

**CSS-in-JS:** No CSS-in-JS framework; uses Tailwind CSS exclusively
- Utility classes applied to JSX elements via `className` prop
- Class merging via custom `cn()` utility (clsx + tailwind-merge)
- Dark mode via `class` strategy in tailwind.config.js
- Inline conditional classes using template literals and ternaries

**Example from `ProjectCard.jsx` (line 33):**
```jsx
<Card
  className="group hover:shadow-[0_0_0_1px_rgba(16,185,129,.35),0_10px_30px_rgba(16,185,129,.08)] transition-all duration-300 bg-card dark:bg-neutral-900/40 border dark:border-emerald-800/40 cursor-pointer h-full flex flex-col relative overflow-hidden"
  onClick={() => goProject(project.slug)}
>
```

**Theme System:**
- CSS variables defined in `src/styles/App.css` using HSL format
- Light theme (default): Green palette (#047857 primary, high contrast)
- Dark theme: Neutral dark background with emerald accents
- Theme toggle stored in localStorage as "theme" key
- System preference detected via `window.matchMedia('(prefers-color-scheme: dark)')`

---

*Convention analysis: 2026-01-24*

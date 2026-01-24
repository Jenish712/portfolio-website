# Testing Patterns

**Analysis Date:** 2026-01-24

## Test Framework

**Runner:**
- Jest (included via Create React App's react-scripts v5.0.1)
- Config: Implicit via react-scripts; no custom jest.config.js file

**Assertion Library:**
- Not detected; no test files present in codebase
- Create React App includes testing library by default

**Run Commands:**
```bash
npm test                    # Run tests in watch mode (react-scripts)
npm run build               # Production build (also runs tests if configured)
npm start                   # Development server
```

## Test File Organization

**Current State:**
- No test files detected in `src/` directory
- No `.test.js`, `.test.jsx`, `.spec.js`, or `.spec.jsx` files found
- Testing infrastructure available but not implemented

**Recommended Patterns:**
- Location: Co-located with source files or in parallel `__tests__/` directory
- Naming: `[ComponentName].test.jsx` for component tests, `[utility].test.js` for utility tests
- Structure: One test file per component or utility module

## Test Structure

**Recommended Approach (not currently implemented):**
- Component tests should follow React Testing Library best practices
- Focus on user behavior rather than implementation details
- Use meaningful test descriptions

**Suggested Pattern:**
```javascript
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ProjectCard } from './ProjectCard';

describe('ProjectCard', () => {
  it('renders project title', () => {
    const project = { /* mock data */ };
    render(<ProjectCard project={project} />);
    expect(screen.getByText(project.title)).toBeInTheDocument();
  });

  it('navigates to project detail on click', async () => {
    const project = { slug: 'test-project' };
    render(<ProjectCard project={project} />);

    const card = screen.getByRole('button');
    await userEvent.click(card);

    expect(window.location.hash).toContain('/project/test-project');
  });
});
```

## Mocking

**Framework:** Jest built-in mocking capabilities (via react-scripts)

**Patterns to Implement:**

Module mocking for utilities:
```javascript
jest.mock('../utils/router', () => ({
  goProject: jest.fn(),
  useHashRoute: jest.fn(() => ({ name: 'home' })),
  parseRoute: jest.fn(),
}));
```

localStorage mocking:
```javascript
const localStorageMock = {
  getItem: jest.fn((key) => {
    if (key === 'theme') return 'dark';
    return null;
  }),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn(),
};

Object.defineProperty(window, 'localStorage', {
  value: localStorageMock,
});
```

API mocking with jest.mock():
```javascript
jest.mock('../utils/api', () => ({
  api: {
    list: jest.fn(() => Promise.resolve({ items: [] })),
    get: jest.fn(() => Promise.resolve({})),
    create: jest.fn(() => Promise.resolve({})),
  },
}));
```

**What to Mock:**
- External API calls (via `api.js` utilities)
- localStorage access (not available in test environment)
- window.matchMedia for theme preference detection
- Route navigation (useHashRoute hook)
- Framer Motion animations (optional, can disable via mock)
- Child components in isolated component tests

**What NOT to Mock:**
- React hooks (useState, useEffect, useMemo) - test actual behavior
- DOM operations (render, click, etc.) - test through user interactions
- Tailwind CSS classes - test layout/styling indirectly through computed styles if needed
- Custom utility functions like cn() - test the actual implementation

## Fixtures and Factories

**Test Data Patterns (to implement):**

Create factory files for consistent mock data:
```javascript
// __fixtures__/projectFactory.js
export function createProject(overrides = {}) {
  return {
    slug: 'test-project',
    title: 'Test Project',
    summary: 'A test project',
    description: 'Detailed description',
    category: 'Web Development',
    tags: ['React', 'JavaScript'],
    tech: ['React', 'Tailwind CSS'],
    links: [{ label: 'GitHub', url: 'https://github.com' }],
    metrics: [{ label: 'Performance', value: '95%' }],
    ...overrides,
  };
}

export function createProfile(overrides = {}) {
  return {
    name: 'Test User',
    title: 'Test Engineer',
    email: 'test@example.com',
    location: 'Test City',
    socials: [],
    ...overrides,
  };
}
```

**Location:**
- Recommended: `src/__fixtures__/` or `src/__mocks__/` directories
- Alternatively: `src/utils/test-utils.js` for testing utilities

## Coverage

**Requirements:** Not enforced (no coverage configuration detected)

**View Coverage (when tests are added):**
```bash
npm test -- --coverage
```

**Recommended Targets:**
- Components: 80%+ coverage for UI components
- Utils: 90%+ coverage for utility functions
- Pages: 60%+ for full-page integration scenarios
- Overall: 75% minimum

## Test Types

**Unit Tests (to implement):**
- Scope: Individual utility functions and components in isolation
- Approach: Test single responsibility; mock dependencies
- Target: `src/utils/`, `src/data/`, simple UI primitives

**Example - Router utility:**
```javascript
describe('parseRoute', () => {
  it('returns home route for empty hash', () => {
    expect(parseRoute('')).toEqual({ name: 'home' });
  });

  it('returns admin route for #/admin', () => {
    expect(parseRoute('#/admin')).toEqual({ name: 'admin' });
  });

  it('returns project route with slug', () => {
    expect(parseRoute('#/project/test-slug')).toEqual({
      name: 'project',
      slug: 'test-slug',
    });
  });
});
```

**Integration Tests (to implement):**
- Scope: Feature workflows combining multiple components/utilities
- Approach: Test through user interactions; use mocked API
- Target: `Projects.jsx`, `App.jsx` routing, form submissions

**Example - Project filtering:**
```javascript
describe('Projects filtering', () => {
  it('filters projects by search query', async () => {
    render(<Projects />);

    const searchInput = screen.getByPlaceholderText(/search projects/i);
    await userEvent.type(searchInput, 'React');

    const cards = screen.getAllByRole('article');
    expect(cards).toHaveLength(2); // Only React projects
  });

  it('sorts projects by title', async () => {
    render(<Projects />);

    const sortSelect = screen.getByDisplayValue('Most Recent');
    await userEvent.selectOptions(sortSelect, 'title');

    const titles = screen.getAllByRole('heading', { level: 3 });
    expect(titles[0]).toHaveTextContent('Project A');
    expect(titles[1]).toHaveTextContent('Project B');
  });
});
```

**E2E Tests:**
- Not currently set up
- Recommended tool: Cypress or Playwright for full app workflows
- Example scenarios: Complete portfolio navigation, form submission, theme toggle

## Async Testing

**Pattern (to implement):**
```javascript
it('fetches and displays projects', async () => {
  const { unmount } = render(<Projects />);

  // Wait for async API call to complete
  await waitFor(() => {
    expect(screen.queryByText(/no projects/i)).not.toBeInTheDocument();
  });

  // Assert results
  expect(screen.getByText('Featured Projects')).toBeInTheDocument();

  unmount();
});
```

Using `waitFor()` for async operations:
```javascript
import { render, screen, waitFor } from '@testing-library/react';

await waitFor(() => {
  expect(screen.getByText('Loaded')).toBeInTheDocument();
}, { timeout: 3000 });
```

## Error Testing

**Pattern (to implement):**

Test error states and boundaries:
```javascript
describe('error handling', () => {
  it('displays error message on API failure', async () => {
    jest.spyOn(api, 'list').mockRejectedValueOnce(new Error('API Error'));

    render(<Projects />);

    await waitFor(() => {
      expect(screen.getByText(/failed to fetch/i)).toBeInTheDocument();
    });
  });

  it('handles missing localStorage gracefully', () => {
    Storage.prototype.getItem = jest.fn(() => {
      throw new Error('localStorage not available');
    });

    expect(() => render(<App />)).not.toThrow();
  });

  it('handles theme toggle when localStorage is unavailable', () => {
    render(<App />);
    const themeButton = screen.getByLabelText(/toggle theme/i);

    expect(() => userEvent.click(themeButton)).not.toThrow();
  });
});
```

## Current Gaps

**Critical Testing Gaps:**
- No unit tests for utility functions (`cn.js`, `router.js`, `api.js`)
- No component tests for any React components
- No integration tests for user workflows
- No error boundary testing
- No accessibility testing
- No performance testing with React Profiler

**High Priority to Add:**
1. Router utility tests (simple, high value)
2. API utility tests (critical for integration)
3. Component snapshot tests for UI primitives
4. Form submission tests for Contact component
5. Dark mode toggle tests (state persistence)

**Setup Required Before Testing:**
1. Create `src/__mocks__/` and `src/__fixtures__/` directories
2. Create `src/utils/test-utils.js` with common test helpers
3. Add test dependencies if needed (currently available via react-scripts):
   - @testing-library/react
   - @testing-library/jest-dom
   - @testing-library/user-event
4. Create `.env.test` for test-specific environment variables
5. Add test scripts to package.json if not present

---

*Testing analysis: 2026-01-24*

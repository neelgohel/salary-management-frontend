# Salary Management Frontend

A React single-page application for employee and payroll administration. It is built with Vite and uses Fluent UI, React Router, Axios, and `@react-pdf/renderer`.

## Features

- Employee sign-in, sign-out, invitation acceptance, and password recovery/reset
- Employee creation and server-paginated employee lists
- Country, department, and designation management
- Employee designation history
- Employee pay details and payslip lists
- Payslip details and client-side PDF downloads
- Shared API error handling, loading states, pagination, and toast notifications

## Technology

- React 19
- Vite 8
- React Router
- Fluent UI React Components
- Axios
- `@react-pdf/renderer`
- ESLint

## Prerequisites

- Node.js
- npm
- A running Salary Management API

Use `package-lock.json` for reproducible dependency installation.

## Setup

1. Install dependencies:

   ```bash
   npm ci
   ```

2. Create a local environment file:

   ```bash
   cp .env.example .env
   ```

3. Set the public backend origin:

   ```dotenv
   API_BASE_URL=https://api.example.com
   ```

   `API_BASE_URL` is compiled into browser assets and must not contain credentials or secrets. The API client appends `/api/v1`.

4. Start the development server:

   ```bash
   npm run dev
   ```

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Create the production build in `dist/` |
| `npm run lint` | Run ESLint across the repository |
| `npm run preview` | Preview the production build locally |

There is currently no test script or test suite in the repository.

## API configuration

The shared Axios client is in [src/services/api.js](src/services/api.js). It:

- Sends requests to `${API_BASE_URL}/api/v1`
- Adds a bearer token from browser cookie storage
- Treats `401` responses as expired authentication
- Clears the local token and redirects protected users to `/login`
- Returns response data directly unless headers are explicitly requested

Endpoint paths are centralized in [src/services/routes.js](src/services/routes.js).

The frontend route guard improves navigation and UX; backend endpoints must enforce authentication and role or record-level authorization independently.

## Authentication state

Redux Toolkit manages client-side authentication state. After a successful sign-in, the response body is stored in `state.auth.currentEmployee`; the access token continues to be stored in the existing cookie. On page load, if the cookie exists, the app requests `GET /employees/current` and stores that response in Redux again. Employee data is not persisted in browser storage.

Components can access the employee and auth actions through `useAuth`:

```jsx
const {
  currentEmployee,
  isAuthenticated,
  login,
  logout,
  setCurrentEmployee,
} = useAuth()

setCurrentEmployee(updatedEmployee)
```

The hook is in `src/context/useAuth.js`. The Redux store and auth slice are in `src/store/`. Successful sign-in sets `currentEmployee` automatically; use `setCurrentEmployee` to update it elsewhere. This updates in-memory Redux state only. The employee is reloaded from the backend after refresh and cleared on sign-out.

## Project structure

```text
src/
  context/       Authentication hook
  hooks/         Shared pagination and server-list behavior
  layouts/       Authentication, admin, and employee layouts
  pages/         Route-level employee, payroll, and reference-data features
  services/      Axios, route, authentication, toast, and formatting helpers
  store/         Redux store and authentication slice
docs/
  dev-prompts/   Development implementation prompts
  plans/         Feature implementation plans
```

## Production deployment

Build the application with:

```bash
npm run build
```

Deploy the contents of `dist/` to a static host. The host must:

- Serve `index.html` for React Router paths
- Preserve real 404 responses for missing static assets
- Use HTTPS
- Configure the approved API origin
- Configure compression, caching, security headers, and rollback

Before release, review [Production Readiness](docs/production-readiness.md) and complete the remaining quality, security, operations, privacy, and configuration checks.

## Documentation

- [Requirements](docs/requirements.md)
- [Planning and Design Notes](docs/planning-design.md)
- [Architecture](docs/architecture.md)
- [Performance Considerations](docs/performance-considerations.md)
- [Production Readiness](docs/production-readiness.md)

## Development status

The project builds, but the current repository is not yet production-ready:

- `npm run lint` has existing errors and warnings
- No automated test runner or test files are configured
- The API base URL must be configured explicitly
- The access-token storage strategy requires security review
- Bundle size should be measured and optimized

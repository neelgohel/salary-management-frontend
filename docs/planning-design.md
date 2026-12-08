# Planning and Design Notes

## 1. Objective

The frontend should remain a focused employee and payroll administration SPA, with predictable API access, reusable list behavior, and explicit separation between UI state and backend authorization.

## 2. Current design

### 2.1 Application shell

`App.jsx` composes the Fluent UI provider, Redux provider, toaster, and browser router. Redux Toolkit manages `isAuthenticated` and `currentEmployee`; the existing access-token cookie initializes the authenticated state on page load. A bootstrap request to `GET /employees/current` repopulates `currentEmployee` after refresh, so employee data remains in memory rather than browser storage.

The `useAuth` hook exposes `currentEmployee`, `setCurrentEmployee`, `isAuthenticated`, `login`, and `logout` to components. Async Redux thunks perform sign-in, current-employee loading, and sign-out, preserving the existing API and token-cookie behavior.

### 2.2 Routing

The router has two layout branches:

- Authentication layout: login, forgot-password, reset-password, and invitation acceptance
- Application layout: employees, countries, departments, designations, pay details, and designation history

`AdminLayout` protects administrator routes, redirects unauthenticated users to `/login`, and sends employees without full-admin access to `/me`. `EmployeeLayout` provides the employee area with `/me`, where `PayDetails` loads the signed-in employee's own record.

After sign-in, `is_full_admin === true` navigates to `/employees` under `AdminLayout`; all other users navigate to `/me` under `EmployeeLayout`.

### 2.3 API layer

`api.js` creates one Axios client with `API_BASE_URL + '/api/v1'`. Request and response interceptors attach the bearer token, normalize successful response data, clear authentication on `401`, and redirect to login.

`routes.js` centralizes endpoint paths and parameterized route builders.

### 2.4 Shared list behavior

`useServerPaginatedList.js` owns:

- Page and page-size state
- Filter and search state supplied by the caller
- Debounced requests
- AbortController cancellation
- Stale-request protection
- Metadata parsing
- Loading, error, retry, and next-page state

## 3. Implementation plan

### Phase 1: Release-quality baseline

1. Resolve lint errors and hook warnings.
2. Add Vitest and React Testing Library or an equivalent maintained stack.
3. Define CI checks for install, lint, test, build, and dependency audit.
4. Add build-time API configuration validation.
5. Replace or document the current authentication-token browser storage design.

### Phase 2: Test critical flows

1. Unit-test API error normalization and pagination metadata behavior.
2. Component-test authentication, protected-route redirects, employee forms, and modals.
3. Integration-test CRUD success, validation, cancellation, retry, and empty states.
4. Add browser smoke tests for staging authentication and representative workflows.
5. Test PDF download and route behavior on supported browsers.

### Phase 3: Performance and security hardening

1. Generate a bundle report and establish route-level budgets.
2. Apply route and PDF library splitting if the baseline warrants it.
3. Configure security headers, CSP, CORS, caching, compression, and SPA fallback.
4. Configure error/performance monitoring with privacy-safe filtering.
5. Complete accessibility and supported-browser testing.

### Phase 4: Production operations

1. Configure separate development, staging, and production environments.
2. Add deployment approval, promotion, source-map, and rollback steps.
3. Verify backend health, authorization, CORS, session behavior, and rate limits.
4. Record owners and run the documented incident/rollback exercise.

## 4. Design decisions

### DD-1 Use one Axios client

Use `src/services/api.js` as the common transport boundary. Keep endpoint strings in `src/services/routes.js` and domain-specific payload conversion in the relevant page or service.

### DD-2 Use server pagination

Use `useServerPaginatedList` for list screens. Pass filters to the hook, let it debounce and cancel requests, and keep rendering logic in the page.

### DD-3 Keep PDF generation client-side

`@react-pdf/renderer` is imported by the payslip PDF feature and generates a Blob in the browser. Keep that dependency loaded lazily or behind an explicit route/action unless bundle analysis proves the cost acceptable.

### DD-4 UI route guards are not authorization

Protected React routes improve navigation behavior but do not grant access. Every backend endpoint remains responsible for authentication and record-level authorization.

### DD-5 Keep the signed-in employee in Redux

Store the sign-in response body in `state.auth.currentEmployee` so application components can access the signed-in employee without duplicating request state. Do not persist this potentially sensitive employee data in local storage.

### DD-6 Backend remains the source of truth

The frontend validates for usability, but the backend validates payroll and employee domain rules, authorization, record existence, and unique constraints.

## 5. Proposed repository structure

```text
src/
  context/       Authentication state
  hooks/         Reusable stateful behavior
  layouts/       Authentication and application shells
  pages/         Route-level features and dialogs/modals
  services/      API, routes, auth storage, and cross-feature helpers
```

When adding features, keep route-level orchestration in `pages`, reusable HTTP behavior in `services`, and reusable state behavior in `hooks`.

## 6. Risk register

| Risk | Impact | Mitigation |
| --- | --- | --- |
| JavaScript-readable bearer token | Account/session compromise through XSS | Prefer approved HttpOnly backend-managed session; otherwise document residual risk and tighten CSP |
| Large initial bundle | Slow startup and poor mobile performance | Route splitting, PDF splitting, dependency analysis, and budgets |
| Missing automated tests | Regressions in critical payroll workflows | Add unit, integration, and browser smoke coverage |
| Incomplete API contract validation | Runtime failures and inconsistent data shapes | Contract tests and build/staging integration checks |
| Client-only authorization assumptions | Unauthorized data access | Backend endpoint authorization and release verification |
| Static host SPA fallback misconfiguration | Direct route navigation fails | Configure hosting fallback with asset 404 handling |

## 7. Release plan

1. Engineering completes baseline, tests, and performance investigations.
2. Backend owner verifies contracts, authorization, CORS, and session behavior.
3. Operations configures environments, monitoring, headers, and rollback.
4. Product/security/privacy/accessibility owners review evidence.
5. Approved build is promoted to staging and receives smoke testing.
6. Deployment approver promotes the build and monitors the release window.
7. Rollback is available without requiring source rebuild.

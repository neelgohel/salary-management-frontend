# Architecture

## 1. System context

```mermaid
C4Context
  title Salary Management - System Context

  Person(user, "Authorized Employee/User", "Manages employees and payroll records")
  System(frontend, "Salary Management Frontend", "React SPA served as static assets")
  System(api, "Salary Management API", "REST API for authentication and salary management")
  SystemDb(database, "Backend Database", "Employee, compensation, and payroll data")

  Rel(user, frontend, "Uses")
  Rel(frontend, api, "HTTPS REST/JSON")
  Rel(api, database, "Reads/writes")
```

The frontend has no direct database access. It depends on backend authentication, authorization, data validation, and payroll calculations.

## 2. Runtime architecture

```mermaid
flowchart LR
  Browser["Browser"]
  CDN["Static Host / CDN"]
  SPA["React SPA"]
  Redux["Redux Store"]
  Router["Browser Router"]
  Pages["Feature Pages"]
  Shared["Shared Hooks and Services"]
  Api["Axios API Client"]
  Backend["REST API /api/v1"]

  Browser --> CDN
  CDN --> SPA
  SPA --> Redux
  SPA --> Router
  Router --> Pages
  Pages --> Shared
  Shared --> Api
  Api -->|"HTTPS + bearer/session"| Backend
```

## 3. Component structure

```mermaid
flowchart TD
  App["App"]
  Provider["FluentProvider"]
  ReduxProvider["Redux Provider"]
  Store["Redux Store"]
  Auth["Auth Slice / Thunks"]
  Toaster["Shared Toaster"]
  Router["RouterProvider"]

  AuthLayout["AuthenticationLayout"]
  AdminLayout["AdminLayout"]
  EmployeeLayout["EmployeeLayout"]
  AuthPages["Login / Password / Invitation"]
  AdminPages["Administrator Pages"]
  MePage["/me: PayDetails"]
  Hooks["useServerPaginatedList"]
  Api["API client"]
  Token["authToken"]

  App --> Provider
  Provider --> ReduxProvider
  ReduxProvider --> Store
  Store --> Auth
  ReduxProvider --> Toaster
  ReduxProvider --> Router
  Router --> AuthLayout
  Router --> AdminLayout
  Router --> EmployeeLayout
  AuthLayout --> AuthPages
  AdminLayout --> AdminPages
  EmployeeLayout --> MePage
  AdminPages --> Hooks
  MePage --> Hooks
  Hooks --> Api
  Auth --> Token
  Api --> Token
```

## 4. Request sequence

```mermaid
sequenceDiagram
  actor User
  participant Page as React Page
  participant Hook as Pagination Hook
  participant API as Axios Client
  participant Backend as REST API

  User->>Page: Enter filter or change page
  Page->>Hook: Update filter/page state
  Hook->>Hook: Debounce and create AbortController
  Hook->>API: GET /api/v1/resource
  API->>API: Attach Authorization
  API->>Backend: HTTPS request
  alt Success
    Backend-->>API: JSON + metadata
    API-->>Hook: Response data
    Hook-->>Page: Records, counts, loading state
  else Unauthorized
    Backend-->>API: 401
    API->>API: Clear token
    API-->>Page: Redirect to /login
  else Error
    Backend-->>API: Error response
    API-->>Hook: Rejected promise
    Hook-->>Page: Error message and retry state
  end
```

## 5. Authentication sequence

```mermaid
sequenceDiagram
  actor User
  participant Login as Login Page
  participant Hook as useAuth / Redux thunk
  participant Store as Redux Store
  participant API as Axios Client
  participant Backend as REST API

  User->>Login: Submit credentials
  Login->>Hook: login(credentials)
  Hook->>API: POST employees/sign_in
  API->>Backend: Credentials
  Backend-->>API: Authorization header + response body
  API-->>Hook: Axios response
  Hook->>Hook: Save access token
  Hook->>Store: Fulfill signIn with response body
  Store->>Store: Set currentEmployee and isAuthenticated
  Hook-->>Login: Authenticated
```

The current implementation stores the access token in a JavaScript-readable cookie. This design is not approved for production until it is reviewed and either hardened or replaced with a secure server-managed session strategy.

On page load, when an access-token cookie is present, `AuthBootstrap` requests `GET /employees/current` and stores the returned employee in Redux memory. Employee data is not persisted in browser storage; sign-out clears the Redux employee state.

## 6. Major modules

| Module | Responsibility | Main files |
| --- | --- | --- |
| Shell | Providers, router, layout | `src/App.jsx`, `src/routes.jsx` |
| Authentication | Redux session state and account operations | `src/store/authSlice.js`, `src/store/store.js`, `src/context/useAuth.js`, `src/services/authToken.js` |
| Authorization layouts | Administrator and employee route branches | `src/layouts/AdminLayout.jsx`, `src/layouts/EmployeeLayout.jsx` |
| API | Axios configuration, headers, errors | `src/services/api.js`, `src/services/routes.js` |
| Lists | Pagination, filtering, retries | `src/hooks/useServerPaginatedList.js` |
| Employees | Employee CRUD and pay-details navigation | `src/pages/employees/` |
| Reference data | Countries, departments, designations | `src/pages/countries/`, `src/pages/departments/`, `src/pages/designations/` |
| Payslips | Payslip details and PDF generation | `src/pages/employees/pay_details/` |
| Feedback | Global toast UI | `src/services/ToastService.jsx` |

## 7. Deployment architecture

```mermaid
flowchart LR
  Developer["Developer"]
  CI["CI Pipeline"]
  Artifact["Versioned dist Artifact"]
  Staging["Staging Static Host"]
  Prod["Production Static Host"]
  API["Production API"]

  Developer --> CI
  CI -->|"lint, tests, build"| Artifact
  Artifact -->|"approved promotion"| Staging
  Staging -->|"smoke tests"| Artifact
  Artifact -->|"approved deploy"| Prod
  Prod -->|"HTTPS"| API
```

The static host must support:

- Browser-router SPA fallback to `index.html`
- Real 404 responses for missing assets
- Immutable caching for fingerprinted assets
- Short caching or revalidation for `index.html`
- HTTPS and approved security headers
- Compression and environment-specific API configuration

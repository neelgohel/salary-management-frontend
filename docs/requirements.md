# Requirements

## 1. Purpose

This document defines the product and technical requirements for the Salary Management frontend. It describes the implemented application scope and the requirements needed for a safe, maintainable release.

The application is a React single-page application for managing employee records and payroll reference data. It uses Vite, Fluent UI, Axios, React Router, and a versioned REST API.

## 2. Scope

### 2.1 Implemented modules

- Employee sign-in, sign-out, invitation acceptance, and password recovery/reset
- Employee list, employee creation, employee details, and employee navigation
- Country, department, and designation management
- Employee designation history
- Payslip list and payslip details
- Payslip line items and client-side PDF download
- Server-paginated list data, search, filtering, loading, retry, and API error handling

### 2.2 Out of scope

- Backend implementation and database administration
- Payroll calculation rules owned by the backend
- Hosting and infrastructure provisioning
- Legal, payroll-compliance, and privacy policy approval
- Penetration testing and formal security certification

## 3. Functional requirements

### FR-1 Authentication

- The app shall allow an employee to sign in with the configured credentials.
- The app shall store and attach the returned authentication token to protected API requests.
- The app shall store the sign-in response body as `currentEmployee` in the Redux auth state for access throughout the application.
- When a valid access-token cookie exists on page load, the app shall load the current employee from the authenticated `GET /employees/current` endpoint and populate Redux without persisting employee data in browser storage.
- The app shall render administrator routes through `AdminLayout`, redirect unauthenticated users to `/login`, and redirect employees with `is_full_admin === false` to `/me`.
- The app shall render `/me` through `EmployeeLayout` and display the signed-in employee's pay details.
- After sign-in, the app shall route full administrators to the admin area and other authenticated users to `/me`.
- The app shall clear local authentication state after logout or a `401` response.
- The app shall support invitation acceptance and password recovery/reset flows.
- Sensitive reset and invitation operations shall use backend-issued, expiring, single-use tokens.

### FR-2 Employee management

- Authorized users shall be able to list employees with server-side pagination.
- Search and filtering shall be debounced and shall reset or preserve pagination consistently.
- Authorized users shall be able to create employees and view employee records.
- The app shall display validation and API errors and preserve entered data after recoverable submission failures.
- Employee navigation shall provide access to pay details and designation history.

### FR-3 Reference data management

- Authorized users shall be able to list, create, edit, and delete countries, departments, and designations.
- The app shall confirm or prevent destructive actions when required by product policy.
- Record changes shall refresh the relevant list and display success or failure feedback.

### FR-4 Designation history

- Authorized users shall be able to view an employee's designation history.
- The app shall support creating and updating designation-history records.
- Invalid employee, designation, or effective-date combinations shall be reported clearly.

### FR-5 Payslips

- Authorized users shall be able to list an employee's payslips with pagination.
- Authorized users shall be able to open payslip details and line items.
- The app shall calculate or display the net payable amount using backend-provided values.
- The app shall generate a downloadable A4 payslip PDF containing employee, period, line-item, and net-payable information.
- PDF generation failures shall be reported without leaving a stale loading state.

### FR-6 Feedback and navigation

- The app shall use a shared toast service for user feedback.
- API failures shall display a concise, actionable message.
- The app shall provide a not-found route and redirect `/` to `/countries`.
- Protected routes shall redirect unauthenticated users to sign-in.
- Direct browser navigation to client-side routes shall work in deployed environments.

## 4. Non-functional requirements

### NFR-1 Security

- Protected API operations shall remain protected by backend authorization; frontend route guards are not authorization controls.
- Authentication state shall follow an explicitly approved browser/session design.
- The frontend shall not contain API secrets or private keys.
- All production communication shall use HTTPS.
- Telemetry and logs shall exclude passwords and authentication, invitation, or reset tokens.
- Security headers and production CSP requirements shall be configured at the hosting layer.

### NFR-2 Reliability

- Recoverable API failures shall use visible error states and retry behavior where applicable.
- Requests shall be aborted or guarded against stale responses when filters, pages, or routes change.
- A `401` response shall clear the local session and redirect to sign-in.
- Loading and error states shall remain usable and must not block the rest of the application.

### NFR-3 Performance

- Initial and route navigation loads shall meet agreed performance budgets.
- List endpoints shall be paginated; the UI shall request only the required page size.
- Search input shall be debounced and canceled when superseded.
- PDF rendering shall occur only on explicit download actions.
- Third-party dependencies, notably PDF and Fluent UI packages, shall be measured and split when justified.

### NFR-4 Accessibility

- Forms, dialogs, tables, navigation, and controls shall support keyboard use.
- Inputs shall have accessible labels and validation feedback.
- Status, toast, loading, and error messages shall be exposed to assistive technology.
- Dialog focus and return behavior shall be defined and tested.
- The app shall support approved browser zoom/reflow levels and contrast requirements.

### NFR-5 Compatibility

- The app shall run on the supported browser and device matrix approved before release.
- The layout shall adapt to phone, tablet, and desktop viewport sizes.
- Date, currency, and employee values shall be rendered consistently.

### NFR-6 Operability

- Release builds shall receive a version or commit identifier.
- Runtime errors and performance shall be observable in an approved monitoring service.
- Deployment shall support staging promotion and rollback.
- The static host shall serve `index.html` for browser-router paths while preserving real asset 404 behavior.

## 5. Configuration requirements

| Variable | Purpose | Requirement |
| --- | --- | --- |
| `API_BASE_URL` | Public backend origin | Required for production; must be HTTPS and must not end ambiguously relative to `/api/v1` |

The build/deployment process shall validate the value and fail with a clear configuration error if it is missing or malformed.

## 6. Acceptance criteria

Release acceptance requires:

- Authentication, employee CRUD, reference-data CRUD, designation history, payslip, and PDF flows pass automated and staging smoke tests.
- Protected routes and backend endpoints enforce access as intended.
- No production build secrets or development API endpoints are shipped.
- The production API origin is verified against the backend contract.
- Lint and tests are green in CI.
- The bundle size, loading behavior, accessibility, and supported-browser checks meet approved thresholds.
- Monitoring, alerts, support ownership, rollback, and privacy approvals are documented and tested.

## 7. Traceability

Primary implementation areas:

- Routing: `src/routes.jsx`
- Application composition: `src/App.jsx`
- Authentication: `src/store/authSlice.js`, `src/store/store.js`, `src/context/useAuth.js`, `src/services/authToken.js`
- API access: `src/services/api.js`, `src/services/routes.js`
- Shared pagination: `src/hooks/useServerPaginatedList.js`
- Application layouts: `src/layouts/AdminLayout.jsx`, `src/layouts/EmployeeLayout.jsx`
- Production assessment: `docs/production-readiness.md`

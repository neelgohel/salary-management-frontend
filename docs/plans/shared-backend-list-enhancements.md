# Shared Backend-Driven List Enhancements

## Problem and approach

The country, department, and designation lists previously loaded full collections without search or pagination. EmployeeList already implemented debounced backend search, cancellable requests, response parsing, and pagination. Extracted this shared data behavior into a reusable hook and migrated all four pages to use it, while keeping each page's Fluent UI table, filters, columns, and CRUD UI specific to its domain.

## Scope

- Add a shared hook under `src/hooks/` for backend list fetching, query params, debounced search, cancellation of stale requests, supported array/paginated response parsing, loading/error/retry state, pagination state, and refresh after mutations.
- Countries: search and backend pagination.
- Departments: search and backend pagination.
- Designations: search, department-id filter, and backend pagination. Load department options from the existing departments endpoint.
- Employees: migrate the existing list fetching and pagination behavior to the shared hook, preserving its department/designation/country filters and employee option loading.
- Send `search`, `page`, and `per_page` to list endpoints; additionally send `department_id` for designation filtering. Follow EmployeeList's supported array/paginated response conventions and metadata.
- Reset to page one when search or filters change. Preserve existing create/edit behavior and unrelated worktree changes.
- Keep table and pagination rendering page-specific; do not introduce a generic Fluent UI table abstraction.

## Files and deliverables

- Add `src/hooks/useServerPaginatedList.js`.
- Update `src/pages/countries/countryList.jsx`, `src/pages/departments/departmentList.jsx`, `src/pages/designations/designationList.jsx`, and `src/pages/employees/EmployeeList.jsx`.
- Save this plan as a new document under `docs/plans/` without overwriting existing plan documents.
- Save the original prompt, clarification exchanges (including the refactoring choice), and implementation/validation summary as a new document under `docs/dev-prompts/` without overwriting existing prompt records.

## Validation

- Targeted ESLint on all changed JavaScript files passed.
- `npm run build` passed. Vite emitted existing warnings about `__dirname` in the config and the large bundle chunk.
- `git diff --check` passed.

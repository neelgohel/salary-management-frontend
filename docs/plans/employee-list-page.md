# Employee List Page

## Scope

- Add an authenticated `/employees` page and a navigation link in the app sidebar.
- Fetch employee results from `GET /employees` using backend search and filter parameters; use the existing departments, designations, and countries resources to populate filter options.
- Display Name, Email, Department, Current Designation, and Country.
- Add employee search and separate Department, Current Designation, and Country selectors that request filtered results from the backend. Request each page from the backend.
- Debounce search requests and cancel obsolete in-flight requests.
- Use Fluent UI components and provide loading, empty, retry, and error states.

## Implementation

- Add `/employees` to the shared API route constants.
- Create the Fluent UI employee list and responsive styles under `src/pages/employees`.
- Add the employee page to the authenticated router and sidebar.
- Send `search`, `department_id`, `current_designation_id`, `country_id`, `page`, and `per_page` as query parameters, omitting unset filters.
- Request each page from the backend and support array responses or paginated `data`/`employees` payloads with `total_pages` or `total_count` metadata.
- Preserve existing employee invitation route changes and other unrelated worktree edits.

## Validation

- Targeted ESLint on the employee page and changed application files passed.
- `npm run build` passed; Vite reported its existing `__dirname` and large-chunk warnings.
- `npm run lint` still has known unrelated issues in invitation, password recovery, countries, designation, and Vite config files.

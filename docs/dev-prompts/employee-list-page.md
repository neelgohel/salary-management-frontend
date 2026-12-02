# Request

> Act as senior react engineer and add following changes:
>
> Add a page for list of employees with following changes:
> - The table with pagination
> - Search bar
> - 3 seperate Select dropdown for department, current_designation and country
>
> Use FluentUi for changes.
>
> Save the plane to `docs/plans` folder.
> Save the prompt and replies to `docs/dev-prompts` folder.

## Clarification

**Assistant:** I found no employee-list API contract in the frontend, so I need to settle these assumptions before saving the plan. My recommended default is GET `/employees`, load employees plus the existing `/departments`, `/designations`, and `/countries` resources, then apply search, the three filters, and pagination client-side. For visible employee columns, I recommend Name, Email, Department, Current Designation, and Country. Please confirm or specify alternatives.

**User:** `listBehavior=client_side`, `columns=Name, Email, Department, Current Designation, Country`, `dataContract=GET /employees returns response.data as an array`.

## Follow-up

**User:** The filters and search should fetch the data using backend api.

**Assistant:** Updated employee search and the Department, Current Designation, and Country filters to fetch results from `GET /employees`. The request sends `search`, `department_id`, `current_designation_id`, and `country_id` query parameters when set. Search is debounced, obsolete requests are cancelled, and pagination remains client-side over the returned employee array.

**User:** On pagination change the request should go to the backend.

**Assistant:** Updated pagination to fetch each page from `GET /employees`, sending `page` and `per_page` with the active filters. Pagination supports array responses or paginated `data`/`employees` payloads with `total_pages` or `total_count`.

## Implementation summary

Added an Employees page with a Fluent UI table, backend-driven search, separate department/designation/country filters, and backend pagination. The page loads filter values from the existing reference endpoints, displays request status/errors with retry actions, and is linked from the authenticated sidebar.

The implementation plan is saved in `docs/plans/employee-list-page.md`.

Validation:

- Targeted ESLint passed for the employee page and changed routing/layout files.
- `npm run build` passed.
- `npm run lint` reports existing errors in unrelated invitation, password recovery, country/designation pages, and `vite.config.js`.

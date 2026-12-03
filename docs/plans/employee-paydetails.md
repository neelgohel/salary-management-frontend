# Employee Paydetails

## Scope

- Add an Actions column to the employee list with a Fluent UI `ReceiptMoneyRegular` action that opens employee Paydetails.
- Add the UI route `/employees/:employeeId/pay_details`.
- Build the Paydetails page with collapsible Designation History and Payslips sections, using separate components in a new folder under `src/pages/employees`.
- Fetch designation history from `/api/v1/employees/:employee_id/employee_designations`; show Designation, From, and To, rendering `Current` in To when `is_current` is true.
- Leave Payslips empty for now.

## Implementation

- Add the relative designation-history API path to the existing route constants. The shared API client prefixes requests with `/api/v1`.
- Use Fluent UI Accordion components to render collapsible sections and Fluent UI Table for history.
- Support array responses and `{ data: [...] }` responses; provide loading, empty, retry, and error states.
- Preserve existing worktree changes in `EmployeeList.jsx` and `EmployeeList.css`.

## Validation

- `npm run build` passed; Vite reported its existing `__dirname` and large-chunk warnings.
- ESLint passed for the new Paydetails components, routing, and API route constants.
- ESLint passed for `EmployeeList.jsx` with `no-unused-vars` disabled. The normal targeted lint command still reports the pre-existing unused `setDepartmentFilter` setter because the Department filter UI is commented out in the existing worktree changes.
- `git diff --check` passed.

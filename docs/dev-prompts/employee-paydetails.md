# Request

> Act as senior react engineer and add following changes:
>
> `src/pages/employees/EmployeeList.jsx`
> 1) Add Actions column to the list and ReceiptMoneyRegular icon for Paydetails
> 2) Create a new page for Paydetails. With in this page make 2 collapsible sections for Designation History and Payslips. Create seperate component for both and add the component file with in a new folder under employees.
> 2.a) History Section should have a table with following columns: Designation, From, To. Sample record: `{ designation: {name : 'SSE'}, from: date, to: date, is_current: true }`. For is_current = true, set true value to Current
> 2.b) Keep payslips Empty for now.
>
> Use FluentUi for changes.
>
> Save the plane to `docs/plans` folder.
> Save the prompt and replies to `docs/dev-prompts` folder.

## Clarifications

**Assistant:** I found no employee-history API in the frontend. How should Designation History get its rows, and is `/employees/:employeeId/paydetails` an acceptable UI route?

**User:** `historyDataSource=embedded`, route field=`/api/v1/employees/:employee_id/employee_designations`.

**Assistant:** I received an embedded-source selection but an API endpoint in the route field. Should that value be the history API endpoint, while the UI page route stays `/employees/:employeeId/paydetails`?

**User:** Yes.

**Assistant:** The UI route will use the provided employee ID path, and the Designation History section will request the provided endpoint.

**User:** Change UI route to `/employees/:employeeId/pay_details`.

**Assistant:** Updated the plan to use `/employees/:employeeId/pay_details`; the history API endpoint remains unchanged.

## Implementation summary

Added an Actions column with a receipt icon button that opens the employee Paydetails route. The new page contains collapsible Designation History and Payslips sections. Designation history is loaded from the employee-designations API route and displayed in a table; current rows show `Current` in the To column. Payslips has an empty state.

Validation:

- `npm run build` passed; Vite reported its existing `__dirname` and large-chunk warnings.
- ESLint passed for the new Paydetails components, routing, and API route constants.
- ESLint passed for `EmployeeList.jsx` with `no-unused-vars` disabled. The normal targeted lint command still reports the pre-existing unused `setDepartmentFilter` setter because the Department filter UI is commented out in the existing worktree changes.
- `git diff --check` passed.

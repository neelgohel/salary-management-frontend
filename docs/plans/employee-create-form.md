# Employee Create Form

## Scope

- Add an authenticated `/employees/new` page with a Fluent UI form for employee identity, contact, country, dates, and status.
- Add designation rows with an Add button. Start with one row and make `to_date` and `is_current` mutually exclusive.
- Add a separate work email field alongside personal email, allow designation rows to be deleted, and require at least one complete designation.
- Keep designation controls responsive to avoid overlap, and constrain the exit date to be on or after the joining date.
- Extract the form into a reusable component that accepts initial values and a submit handler for future edit use.
- Load country and designation choices from the existing APIs. Submit to `POST /employees`, show success/error feedback, and return to the employee list after success.
- Add a create action to the employee list.

## Implementation

- Add `@fluentui/react-datepicker-compat` for Fluent UI date controls.
- Use Fluent UI inputs, comboboxes, radios, checkboxes, buttons, and datepickers; use `type="email"`, `type="tel"`, and `type="number"` for the corresponding native input behavior.
- Send designation rows under `employee_designations`, with numeric `designation_id` and `ctc`, ISO date strings, and `is_current`.
- Require all employee fields and each designation's designation, CTC, and start date. Because `to_date` and `is_current` disable one another, require one of those two values per row.
- If the joining date moves past the selected exit date, clear the exit date and require a new valid selection.
- Show retryable errors if country or designation choices cannot be loaded; use the existing API error helper and toast convention for submission feedback.

## Files

- `src/routes.jsx`
- `src/App.css`
- `src/pages/employees/EmployeeList.jsx`
- `src/pages/employees/NewEmployeePage.jsx`
- `src/pages/employees/EmployeeForm.jsx`
- `src/pages/employees/EmployeeForm.css`
- `package.json` and `package-lock.json`

## Validation

- `npx eslint src/pages/employees/EmployeeForm.jsx` passed.
- `npm run build` passed. Vite reported its existing large-chunk size warning.
- `git diff --check` passed.
- Browser checks at 320, 390, 1000, and 1280 px showed no horizontal overflow. Verified designation add/delete, exit-date minimum, and clearing an exit date that becomes earlier than a newly selected joining date.
- Linting `EmployeeList.jsx` also reports its pre-existing unused `setDepartmentFilter` setter; this unrelated code was left unchanged.

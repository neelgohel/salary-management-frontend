# Request

> Act as senior react engineer and add following changes:
>
> Create a new page with route `employees/new` with form to create employee:
> The form should have following fields:
> - employee_code:Textbox
> - first_name:Textbox
> - last_name:Textbox
> - personal_email:EmailField
> - country_id:Combobox
> - date_of_joining:Datepicker
> - date_of_exit:Datepicker
> - Status:Radiobutton(options: active, terminated)
> - mobile:MobileField
>
> It should also have fields for employee designations(with add button, add button adds new row, if to_date is filled, is_current gets disabled and vice versa)
> - designation_id:Combobox
> - ctc:Number
> - from_date:Datepicker
> - to_date:Datepicker
> - is_current:checkbox
>
> Create a seperate component for Form to be re-used for edit
>
> Use FluentUI for changes.
>
> Save the plane to `docs/plans` folder.
> Save the prompt and replies to `docs/dev-prompts` folder.

## Clarifications and replies

**Assistant:** Before I finalize the implementation plan, please confirm the create-form behavior. The frontend already exposes `/employees` and POST patterns for creating resources, so I propose submitting there, then showing success feedback and returning to the employee list. I also need to confirm the starting designation rows and required-field validation.

**User:** `save_behavior=POST /employees, toast, return to employee list`; `designation_rows=Start with one blank row`; `validation=Require all employee fields and designation fields`.

**Assistant:** One API/UI detail remains before I can write the plan: Fluent UI v9's core package here does not export a DatePicker, and the repository has no employee-create contract. Which approach should I plan for? I recommend the official Fluent UI datepicker-compat package and posting designation rows as Rails-style nested `employee_designations_attributes`; please confirm or provide your backend’s expected key.

**User:** `date_control=datepicker_package`; `designation_payload=employee_designations`.

**Assistant (implementation update):** The plan uses Fluent UI DatePicker compat and submits designation rows under `employee_designations`, as requested.

## Follow-up request

> Fix the UI overlapping issue, also add delete button for designations. Also set Date of exit minimum value as per date of joining. Add field for email too.

**Assistant (implementation update):** Fixed the mobile sidebar overflow and adjusted designation-row breakpoints, added a delete control and empty-state validation, constrained Date of exit to Date of joining, and added a separate required Email field while preserving Personal email.

## Implementation summary

Added the authenticated `employees/new` route and a reusable Fluent UI employee form. The form loads country/designation choices, validates employee details and designation rows, supports adding rows, and prevents `to_date` and `is_current` from being set together. Successful creation posts to `/employees`, displays a success toast, and returns to the employee list. The employee list now links to the create form.

## Validation

- Targeted ESLint passed for the route, create page, and reusable form.
- `npm run build` passed with the existing large-chunk warning.
- `git diff --check` passed.
- Browser checks at 320, 390, 1000, and 1280 px showed no horizontal overflow; add/delete and date-minimum behavior were verified interactively.

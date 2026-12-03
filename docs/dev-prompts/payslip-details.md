# Payslip List and Details Modal

## User prompt

> Act as senior react engineer and add following changes:
>
> For `src/pages/employees/pay_details/Payslips.jsx`
> - Add table with following columns: From Date, To Date, No. of LOP Days, Actions
> - Use this backend api for data: `/api/v1/employees/:emplyeeId/payslips`
> - Action column should have one eye icon
>
> Once above is done make following changes:
> - Upon clicking eye icon for any row a modal should open.
> - Modal should have Employee Details like Name, Employee Code, Email, Joining Date, Country, Current Designation etc.modal should also have button to download payslip(No action for now)
> - After employee details, modal should have a table with following columns: Description, Amount
> - Use this backend api for data: `/api/v1/employees/:emplyeeId/payslips/:payslipId/payslip_line_items`
> - Modal should have close button.
>
> Use FluentUI for changes.
>
> Save the plane to `docs/plans` folder.
> Save the prompt and replies to `docs/dev-prompts` folder.

## Clarifications

**Assistant:** The employee-details source was not specified. Should the modal use details in the payslip response or fetch the employee separately?

**User:** Use the separate endpoint `/employees/:employeeId`.

**Assistant:** I planned to show the Download Payslip button disabled until downloading is implemented, and use loading, empty, retry, and error states for API requests.

**User:** Show the button disabled.

## Implementation reply

Added the API-backed payslips table and Fluent UI details dialog. The dialog fetches employee details and payslip line items, displays the requested fields, and includes the disabled download and close buttons.

Validation passed: focused ESLint and `npm run build`. Vite reported its existing `__dirname` configuration and large-chunk warnings.

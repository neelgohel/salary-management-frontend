# Payslip List and Details Modal

## Problem and approach

Replace the placeholder Payslips panel with an API-backed Fluent UI table and a row action that opens a payslip-details dialog. Use the existing API client, route conventions, and Fluent UI patterns. Fetch employee details from `/employees/:employeeId` and line items from `/employees/:employeeId/payslips/:payslipId/payslip_line_items` when the dialog opens.

## Implementation

- Added route helpers for employee details, payslips, and payslip line items.
- Added the payslips table with From Date, To Date, No. of LOP Days, and an eye action.
- Added a details dialog with employee information, line items, loading/error/retry/empty states, a close control, and a disabled Download Payslip button.
- Passed the employee ID from Pay Details into the payslips component.

## Validation

- Focused ESLint check passed for the payslip components, Pay Details, and API routes.
- `npm run build` passed. Vite reported existing `__dirname` configuration and large-chunk warnings.

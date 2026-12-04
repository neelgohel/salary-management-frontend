# Payslip PDF Download

## Problem and approach

The Download Payslip button in the payslip details dialog was disabled. Enable it with `@react-pdf/renderer` and generate the PDF in the browser when the user clicks the Fluent UI button.

The PDF presents “SM” at the top-left, followed by Employee Details, the payslip `from_date` and `to_date`, line items, and net payable. Reuse the employee record already loaded by Pay Details and display the existing employee fields: name, employee code, email, joining date, country, and current designation.

Keep the download action disabled while line items are loading or unavailable. Show PDF generation errors inline and retain the existing line-item loading and retry behavior.

## Implementation

- Pass the loaded employee record through `PayDetails` and `Payslips` to the details dialog.
- Build the PDF document with React PDF and trigger a browser download using a Blob URL.
- Use the existing `@react-pdf/renderer` dependency; no dependency changes are required.

## Validation

- Focused ESLint check passed for the modified payslip components.
- `npm run build` passed. Vite reports the existing `__dirname` configuration warning and a large-chunk warning.

# Department and Designation Pages

## Scope

- Replace the existing `/departments` and `/designations` placeholder pages with data tables patterned after the Countries page.
- Show department ID and name; show designation ID, title, and a blank Department column.
- Add add/edit dialogs and an Actions column with edit controls. Keep the Department value display-only and blank for now.
- Use `/departments` and `/designations` API resources and retain the existing authenticated layout and sidebar.

## Implementation

- Add `src/pages/departments/departmentList.jsx` and `departmentModal.jsx`.
- Add `src/pages/designations/designationList.jsx` and `designationModal.jsx`.
- Add department and designation endpoint constants in `src/services/routes.js`.
- Replace the placeholder route elements in `src/routes.jsx`.
- Keep toast dispatch stable for the page effects that report API errors.

## Validation

- Run ESLint on all changed application files.
- Run `npm run build`.
- Run `npm run lint` and document any existing project-wide failures.

# Add a standalone login page

## Scope

- Add a `/login` route that renders without the shared application header or sidebar.
- Build the page with Fluent UI components and include the `SM` mark, E-Mail field, Password field, and Log In button.
- Keep each page in its own folder under `src/pages`, with colocated JSX and CSS files.
- Keep the existing routes and the root redirect unchanged.
- Do not add the API service mentioned in the attached note; it was excluded during clarification.

## Implementation

- Create `src/pages/Login/LoginPage.jsx` using Fluent UI `Card`, `Field`, `Input`, `Button`, and `Text`, with styles in `src/pages/Login/LoginPage.css`.
- Register `/login` as a top-level route in `src/routes.jsx`, outside the `AdminLayout` route branch.
- Keep page styles colocated in `src/pages/{Login,Welcome,NotFound}`; leave shared shell styling in `src/App.css`.
- Record the original request, attached note, clarification, and outcome in `docs/dev-prompts/login-page.md`.

## Validation

- Run `npm run lint`.
- Run `npm run build`.

# Add welcome routes and shared layout

## Scope

Replace the default Vite starter page with three routed welcome pages:

- `/countries`
- `/departments`
- `/designations`

Each route uses one shared responsive layout with an `SM` mark at the left of the header, a presentational `Log Out` button at the right, and sidebar links to all three sections.

## Implementation

- Keep route definitions in a dedicated `src/routes.jsx` module.
- Use the already-installed `react-router` and `@fluentui/react-components` packages.
- Redirect `/` to `/countries`.
- Show a Fluent UI-styled not-found page for unrecognized paths.
- Replace starter-page styling with a responsive header/sidebar/content shell.
- Add the original request and final implementation summary under `docs/dev-prompts`.

## Decisions and validation

- The logout button remains inert; logout behavior was not requested.
- All three requested pages display only a welcome message.
- Run `npm run lint` and `npm run build` after implementation.

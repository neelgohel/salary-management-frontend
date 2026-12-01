# Request

> Act as an senior react developer add following routes with just a welcome message to the app.
>
> - `/countries`
> - `/departments`
> - `/designations`
>
> Ensure to follow the best practices. Also use fluent components for better UI.
>
> - Keep the routing file seperate if possible.
>
> Create a layout for above given pages:
> - Header with "SM" corner on left and "Log Out" button(blank button) on right corner.
> - Left Side Bar with links to above given pages.
>
> Save the plane to `docs/plans` folder.
> Save the prompt and replies to `docs/dev-prompts` folder.

# Clarifications

- The root path `/` redirects to `/countries`.
- Unknown paths show a custom Fluent UI not-found page.
- This archive contains the request and a summary of the final response.

# Implementation summary

Added the three requested welcome routes, a shared responsive header/sidebar layout using Fluent UI, an inert Log Out button, a root redirect, and a not-found page. Saved the implementation plan in `docs/plans/add-welcome-routes.md`. Validation passed: `npm run lint` and `npm run build`.

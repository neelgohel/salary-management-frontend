# Add authentication

> Implementation note: authentication state is now managed by Redux Toolkit. The sign-in response body is stored as `state.auth.currentEmployee`; the original token-cookie behavior remains in place.

## Scope

- Manage authentication state with Redux Toolkit and expose it through `useAuth`.
- Store the successful sign-in response body as `state.auth.currentEmployee`.
- Use the existing employee sign-in/sign-out backend routes and Axios API client.
- Read the access token from the sign-in response's `Authorization` header and save it in a browser-session cookie.
- Restore authentication from the cookie on page load and attach the token to backend requests.
- Protect all routes rendered inside `AdminLayout`.
- Clear authentication and redirect to `/login` when a backend request returns 401.
- Call the sign-out endpoint from the `AdminLayout` Log Out button.
- Show Fluent UI success toasts after successful login and logout.
- Record the original request and clarification/reply exchange in `docs/dev-prompts`.

## Implementation

- Add `src/store/store.js` and `src/store/authSlice.js` for Redux auth state and sign-in/sign-out thunks; use `src/context/useAuth.js` as the component hook.
- Add `src/services/authToken.js` for session-cookie read/write/clear behavior.
- Extend `src/services/api.js` to add the saved token to `Authorization` request headers and handle 401 responses.
- Wrap the router with the Redux `Provider`; gate `AdminLayout` and connect its logout button through `useAuth`.
- Mount a shared Fluent UI toaster above the router so success notifications persist across navigation.
- Submit login credentials to `Routes.employeeSignIn`, then navigate to `/countries` after a successful response.
- Save this plan and the prompt/clarifications/outcome in the requested documentation folders.

## Decisions and assumptions

- Sign-in returns its token in the response `Authorization` header.
- The cookie has no persistent expiration and uses `Path=/` and `SameSite=Lax`; it is marked `Secure` on HTTPS.
- The existing Axios base URL includes `/api/v1`; route paths come from `src/services/routes.js`.
- The sign-in request body is assumed to be `{ email, password }`.
- Manual logout attempts the backend sign-out endpoint, then clears the local cookie even if that request fails. A 401 clears the cookie and redirects directly to `/login`.

## Validation

- Run `npm run lint`.
- Run `npm run build`.

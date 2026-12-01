# Add authentication

## Scope

- Add a React authentication context with `createContext` and `useContext`.
- Use the existing employee sign-in/sign-out backend routes and Axios API client.
- Read the access token from the sign-in response's `Authorization` header and save it in a browser-session cookie.
- Restore authentication from the cookie on page load and attach the token to backend requests.
- Protect all routes rendered inside `AppLayout`.
- Clear authentication and redirect to `/login` when a backend request returns 401.
- Call the sign-out endpoint from the `AppLayout` Log Out button.
- Show Fluent UI success toasts after successful login and logout.
- Record the original request and clarification/reply exchange in `docs/dev-prompts`.

## Implementation

- Add `src/context/AuthContext.jsx`, `src/context/authContext.js`, and `src/context/useAuth.js` for auth state, login/logout actions, and the context hook.
- Add `src/services/authToken.js` for session-cookie read/write/clear behavior.
- Extend `src/services/api.js` to add the saved token to `Authorization` request headers and handle 401 responses.
- Wrap the router with `AuthProvider`; gate `AppLayout` and connect its logout button to the auth context.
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

# Request and implementation record: Authentication

## Original request

> Act as an senior react developer add authentication to the app.
>
> - To implement the authntication use createContext, useContext.
> - In login page, when user clicks on login, user should call API for login and access token should be saved in cookies.(Use the createContext an)
> - All AppLayout routes should only be accessible by the authnticated users.
> - If any of the backend API returns 401, then user should be redirected to log out.
> - Add Log Out Logic in AppLayout Log Out button.
> - Use service/routes.js for the backend routes.
>
> Save the plane to `docs/plans` folder.
> Save the prompt and replies to `docs/dev-prompts` folder.

## Clarification

**Assistant:** The existing API setup already defines the sign-in endpoint and environment variable. I’m checking the login/layout/router conventions now; the plan hinges on what the current sign-in response/form expects and how to handle session restoration. I found the existing `/api/v1` Axios client and the `/employees/sign_in` and `/employees/sign_out` routes. To make the implementation plan exact, please confirm the backend response/session behavior; declining lets me proceed with the defaults described below.

**User:** `signInResponse=Authorization response header`, `sessionBehavior=Call sign-out API on manual sign-out; on 401 clear and navigate directly`, `cookieLifetime=Browser session cookie`.

## Plan approved

- Add an auth context/provider to manage the session cookie, attach the token to API calls, call backend sign-out on manual logout, and clear/navigate to `/login` on 401.
- Wire the login form to the existing sign-in endpoint, protect the `AppLayout` routes, and connect the layout logout button.
- Save the plan to `docs/plans` and this prompt/clarification/outcome to `docs/dev-prompts`.
- Validate with `npm run lint` and `npm run build`.

## Implementation notes

- The sign-in form submits `{ email, password }` to `Routes.employeeSignIn`. The request shape is assumed because it was not specified.
- The token from the `Authorization` response header is persisted in the browser-session `access_token` cookie.
- API requests include the cookie token as an `Authorization` header. On 401, the cookie is cleared and the user is redirected to `/login`.
- Manual logout posts to `Routes.employeeSignOut`, clears local auth state even if the request fails, and navigates to `/login`.

## Validation

- `npm run lint` passed.
- `npm run build` passed. Vite reports the existing generated JavaScript bundle is larger than 500 kB.

## Follow-up request

> Add fluent ui toast upon sucessful login and logout.

## Follow-up implementation

Mounted a shared Fluent UI toaster at the app root and added success-intent toasts after the login and logout API flows complete successfully. Failed flows do not show success notifications.

Validation: `npm run lint` and `npm run build` passed.

# Password recovery and reset screens

## Scope

- Add a Fluent UI “Forgot Password?” link to the login page.
- Add `/forgot_password` with a required email field and submit button.
- Add `/reset_password` with required password and confirmation fields, a submit button, and password-match validation.
- Keep login, forgot-password, and reset-password outside `AdminLayout` by placing them under a shared authentication layout.
- Add return-to-login links to both recovery screens.
- Use the existing Fluent UI toast service for useful feedback. Since password recovery/reset APIs are not defined, valid form submissions show informational “not connected” toasts rather than false success notifications; password mismatch produces an error toast.
- Preserve the existing login API flow and authenticated redirect.

## Implementation

- Add `src/layouts/AuthenticationLayout.jsx` and its stylesheet for the shared `SM` branding and centered card layout.
- Refactor `src/pages/Login/LoginPage.jsx` to use the shared layout and add the recovery link.
- Add colocated Fluent UI JSX and CSS for `src/pages/ForgotPassword` and `src/pages/ResetPassword`.
- Add the three auth pages as children of the pathless authentication layout route in `src/routes.jsx`, separately from the `AdminLayout` route branch.
- Record the original request and clarification/reply history in `docs/dev-prompts/password-recovery-and-reset.md`.

## Decisions

- Forms are UI-only until backend endpoint paths, payloads, and reset-token behavior are specified.
- Required/email validation uses native form constraints; reset confirmation is compared on submit.
- Valid submissions get an informational toast to avoid implying that a server request succeeded.
- Both recovery pages link back to `/login`.

## Validation

- Run `npm run lint`.
- Run `npm run build`.
- Confirm the new routes are outside `AdminLayout` and the existing login behavior remains intact.

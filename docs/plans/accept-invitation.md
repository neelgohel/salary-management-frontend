# Accept Invitation Screen

## Problem and approach

Add a Fluent UI accept-invitation screen at `/invitation/accept`, outside `AdminLayout`, using the existing `AuthenticationLayout`. Require a password and confirmation, verify both are present and match, and submit the invitation acceptance through the existing API client.

## Implementation

- Add a Fluent UI form with required password and confirmation fields.
- Show inline and toast validation feedback when the passwords do not match.
- Read `invitation_token` from the URL query string and submit it with the password fields.
- Add `POST /employees/invitation` to the shared API route constants and use the existing API client.
- Show success/error toasts and navigate to `/login` after a successful response.
- Register the page under the pathless authentication route branch, not the `AdminLayout` branch.
- Record the original request and clarification/reply history in `docs/dev-prompts/accept-invitation.md`.

## API and UX decisions

- The API client prefixes `/api/v1`, so the configured URL is `/api/v1/employees/invitation`.
- Request body: `{ employee: { password, password_confirmation, invitation_token } }`.
- Passwords are required and must match; no additional password policy was requested.
- A missing token prevents submission and produces an error toast.

## Validation

- Run `npm run lint`.
- Run `npm run build`.
- Confirm `/invitation/accept` is a child of `AuthenticationLayout` and not `AdminLayout`.

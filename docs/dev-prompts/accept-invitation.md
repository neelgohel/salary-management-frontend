# Request and implementation record: Accept Invitation

## Original request

> Act as senior react engineer and add following changes:
>
> - Add "Accept Invitation" screen with route "/invitation/accept" which contains password & password confirmation textboxes and submit button. Add required validations.
>
> None of the pages should be under AppLayout. Create a new Layout for Authentication if required.
>
> Use fluent ui for the pages
>
> Save the plane to `docs/plans` folder.
> Save the prompt and replies to `docs/dev-prompts` folder.

## Clarifications and replies

**Assistant:** The project has an existing authentication layout and password reset flow, but no invitation endpoint or invitation-token handling. Should submission be UI-only or API-backed, and what password validation and feedback should be used?

**User:** API-backed at `/api/v1/employees/invitation`; require fields and matching passwords, with toast feedback.

**Assistant:** The shared API client adds `/api/v1`. What HTTP method, token handling, request body, and success destination should be used?

**User:** `POST`.

**Assistant:** Proposed reading `invitation_token` from the query string, sending `{ employee: { password, password_confirmation, invitation_token } }` to `POST /employees/invitation`, then showing a success toast and navigating to `/login`.

**User:** Confirmed the `invitation_token` query parameter, nested employee payload, and navigation to `/login` after success.

## Implementation summary

- Added the Fluent UI accept-invitation screen under the shared authentication layout, outside `AppLayout`.
- Added required password fields, inline and toast password-match validation, and invitation-token-aware API submission.
- Added success/error toast feedback and navigation to `/login` following success.

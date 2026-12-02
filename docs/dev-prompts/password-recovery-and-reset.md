# Request and implementation record: Password recovery and reset

## Original request

> Act as senior react engineer and add following changes:
>
> - Add "Forgot Password?" link to login page.
> - Add "Forgot Password?" page with route "/forgot_password" which contains email as input and submit button.
> - Add "Reset Password" screen with route "/reset_password" which contains password & password confirmation textboxes and submit button.
>
> None of the pages should be under AppLayout. Create a new Layout for Authentication if required.
>
> Use fluent ui for the pages
>
> Save the plane to `docs/plans` folder.
> Save the prompt and replies to `docs/dev-prompts` folder.

## Clarifications

**Assistant:** I found only sign-in/sign-out endpoints and no recovery/reset API or token flow. To scope the plan, please choose whether the new forms are UI-only or API-backed; if API-backed, provide endpoint/request details. Also confirm whether reset submission should validate that both passwords match and links should return to `/login`.

**User selections:** `submission=ui_only`; no API details; `passwordMatch=true`; `returnToLogin=true`.

**Assistant:** One last UX detail for UI-only submissions: after valid form submission, should each screen show a clear “password recovery/reset is not connected yet” informational message, or should the button remain a visual placeholder with no result until backend endpoints exist?

**User selection:** `validSubmitFeedback=informational`.

## Follow-up

**User:** Also include the toast messages wherever required.

**Assistant:** I’ll update the plan to use the existing Fluent UI toast service for submission feedback, while keeping field validation local.

## Implementation summary

- Added a shared authentication layout and placed login, forgot-password, and reset-password routes outside `AppLayout`.
- Added the recovery link and both new Fluent UI forms, including return-to-login links and password confirmation validation.
- Used informational toasts after valid UI-only submission and an error toast when password confirmation does not match. No API success is claimed because recovery endpoints are not configured.
- The user approved the implementation plan after requesting toast feedback.

## Validation

- `npm run build` passed.
- ESLint passed for all changed React modules.
- `npm run lint` still reports seven errors in untouched country/designation pages and `vite.config.js`.
- The existing Vite server returned HTTP 200 for `/login`, `/forgot_password`, and `/reset_password`.

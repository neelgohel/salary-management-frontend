# Centralize toast notifications

## Scope

- Replace direct `useToastController` and `dispatchToast` usage with one shared toast service.
- Route every notification through the app-level Fluent UI toaster.
- Keep current toast messages, intents, and placement unchanged.

## Implementation

- Add `src/services/ToastService.jsx` with a shared toaster ID and `useToastService` hook.
- Centralize Fluent UI toast markup and dispatch behavior in the service.
- Update login, logout, and country-list notifications to use the service.
- Remove the country page's dedicated toaster and its generated ID.
- Save this plan and the request/replies in the corresponding `docs` folders.

## Validation

- Confirm no application call sites directly use `dispatchToast` or `useToastController`.
- Run `npm run lint`.
- Run `npm run build`.

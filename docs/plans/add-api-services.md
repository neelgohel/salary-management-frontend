# Add API services

## Scope

- Add a shared Axios service exposing GET, POST, PUT, and DELETE methods.
- Configure the API base URL through the `API_BASE_URL` environment variable.
- Store backend endpoint paths in a separate routes service, including `/api/v1/employees/sign_in`.
- Leave existing pages and frontend routes unchanged.

## Implementation

- Add `src/services/Api.js` with an Axios instance and generic request methods.
- Add `src/services/Routes.js` with the employee sign-in path.
- Configure Vite to expose `API_BASE_URL` to the client and add `.env.example`.
- Document environment setup and service locations in the README.
- Save the request, clarification, and implementation outcome in `docs/dev-prompts/api-services.md`.

## Validation

- Run `npm run lint`.
- Run `npm run build`.

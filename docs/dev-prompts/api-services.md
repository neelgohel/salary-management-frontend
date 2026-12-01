# Request

> Act as an senior react developer add following routes and Page without App Layout.
>
> Create a seperate Api.js service file with all GET, POST, PUT, DELETE methods using axios. The base_url should be configurable as per the enviorment.
> Also have a seperate Routes service file for storing backend routes.
>
> Save the plane to `docs/plans` folder.
> Save the prompt and replies to `docs/dev-prompts` folder.

## Clarification

**Assistant:** The attached text does not list new page paths, and the app already has a standalone `/login` page. Please confirm whether this change should update/add a page or focus on API services, list the backend endpoints to store (or confirm resource paths), and confirm the Vite environment variable name for the API base URL.

**User:** `pageScope=no_page`, `pageDetails=`, `backendEndpoints=/api/v1/employees/sign_in`, `baseUrl=API_BASE_URL`.

## Implementation summary

Added a shared Axios service with GET, POST, PUT, and DELETE methods, plus a separate route constant for `/api/v1/employees/sign_in`. Configured Vite to expose `API_BASE_URL`, added `.env.example`, documented API setup, and saved the plan in `docs/plans/add-api-services.md`. Existing pages and frontend routes were left unchanged.

Validation passed: `npm run lint` and `npm run build`.

# Performance Considerations

## 1. Current assessment

The repository has no test script or performance baseline. The production build succeeds, but Vite reports that the generated JavaScript bundle is about 2.2 MB and exceeds its 500 kB advisory threshold.

Likely contributors include the Fluent UI component library, Axios, React Router, and `@react-pdf/renderer`. The PDF package is especially important because it combines rendering primitives and font support.

## 2. Performance budgets

Values below are proposed targets and require baseline measurement before release.

| Metric | Proposed target |
| --- | --- |
| Initial JavaScript | < 500 kB gzip per route where technically feasible |
| Largest route chunk | < 750 kB gzip |
| LCP | < 2.5 seconds at the approved representative network/device profile |
| INP | < 200 milliseconds |
| CLS | < 0.1 |
| Time to interactive | Measured and tracked against production baselines |
| API list response | < 500 milliseconds p95 at the staging/backend baseline |

No hard threshold should be enforced until telemetry and browser measurement are established.

## 3. Bundle optimization

### P-1 Route-based code splitting

- Split each route or route group with dynamic imports.
- Keep authentication and shared shell code small.
- Lazy-load payslip PDF functionality, which should not be required to open a normal payslip page.
- Measure route chunks before and after splitting.

### P-2 Dependency analysis

- Run Vite visual and source-map reporting.
- Identify duplicate React, Fluent UI, and PDF dependencies.
- Remove unused imports and packages.
- Avoid adding new UI frameworks or PDF implementations without a bundle comparison.

### P-3 Asset optimization

- Self-host only the fonts and assets actually needed.
- Use font `font-display: swap` or equivalent if loading behavior is improved.
- Compress static assets at the hosting/CDN layer.
- Cache fingerprinted assets immutably.
- Revalidate `index.html` so a new release is discovered promptly.

## 4. Network and API performance

### P-4 Server pagination

The shared list hook sends `page` and `per_page` and defaults to 10 records per page. Preserve server pagination for countries, departments, designations, employees, designation history, and payslips.

### P-5 Debouncing and cancellation

- Search filters are debounced for 250 ms by default.
- Superseded requests use `AbortController`.
- Stale responses are ignored.
- Preserve the request key so loading state does not flicker on unrelated renders.

### P-6 API contracts

- Request only fields needed by the screen.
- Use stable, bounded page sizes.
- Avoid full-history or unpaginated employee/payroll responses.
- Return enough metadata to calculate total pages.
- Display cached or last-known data only when product behavior is explicitly designed for it.

## 5. Rendering performance

### P-7 Rendering cost

- Avoid rendering large modal and PDF trees when closed.
- Memoize derived calculations only after profiling demonstrates a benefit.
- Keep table/list key values stable.
- Prevent loading state from remounting entire route trees.
- Verify that StrictMode does not duplicate side effects.

### P-8 PDF generation

PDF generation occurs in a user-triggered download action:

- Keep PDF-only components and libraries in a lazy chunk.
- Show an explicit preparing state and disable repeated downloads.
- Generate from already loaded employee/payslip data where possible.
- Revoke generated object URLs after download.
- Consider backend PDF generation for very large payroll documents.

## 6. Measurement plan

1. Build and inspect the bundle for route and package size.
2. Record baseline LCP, INP, CLS, bundle bytes, and route transfer bytes.
3. Test throttled 4G and constrained CPU profiles.
4. Test desktop and mobile viewports on the supported browser matrix.
5. Re-run the baseline after splitting and asset changes.
6. Add real-user or synthetic monitoring only after privacy filtering is approved.

## 7. Load scenarios

Test representative:

- 10, 50, 100, and 1,000+ employee and payroll records
- Fast filter changes and canceled requests
- Pagination near the last page
- Large payslip line-item lists
- Slow or unavailable API responses
- PDF generation on low-end devices
- Direct route load and route navigation

## 8. Monitoring

Collect:

- Route load duration
- API request duration and status
- Bundle and asset size/version
- Web Vitals
- Client-side errors and releases
- PDF generation success/failure
- Pagination and retry usage

Do not collect:

- Passwords or authentication tokens
- Invitation/reset tokens
- Unnecessary employee identity or compensation values
- Full API payloads containing payroll information

## 9. Implementation priorities

| Priority | Action | Success check |
| --- | --- | --- |
| P0 | Measure bundle and route baseline | Report committed or attached to release evidence |
| P0 | Lazy-load payslip PDF code | PDF package absent from initial route where feasible |
| P0 | Route-level code splitting | Route chunk sizes and navigation loads are measured |
| P1 | Add Web Vitals and API timing | Approved dashboards and alert thresholds |
| P1 | Verify server pagination under load | Stable response times and bounded payloads |
| P2 | Optimize fonts and assets | Transfer size and LCP improve against baseline |

## 10. Acceptance evidence

Before release, attach:

- Bundle report
- Web Vitals results
- Representative device/network test results
- API and list-volume test results
- PDF generation test results
- Configured performance budgets and release decision

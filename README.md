# BL Technologies — Next.js migration

This is the parallel Next.js App Router application. The original `../frontend` React app and `../backend` Flask API remain unchanged and are still available as the existing implementation and rollback. No SQLite enquiry rows have been imported.

## Current checkpoint

- All five public routes (`/`, `/about`, `/services`, `/faq`, `/contact`) are preserved.
- Checkpoint 3 provides server-validated contact submission through `POST /api/contact`, with Atlas connection reuse, spam/rate controls and retry idempotency.
- Checkpoint 4 adds a protected administrator sign-in, session-based dashboard and protected enquiry list/detail/delete APIs.
- Multi-role auth foundation: one `/account` Sign In/Register page; pending Client/Partner registration; no public Admin registration; server-side guards for Admin, Client and Partner dashboards/APIs; Admin approval/rejection; and the non-public `npm run admin:create` provisioning CLI. The Client dashboard now includes the authenticated service-enquiry workflow; Partner remains profile/logout only until further requirements are confirmed.
- Checkpoint 5 security hardening and Checkpoint 6 UI/SEO/responsive review are documented. The current suite passes **35 Jest suites / 158 tests**, and the Next.js production build succeeds. Role and enquiry tests use synthetic data and mocked MongoDB, not live Atlas; see `../docs/quality/CHECKPOINT_7_COMPLETE_TESTING.md` and `../docs/handover/NEXTJS_PRODUCTION_HANDOVER.md`.
- Official phone/email/address/tagline/description values are updated from `bltechnologys.com`. The Services catalogue has been aligned to the official service-name list; offerings absent from that list are preserved separately for confirmation and are not advertised as official services.
- All five public routes are implemented. The Next.js application can be deployed independently if the hosting project/build context is limited to `next-app/` and no Flask service or legacy rewrites are attached.
- Live integrations are **not verified**: Atlas/admin settings are absent; a valid synthetic Contact request fails closed with 503, and auth/account/approval operations have not been exercised against Atlas. Do not claim Contact persistence, Atlas connectivity, provisioned Admin access or live multi-role security verification.
- The original Flask backend still has legacy unauthenticated enquiry routes. Those files were not changed. A 404 from the Next-only app does not protect a separately routed Flask server; keep Flask private or absent from the public deployment and verify the actual ingress before release.
- No hosting platform, deployment manifest, production domain or ingress configuration is present. Production cutover has not occurred.

## Official Services catalogue audit

References: [official home](https://www.bltechnologys.com/) and [official services page](https://www.bltechnologys.com/service.html). The 22 labels below follow the latest company-supplied list for this audit, which supersedes older online service-page labels. That list provides names only; catalogue cards therefore use concise labels and leave detail descriptions blank until BL Technologys confirms approved copy.

The 22 public catalogue labels, in the order supplied for this audit, are: **CCTV; Biometric Time Attendance; Projectors; Burglar Alarm System; EPBAX; Fire Suppressor; Networking; GPS Tracking System; Web Development; Mobile App Development; Servers; Face Detection System; Smoke Detector; Access Control; Laptop; Mother Board; Printer; UPS and Inverter; Toner Refilling; Computer Sales and Services; Intercom; Security System.** The `SERVICES` and `OTHER_SERVICES` arrays are visual groupings retained for the current layout; together `SERVICE_CATALOG` contains these 22 official labels.

| Previous Next.js entry | Official-list disposition |
| --- | --- |
| CCTV Surveillance | Renamed to CCTV; existing `cctv-surveillance` ID retained. |
| Biometric Systems | Renamed to Biometric Time Attendance; existing `biometric-systems` ID retained. The former face-recognition detail was removed; Face Detection System remains a separate official entry. |
| GPS Tracking | Renamed to GPS Tracking System; existing ID retained. |
| Networking Solutions | Renamed to Networking; existing ID retained. |
| Burglar Alarm System | Exact official label; existing ID retained. |
| Fire Detection & Suppression | Split into official Fire Suppressor (existing ID retained) and Smoke Detector (new ID). |
| EPBAX Intercom System | Split into official EPBAX (existing ID retained) and Intercom (new ID). |
| Projector Installation | Renamed to Projectors; existing ID retained. |
| Laptop & Desktop Repair | Laptop is official and retains the existing ID. Desktop Repair is preserved as unverified. |
| Web Development | Now published as an official service; existing `web-development` ID retained. |
| Application Development | Renamed to the official Mobile App Development; existing `application-development` ID retained. |
| IT and Security Solutions | Preserved as unverified; possible relationship to Security System is not assumed. |
| Data Recovery | Preserved as unverified; no exact official-list match. |

The other new standalone official entries are Servers, Face Detection System, Access Control, Mother Board, Printer, UPS and Inverter, Toner Refilling, Computer Sales and Services, and Security System. Smoke Detector and Intercom are also separate official entries after splitting the former combined Next.js listings.

**Unverified offerings retained for company confirmation:** IT and Security Solutions, Desktop Repair, and Data Recovery. They remain in `UNVERIFIED_SERVICES`; they are not displayed in public service cards, offered as enquiry options, or accepted by the authenticated Client enquiry service-ID validator. No unverified item was silently deleted.

No exact duplicate titles were found in the previous catalogue. Potential overlaps—Biometric Time Attendance/Face Detection System, EPBAX/Intercom, Fire Suppressor/Smoke Detector, Computer Sales and Services/Laptop, and Security System/IT and Security Solutions—remain separate when officially listed, as confirmed for this audit. The official list does not provide enough verified detail to add technical descriptions, pricing, warranties or capability claims. `SERVICE_OPTIONS` contains exactly the 22 official labels for service enquiries. The general Contact form uses a separate `CONTACT_SERVICE_OPTIONS` list with an additional `Other` choice; that generic option is not offered as an official service.

## Requirements

- Node.js **20.19 or newer** (MongoDB Node.js driver 7.8 requirement).
- npm.
- An isolated MongoDB Atlas development database. Do not point local work at production data.

## Local setup

From this folder:

```sh
npm ci
cp .env.example .env.local
```

Set the server-side values in the ignored `.env.local` file:

- `MONGODB_URI`: Atlas development connection string.
- `MONGODB_DB`: development database name, such as `bltech_dev`.
- `CONTACT_RATE_LIMIT_SECRET`: at least 32 random characters for contact rate-limit keys.
- `AUTH_SECRET`: at least 32 random bytes for all role-session fingerprints and authentication rate-limit keys.
- `ADMIN_EMAIL` / `ADMIN_PASSWORD_HASH`: optional legacy environment-provisioned Admin identity. New Admin accounts may be provisioned as active hashed users in the `users` collection using the CLI below.
- `SITE_URL`: local canonical base URL (usually `http://localhost:3001`).

Generate `AUTH_SECRET` in a local terminal (keep the output in `.env.local` only):

```sh
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

For the backward-compatible environment Admin, generate its bcrypt hash with an interactive prompt that does not echo or save the plaintext password:

```sh
npm run admin:hash-password
```

For a database-backed Admin account, set Atlas/auth values first and use the non-public interactive CLI from a trusted terminal:

```sh
npm run admin:create
```

It accepts a name/email, hides password input, creates an active Admin user with a bcrypt hash, and refuses non-Atlas hosts, database names without a dev/test/staging marker, duplicate emails and legacy Admin email collisions. Manually confirm the Atlas project/cluster is isolated staging; the database-name marker is not proof of isolation. Do not paste credentials into chat, commit them, or prefix them with `NEXT_PUBLIC_`. Use a dedicated Atlas database user with access only to the development database, and restrict Atlas Network Access to the trusted egress address of the machine running Next.js. The reverse proxy in front of the app must overwrite `x-forwarded-host`, `x-forwarded-proto`, `x-real-ip` and `x-forwarded-for`.

`.env.local` is ignored by Git. `.env.example` contains only documented variable names, descriptions and blank assignments; it contains no live Atlas/admin credentials.

Start the app with:

```sh
npm run dev
```

Open **http://localhost:3001**. The Contact form submits same-origin JSON to `/api/contact`.

### Verify an isolated Atlas connection and Contact write/read-back

Set the server-only values in `.env.local` using a dedicated **development/staging** Atlas database and a database user scoped to that database. Start the app in one terminal with `npm run dev`. In another terminal, from this folder:

```sh
npm run atlas:verify
npm run atlas:smoke -- --confirm-staging-write
```

`atlas:verify` requires a database name with a distinct dev/test/staging marker, then only connects and runs MongoDB `ping`; it reads/writes no application documents. `atlas:smoke` is an explicit write test: it requires a database name with the same marker, rejects ambiguous/production-looking names and remote HTTP origins, sends one fictional synthetic enquiry through the local Contact API, reads it back from `contacts`, and deletes only the exact synthetic `submission_id` it created. The Admin provisioning CLI has the same database-name guard. A marker does not prove that the Atlas cluster/project is isolated; manually confirm that before running any command. Never run the smoke command against production or real enquiry data. Credentials, URI and response bodies are not printed. If cleanup reports failure, remove only the reported synthetic record from the isolated database.

## Shared login, registration and dashboards

- `/account`: the single public Account page with Sign In/Register tabs. Sign-in supports Administrator, Client and Partner; public registration is limited to Client and Partner. `/login`, `/register`, `/register/client`, `/register/partner` and `/admin/login` remain compatibility redirects into the unified page.
- Client/Partner registrations remain `pending`, cannot sign in or access dashboards before Admin approval, and show the approval next step. A valid selected service is carried through registration and the later Client sign-in; no approval bypass is introduced.
- Services remain public. Service cards link to the protected `/client/enquiries/new?service=<catalog-id>` flow; logged-out visitors are redirected through Account with the allowlisted service ID preserved. Approved Clients return to the form with that service selected.
- `/client/dashboard` displays the Client profile and owner-filtered service-enquiry statuses; `/client/enquiries/new` submits an authenticated Client request. `/partner/dashboard` remains a profile-only responsive shell with logout; no project, payment, document-sharing or other unconfirmed Partner features are included.
- `/admin/dashboard`: existing enquiry overview; `/admin/enquiries` and `/admin/enquiries/[id]` preserve protected enquiry management. `/admin/registrations` remains the Admin-only approval/rejection queue.

User accounts are stored in `users` with a globally unique normalized email, `role`, `status`, bcrypt `password_hash`, minimal name/email fields and timestamps. The only public roles are Client/Partner. Admin accounts can be provisioned using `npm run admin:create` in a trusted interactive terminal (Atlas values and `AUTH_SECRET` must be configured first); `ADMIN_EMAIL`/`ADMIN_PASSWORD_HASH` continue to support the legacy environment-provisioned Admin. Do not add public Admin registration, default credentials, or plaintext password storage.

Successful sign-in creates a random 256-bit opaque token and stores only its HMAC in the existing `admin_sessions` collection. The shared cookie value is never persisted. All sessions expire after eight hours, are checked against the database and current account status on every protected request, and are revoked on logout. Pending/rejected accounts cannot establish sessions; changing role, status or password invalidates the credential fingerprint. Rotating `AUTH_SECRET` invalidates all role sessions. Login and registration are limited to five attempts per client-address bucket per 15-minute window; only an HMAC of the address is stored, never raw IP, submitted email or password.

Production uses an `HttpOnly`, `Secure`, `SameSite=Strict`, `Path=/` `__Host-` cookie; development omits `Secure` so local HTTP works. Login, registration, approval, logout and enquiry deletion require an exact same-origin `Origin` check. Admin APIs and pages are noindex; `robots.txt` disallows portal/auth/API paths. These crawler settings do not replace authentication. The server also exposes `GET /api/auth/me` for the current session's own minimal profile only.

### Further Client/Partner business decisions

The Client scope added here is limited to submitting service enquiries and viewing that Client's own enquiry statuses. No project, payment, document-sharing or other business workflows are invented. Please confirm: (1) any additional Client or Partner dashboard features; (2) any additional profile fields; (3) Client/Partner eligibility and approval criteria/notifications; (4) whether accounts need organization/tenant relationships and additional data-isolation boundaries; (5) whether one or multiple Admins review registrations; and (6) rejection, reactivation, disablement and password-reset policies.

## Security headers and deployment requirements

Checkpoint 5 adds a production Content Security Policy, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, production-only HSTS, and `private, no-store` for Admin, Client, Partner and authentication pages. The CSP allows the existing Google Maps iframe and local app resources. It currently includes `unsafe-inline` for Next.js App Router bootstrap/RSC scripts (and `unsafe-eval` only in development); nonce-based CSP should replace that allowance after dynamic-rendering behavior is verified. The production CSP disallows inline event-handler attributes.

HSTS is not an HTTP-to-HTTPS redirect. The public ingress/load balancer must terminate TLS, redirect or reject HTTP, and overwrite `x-forwarded-host`, `x-forwarded-proto`, `x-real-ip` and `x-forwarded-for` before requests reach Next.js. Contact/login rate limits and same-origin checks rely on those trusted proxy headers; a direct or misconfigured origin can weaken them. Use an Atlas application user scoped only to the relevant environment database and restrict network access to the Next.js server's egress. Runtime code creates indexes, so review whether the deployment role should provision indexes separately before narrowing index permissions.

No approved hosting provider or provider-specific deployment manifest is present. For a standalone Next deployment, set the project root/build context to `next-app/` and do not attach the Flask service or proxy routes to it. The `start` npm script binds to `0.0.0.0`, honors the host's `PORT`, and defaults to port 3001. Verify effective public ingress paths before release; a Next-only 404 does not protect Flask running elsewhere.

The admin APIs use `Cache-Control: no-store`; protected page HTML is dynamic and also receives no-store headers. Server-only values (`MONGODB_URI`, admin credentials and HMAC secrets) must never use a `NEXT_PUBLIC_` prefix. The current workspace has no `.env.local`; no Atlas connectivity or production HTTPS setup has been verified.

The list status is read-only: new Next.js submissions are stored as `status: "new"`; older documents missing a status are treated as new. The current API does not add a mark-reviewed/update-status action.

## Authentication and admin API

All auth/role mutation handlers require same-origin requests and return `Cache-Control: no-store`. Admin endpoints require an active Admin session; existing enquiry fields and raw MongoDB documents are never exposed to unauthenticated callers.

| Method and path | Behavior |
| --- | --- |
| `POST /api/auth/login` | Shared same-origin JSON `{ "email", "password", "role" }`; accepted roles are `admin`, `client`, `partner`. Incorrect credentials return generic `401`; pending/rejected Client/Partner accounts get `403` without a session; rate limit is `429` with `Retry-After`. |
| `POST /api/auth/register/client` | Creates a pending Client using `{ "fullName", "email", "password", "confirmPassword" }`. No automatic login. |
| `POST /api/auth/register/partner` | Creates a pending Partner using the same validated schema. No automatic login. |
| `GET /api/auth/me` | Returns the current server-validated session's own minimal profile (email, name, role, status); accepts no user ID. |
| `POST /api/auth/logout` | Revokes the shared role session and clears the cookie; same-origin, idempotent if no cookie is present. |
| `POST /api/admin/login` / `POST /api/admin/logout` | Backward-compatible Admin aliases using the same role-session implementation. |
| `GET /api/client/enquiries` | Approved-Client-only; returns that session owner's recent service, submission date and `new`/`reviewed` status. Never accepts a caller-supplied owner ID. |
| `POST /api/client/enquiries` | Approved-Client-only, same-origin JSON `{ "serviceId", "phone", "message", "submissionId" }`; validates the catalog ID, takes name/email from the session, rate-limits and stores in `contacts`, and returns a saved reference only after acknowledged persistence. |
| `GET /api/admin/registrations?page=&limit=` | Admin-only pending Client/Partner summaries; default 20, maximum 50. |
| `PATCH /api/admin/registrations/[id]` | Admin-only, same-origin `{ "decision": "approve" | "reject" }`. Updates only pending Client/Partner accounts. |
| `GET /api/admin/enquiries` | Admin-only list, statistics and pagination. Query parameters: `page` (default 1), `limit` (default 10, maximum 50), `from`/`to` (`YYYY-MM-DD`, inclusive dates), and `status` (`all`, `new`, `reviewed`). Optional search text (up to 100 characters) is UTF-8/base64url-encoded in the `X-Admin-Search` request header—not the URL—to reduce customer data in access logs. Search treats input as literal text, not a raw regular expression. |
| `GET /api/admin/enquiries/[id]` | Admin-only detail lookup. Requires a 24-character hexadecimal MongoDB ObjectId. |
| `DELETE /api/admin/enquiries/[id]` | Admin-only same-origin delete. The UI requires explicit confirmation before making this request. |

The Admin enquiry list response contains `data`, global `stats` (`total`, `new`, `recent7Days`) and `pagination` metadata. List items contain a bounded `messagePreview`; full messages are available only through the authenticated detail endpoint. Invalid pagination, filters and IDs are rejected. Search and dates are bounded and validated before building database filters.

`GET /api/client/enquiries` and `POST /api/client/enquiries` require an approved Client session. GET is filtered by the session's database user ID and returns only the Client's recent service, timestamp and review status. POST accepts a catalog service ID, phone, message and idempotency UUID; name/email come from the authenticated account, the inserted contact record is linked to that Client, and only an acknowledged insert or owner-scoped duplicate is confirmed to the browser. The endpoint reuses the `contacts` collection, contact validation/rate limiting, idempotency index and Admin enquiry workflow; it does not create a second persistence system. It rejects cross-origin and unauthenticated submissions.

The only public enquiry endpoint remains `POST /api/contact`; it does not return saved records. `/api/contacts` and the legacy public read/delete routes are not implemented in Next.js.

## Contact API and data contract

`POST /api/contact` accepts JSON fields `name`, `email`, `phone`, `service` and `message`, plus a hidden honeypot and optional UUID `submissionId` idempotency key. It validates required values, configured service options, lengths and phone/email formats, normalizes whitespace/control characters, caps request bodies at 8 KiB, and stores in the `contacts` collection:

- `name`: required string, 2–100 characters.
- `email`: optional string, up to 100 characters.
- `phone`: required string, 10–20 characters and 10–15 digits after allowed formatting.
- `service`: optional configured service name, up to 100 characters.
- `message`: required string, 10–1,000 characters.
- `created_at`: UTC BSON Date.
- `submission_id`: non-PII UUID with a partial unique index for website retry idempotency.
- `status`: `new`, used by the protected admin workspace; not returned to the public submitter.

Responses: `201` for a new saved enquiry, `200` with a generic duplicate acknowledgment when the same `submissionId` is retried, `202` for a honeypot submission that is not persisted, `400` for validation errors, `413` for oversized bodies, `415` for non-JSON requests, `429` for contact rate limiting and `503` for unavailable database/rate-limit services. The form reuses its UUID on retries; public responses contain no enquiry fields or MongoDB ID. The Atlas-backed contact limit is five valid submissions per client-address bucket per 15 minutes and stores only an HMAC key with TTL cleanup.

## Checks

```sh
npm test
npm run build
npm run start
```

Verification in this task: `npm test -- --runInBand` passed **35 Jest suites / 158 tests**, and `npm run build` passed on Next.js 16.4.5. The suite uses mocked MongoDB boundaries and synthetic data: it covers the official service catalogue and unverified-offering separation, all service request links and service-ID allowlisting, Account tabs/legacy redirects, service-context preservation, pending and approved sign-in/registration behavior, role-crossing, owner-filtered Client enquiry reads, authenticated/same-origin enquiry writes, idempotent retries, and public Contact validation/failure handling. These tests do not access Atlas, production data or SQLite and do not prove live persistence. No staging or production database operation was performed.

Historical Checkpoint 5 verification: **21 Jest suites / 76 tests passed** at that checkpoint; the production build succeeded, and local production/development HTTP checks confirmed security headers, no-store private pages, unauthorized/cross-origin/invalid-method handling and fail-closed behavior without Atlas. `npm audit --omit=dev` reports **0** Next.js production vulnerabilities; the full lockfile audit reports **11 low/moderate dev-tool findings** with no safe non-breaking Jest fix available. The original React app also passed its 14 tests and build, but its unchanged lockfile has 40 reported findings (16 high). The complete severity-ranked report, both npm audit scopes, legacy Flask recommendations, migration runbook and remaining verification are recorded in [`../docs/security/CHECKPOINT_5_SECURITY_REVIEW.md`](../docs/security/CHECKPOINT_5_SECURITY_REVIEW.md).

## Migration rules

- Do not edit/delete the original React or Flask app as part of this parallel migration.
- Do not copy the SQLite database into this application or import enquiry rows without separate approval.
- Do not create public enquiry listing/read/delete APIs; the admin routes in this app are protected.
- Keep placeholder client/partner/testimonial content identified for company verification.
- Do not perform production cutover without explicit approval.

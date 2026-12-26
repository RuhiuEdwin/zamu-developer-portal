# Zamu developer portal

Guides and a generated API reference for the Zamu API. A static Next.js 16 site: every page is rendered at build time from `spec/openapi.yaml` and hand-written guides.

## What is here

- **Overview, Authentication, Realms, Plans and fees, Request an API key**: keys per audience, the actor header, idempotency keys, the errors catalogue, rate limits, the public and shop namespaces, the plan terms (Starter free, Studio KSh 1,500 a month, Business KSh 4,000 a month, 1.5% share on payments collected, Business 1.2%) and how to ask for a key.
- **API reference** (`/reference`): the published operations from the OpenAPI file, grouped by tag, with parameters, request and response schemas, required permission, audit action, a curl example, deep links (`/reference/<tag>#<operationId>`) and a copy button on every code block. Operations that depend on the payments or messaging provider are marked "in development".
- **Download**: `/openapi.yaml` is the public cut of the spec, written at build time.
- **Guides**: take a booking, M-Pesa payment status, CSV exports, logo upload, rate limits and Idempotency-Key, recurring bookings, packages, waitlist, no-show protection, templates, calendar feed, booking by WhatsApp (a simulation), and webhooks (a short "planned" note).
- **Search** over pages and every operation (static index at `/search-index.json`).
- **Changelog** (`/changelog`): seeded by hand from the API repository's git history.

## Run it

```bash
npm install
npm run dev          # http://localhost:3000
npm run lint
npm run typecheck
npm test
npm run build && npm start
npm run check        # lint, typecheck, test, build
```

Node 20.9 or newer. Next.js is pinned to 16.4.6, the version the other Zamu apps use. `.github/workflows/ci.yml` runs lint, typecheck, tests and build on every push to main and every pull request. It uses no secrets.

## The spec

`spec/openapi.yaml` is a snapshot of `../zamu-backend/openapi.yaml`, so builds do not need a sibling checkout. Refresh it with:

```bash
npm run spec:sync
```

The snapshot is the whole API (233 operations at the last sync). The site never shows all of it: `lib/openapi/public.ts` cuts it down on every build, so a re-sync stays correct without edits. It drops the `/v1/admin` realm, the `/v1/webhooks` provider callbacks, the top-level `webhooks` section, the "Shop: Support access" tag (the staff hand-off into a shop), the `X-Zamu-Imp` header, the staff key, unused schemas and the localhost server, and it rewrites the one description that names a deployment setting. The cut is what the reference, search, sitemap and `/openapi.yaml` are built from. The build stops if a forbidden string (an admin path, a callback secret name, "impersonation") is still in the cut.

The build also fails if the spec has a duplicate `operationId`, an unplaceable path, or a guide refers to an operation that is not published. Set `OPENAPI_SOURCE` (see `.env.example`) to copy from somewhere other than `../zamu-backend/openapi.yaml`.

Plan prices are not in the spec. `app/plans/page.tsx` is written by hand from the API repository's decision D49; change it when the plan table changes, and add a changelog entry.

## Layout

```
app/                 pages (App Router); reference/[tag] is generated per tag
components/          CodeBlock (copy), OperationView, SchemaView, Search, Sidebar
content/             changelog, error catalogue, rate limits, "in development" list
lib/openapi/         parse (group by tag and realm), example and schema tree, curl, search
spec/openapi.yaml    snapshot of the API spec
tests/               vitest: parsing, grouping, curl, search, and checks against the real spec
```

## Changing the changelog

Add an entry at the top of `content/changelog.ts`. Plain words, what the API does, no author names.

## Settings

Set on the deployment, not in the repository:

- `NEXT_PUBLIC_SITE_URL`: the public address, for canonical links and the sitemap. Until it is set, links point at `http://localhost:3000`.
- `NEXT_PUBLIC_CONTACT_EMAIL`: where key requests go. While it is empty or not an email address, `/request-access` shows the request checklist and says no contact address is published; it never shows a made-up one. (This name is not in `.env.example`; the owner adds it there.)

## Not done

No deployment is configured. There is no sandbox key, no Postman collection and no samples beyond curl and one TypeScript flow.

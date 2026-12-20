# Zamu developer portal

Guides and a generated API reference for the Zamu API. A static Next.js 16 site: every page is rendered at build time from `spec/openapi.yaml` and hand-written guides.

## What is here

- **Overview, Authentication, Realms**: keys per audience, the actor header, idempotency keys, the errors catalogue, rate limits, and the public, shop and admin namespaces.
- **API reference** (`/reference`): all operations from the OpenAPI file, grouped by tag, with parameters, request and response schemas, required permission, audit action, a curl example, deep links (`/reference/<tag>#<operationId>`) and a copy button on every code block. Admin operations are marked internal and collapsed by default. Operations that depend on the payments or messaging provider are marked "in development".
- **Guides**: take a booking from your own site, receive M-Pesa payment status, and webhooks (a short "planned" note: the spec defines none for integrators).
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

Node 20.9 or newer. Next.js is pinned to 16.4.6, the version the other Zamu apps use.

## The spec

`spec/openapi.yaml` is a snapshot of `../zamu-backend/openapi.yaml`, so builds do not need a sibling checkout. Refresh it with:

```bash
npm run spec:sync
```

The build fails if the spec has a duplicate `operationId`, an unplaceable path, or a guide refers to an operation that does not exist. Set `OPENAPI_SOURCE` (see `.env.example`) to copy from somewhere other than `../zamu-backend/openapi.yaml`.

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

## Not done

No deployment is configured. Set `NEXT_PUBLIC_SITE_URL` once the site has an address.

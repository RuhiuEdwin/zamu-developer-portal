<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes: APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices. (Dynamic route `params` is a Promise; `route.ts` GET handlers are dynamic unless `export const dynamic = 'force-static'`.)

<!-- END:nextjs-agent-rules -->

## This repo: Zamu developer portal

A static docs site. Source of truth is `../zamu-backend/openapi.yaml` and `../zamu-backend/docs/{api,api-rules,security,architecture}.md`.

- **Never invent endpoints.** Everything in the reference comes from `spec/openapi.yaml` (a snapshot; refresh with `npm run spec:sync`). Hand-written pages (guides, authentication) may only state what the spec or those docs say. Guide examples use `<OpExample id="operationId" />`, which fails the build if the id is not in the spec.
- The admin realm, provider callbacks and support hand-off are not published. `lib/openapi/public.ts` removes them on every build and fails the build on a leak; never add a page or content that names them. Hand-written pages may only use operation ids that are in the published cut.
- Parts that depend on Tefo (payments) or Senami (messages) are simulations in the API. Keep them marked "in development" via `content/in-development.ts`.
- Parsing and grouping live in `lib/openapi/` and are covered by `tests/`. Change them test-first.
- Look: Instrument Serif headings, Figtree interface, brand tokens copied from `../zamu-booking/styles/shared.css`. 375px must work.
- Commands: `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`, or `npm run check` for all four.
- No secrets in this repo. `.env.example` lists names only. Never copy values from other repos' `.env` files.
- Do not mention AI tools in code, comments or commits.

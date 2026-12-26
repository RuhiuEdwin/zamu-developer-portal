// The public view of the API spec. The snapshot in spec/openapi.yaml is the whole API; this module cuts it down to what
// third parties may read. It runs at build time on every build, so a re-sync of the snapshot stays correct on its own.
import { parse as parseYaml, stringify as stringifyYaml } from 'yaml';

type Raw = Record<string, unknown>;

const METHODS = ['get', 'post', 'put', 'patch', 'delete'];

/** Paths that are never published: the staff console and the provider callbacks (their addresses carry secrets). */
export const HIDDEN_PATH_PREFIXES = ['/v1/admin', '/v1/webhooks'];

/**
 * Tags whose operations are left out although they sit in the shop realm: the hand-off of a Zamu staff member into a
 * shop (a support session). Outside builders never use it, and publishing it would map how staff get in.
 */
export const HIDDEN_TAGS = ['Shop: Support access'];

/** Request headers that exist only for those support sessions. Removed from every published operation. */
const HIDDEN_PARAMETER_REFS = ['#/components/parameters/XZamuImp'];

/** Strings that must never reach a published page. The build stops if one is still in the public spec. */
export const FORBIDDEN_IN_PUBLIC = [
  /\/v1\/admin/i,
  /\/v1\/webhooks/,
  /AdminKey/,
  /DARAJA_CALLBACK_SECRET/,
  /CALLBACK_PATH_TOKEN/,
  /WHATSAPP_WEBHOOK_SECRET/,
  /WHATSAPP_SIMULATOR/,
  /X-Zamu-Signature/i,
  /impersonat/i,
  /X-Zamu-Imp/i,
  // The rule for trusting a visitor's address is internal; its header and secret names stay out of the public docs.
  /X-Zamu-Forward-Secret/i,
  /CLIENT_IP_FORWARD_SECRETS/,
  /X-Zamu-Client-IP/i,
  // The staff hand-off into a shop is never described in public text, under either of its names.
  /support access/i,
  /support[ -]sessions?/i
];

/** Wording in public operations that names a deployment setting. Rewritten, not hidden, so the rest of the text stays. */
const SCRUBS: [RegExp, string][] = [
  [/`?WHATSAPP_SIMULATOR(=\w+)?`?/g, 'a deployment setting'],
  [/ shop and admin request except inside a support session \(X-Zamu-Imp\)/g, ' shop request'],
  [/\s*A deployment started with ZAMU_ENV=local[^.]*\./g, ''],
  // Support-session wording: the sentence goes, or the clause that names a support session is cut out of it.
  [/\s*actor_prefix=support: is how the Support access page[^.]*\./g, ''],
  [/\s*A support session sees what the owner sees, read-only\./g, ''],
  [/Owner only, never in a Zamu support session\./g, 'Owner only.'],
  [/\s*Not available (?:inside|in) (?:a )?(?:Zamu )?support session\./g, ''],
  [/ and is not in a support session/g, ''],
  // Only the staff console ever answers this code, and the console is not published. The code stays in the Problem enum.
  [/\s*On an admin operation the same status can also mean[\s\S]*?\(D104\)\./g, '']
];

function scrub(value: unknown): unknown {
  if (typeof value === 'string') return SCRUBS.reduce((t, [re, to]) => t.replace(re, to), value);
  if (Array.isArray(value)) return value.map(scrub);
  if (value && typeof value === 'object')
    return Object.fromEntries(Object.entries(value as Raw).map(([k, v]) => [k, scrub(v)]));
  return value;
}

const PUBLIC_SUMMARY = 'The API behind the Zamu booking pages and shop dashboard.';
const PUBLIC_DESCRIPTION =
  'Two audiences have their own namespace: `/v1/public` (booking pages) and `/v1/shops/{shopId}` (the shop dashboard), plus `/v1/auth` and `/v1/health`. Keys are issued by Zamu. Every operation carries `x-permission`, `x-audit`, `x-tables`, `x-idempotent` and `x-status` (built-ui: a Zamu screen uses it today, planned: built in the API, no Zamu screen calls it yet).';

function rec(v: unknown): Raw {
  return v && typeof v === 'object' && !Array.isArray(v) ? (v as Raw) : {};
}

/** Every `#/components/<kind>/<name>` reference found anywhere under a value. */
function collectRefs(value: unknown, into: Set<string>): void {
  if (Array.isArray(value)) {
    for (const v of value) collectRefs(v, into);
  } else if (value && typeof value === 'object') {
    for (const [k, v] of Object.entries(value as Raw)) {
      if (k === '$ref' && typeof v === 'string') into.add(v);
      else collectRefs(v, into);
    }
  }
}

/** Keep only the components that the remaining operations still reach, so nothing admin-only is left behind. */
function pruneComponents(doc: Raw): void {
  const components = rec(doc.components);
  const roots = new Set<string>();
  collectRefs(doc.paths, roots);
  const keep = new Set<string>();
  const queue = [...roots];
  while (queue.length) {
    const ref = queue.pop() as string;
    if (keep.has(ref)) continue;
    keep.add(ref);
    const parts = ref.replace(/^#\//, '').split('/');
    let node: unknown = doc;
    for (const p of parts) node = rec(node)[p];
    const next = new Set<string>();
    collectRefs(node, next);
    for (const n of next) if (!keep.has(n)) queue.push(n);
  }
  for (const kind of ['schemas', 'parameters', 'responses', 'requestBodies', 'headers', 'examples']) {
    const group = rec(components[kind]);
    if (!Object.keys(group).length) continue;
    for (const name of Object.keys(group)) if (!keep.has(`#/components/${kind}/${name}`)) delete group[name];
  }
  // A security scheme stays only while some remaining operation names it.
  const used = new Set<string>();
  for (const item of Object.values(rec(doc.paths)))
    for (const m of METHODS) {
      const op = rec(rec(item)[m]);
      if (Array.isArray(op.security)) for (const req of op.security) for (const n of Object.keys(rec(req))) used.add(n);
    }
  const schemes = rec(components.securitySchemes);
  for (const name of Object.keys(schemes)) if (!used.has(name)) delete schemes[name];
}

/** The document cut down to the public surface. Does not change its input. */
export function publicDocument(source: Raw): Raw {
  const doc = structuredClone(source);
  const paths = rec(doc.paths);
  for (const p of Object.keys(paths)) if (HIDDEN_PATH_PREFIXES.some((h) => p.startsWith(h))) delete paths[p];
  delete doc.webhooks;

  for (const [p, item] of Object.entries(paths)) {
    const pathItem = rec(item);
    for (const m of METHODS) {
      const op = rec(pathItem[m]);
      const tag = Array.isArray(op.tags) ? String(op.tags[0]) : '';
      if (HIDDEN_TAGS.includes(tag)) delete pathItem[m];
      else if (Array.isArray(op.parameters))
        op.parameters = (op.parameters as Raw[]).filter((x) => !HIDDEN_PARAMETER_REFS.includes(String(x.$ref)));
    }
    if (!METHODS.some((m) => pathItem[m])) delete paths[p];
  }

  // The calendar file is read by calendar apps, not by a provider. The snapshot tags it with the callbacks; file it
  // with the rest of the calendar feed.
  for (const [p, item] of Object.entries(paths))
    if (p.startsWith('/v1/calendar/'))
      for (const m of METHODS) {
        const op = rec(rec(item)[m]);
        if (Object.keys(op).length) op.tags = ['Shop: Calendar'];
      }

  // Auth routes serve both consoles. Keep the shop key; the staff console's key is not part of the public surface.
  for (const item of Object.values(paths))
    for (const m of METHODS) {
      const op = rec(rec(item)[m]);
      if (Array.isArray(op.security))
        op.security = (op.security as Raw[]).filter((req) => !Object.keys(rec(req)).includes('AdminKey'));
    }

  const usedTags = new Set<string>();
  for (const item of Object.values(paths))
    for (const m of METHODS) {
      const t = rec(rec(item)[m]).tags;
      if (Array.isArray(t) && t[0]) usedTags.add(String(t[0]));
    }
  doc.tags = (Array.isArray(doc.tags) ? (doc.tags as Raw[]) : []).filter((t) => usedTags.has(String(t.name)));

  doc.servers = (Array.isArray(doc.servers) ? (doc.servers as Raw[]) : []).filter(
    (s) => !/localhost|127\.0\.0\.1/.test(String(s.url))
  );
  const info = rec(doc.info);
  info.summary = PUBLIC_SUMMARY;
  info.description = PUBLIC_DESCRIPTION;

  // Its example belongs to the staff console, which is not published.
  const forbiddenBody = rec(
    rec(rec(rec(rec(rec(doc.components).responses).Forbidden).content)['application/problem+json']).examples
  );
  delete forbiddenBody.enrol_required;

  pruneComponents(doc);
  return scrub(doc) as Raw;
}

/** Throws when the public document still holds something that must stay private. */
export function assertNoLeaks(doc: Raw): void {
  const text = JSON.stringify(doc);
  for (const re of FORBIDDEN_IN_PUBLIC) {
    const m = re.exec(text);
    if (m) {
      const at = Math.max(0, m.index - 80);
      throw new Error(
        `The public spec still contains ${re} near: ${text.slice(at, m.index + 80)}. Hide it in lib/openapi/public.ts.`
      );
    }
  }
}

/** The spec text the site is built from and serves for download. */
export function publicSpecText(fullText: string): string {
  const doc = publicDocument(rec(parseYaml(fullText)));
  assertNoLeaks(doc);
  return stringifyYaml(doc, { lineWidth: 0 });
}

/** Counts of the snapshot before filtering, for the "how much is published" line. */
export function fullOperationCount(fullText: string): number {
  const doc = rec(parseYaml(fullText));
  let n = 0;
  for (const item of Object.values(rec(doc.paths))) for (const m of METHODS) if (rec(item)[m]) n++;
  return n;
}

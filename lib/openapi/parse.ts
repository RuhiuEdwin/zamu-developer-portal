import { parse as parseYaml } from 'yaml';
import {
  HTTP_METHODS,
  type Components,
  type Operation,
  type Param,
  type RawParameter,
  type RawResponse,
  type Realm,
  type RealmGroup,
  type ResponseDoc,
  type Schema,
  type Spec,
  type TagGroup,
  type Example
} from './types';

type Raw = Record<string, unknown>;

/** Order the realms are shown in. Public and shop lead; the internal admin realm is last. */
export const REALM_ORDER: Realm[] = ['public', 'shop', 'auth', 'callbacks', 'system', 'admin'];

const REALM_INFO: Record<Realm, { label: string; blurb: string; internal: boolean }> = {
  public: {
    label: 'Public',
    blurb: 'The booking pages: shops, free times, bookings, reviews. Public key, no signed-in person.',
    internal: false
  },
  shop: {
    label: 'Shop',
    blurb: 'The shop dashboard: bookings, clients, team, money. Shop key plus the signed-in person.',
    internal: false
  },
  auth: { label: 'Sign-in', blurb: 'One-time codes and sessions for the two portals.', internal: false },
  callbacks: {
    label: 'Callbacks',
    blurb: 'Called by payment and messaging providers, not by integrators. No key; verified per operation.',
    internal: false
  },
  system: { label: 'System', blurb: 'Health checks.', internal: false },
  admin: {
    label: 'Admin',
    blurb: 'The Zamu staff console. Internal: not part of the integration surface.',
    internal: true
  }
};

/** The realm of an operation comes from its path prefix, never from its tag. */
export function realmOf(path: string): Realm {
  if (path.startsWith('/v1/public')) return 'public';
  if (path.startsWith('/v1/shops')) return 'shop';
  // The private calendar file is read with the address as the only credential; it belongs with the shop's calendar feed.
  if (path.startsWith('/v1/calendar/')) return 'shop';
  if (path.startsWith('/v1/admin')) return 'admin';
  if (path.startsWith('/v1/auth')) return 'auth';
  if (path.startsWith('/v1/webhooks')) return 'callbacks';
  if (path.startsWith('/v1/health')) return 'system';
  throw new Error(`Cannot place ${path} in a realm`);
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function asRecord(v: unknown): Raw {
  return v && typeof v === 'object' && !Array.isArray(v) ? (v as Raw) : {};
}

/** Follow a local `#/components/...` reference. */
export function resolveRef<T>(root: Raw, ref: string): T {
  if (!ref.startsWith('#/')) throw new Error(`Only local references are supported: ${ref}`);
  let node: unknown = root;
  for (const part of ref.slice(2).split('/')) {
    node = asRecord(node)[part.replace(/~1/g, '/').replace(/~0/g, '~')];
    if (node === undefined) throw new Error(`Unresolved reference ${ref}`);
  }
  return node as T;
}

function examplesOf(
  media: { examples?: Record<string, { summary?: string; value?: unknown }> } | undefined
): Example[] {
  return Object.entries(media?.examples ?? {}).map(([name, e]) => ({ name, summary: e.summary, value: e.value }));
}

function normaliseParam(root: Raw, p: RawParameter): Param {
  const r = p.$ref ? resolveRef<RawParameter>(root, p.$ref) : p;
  return {
    name: r.name ?? '',
    in: (r.in ?? 'query') as Param['in'],
    required: r.in === 'path' ? true : Boolean(r.required),
    description: r.description ?? '',
    schema: r.schema ?? {},
    example: r.example ?? r.schema?.example
  };
}

function normaliseResponse(root: Raw, status: string, r: RawResponse): ResponseDoc {
  const res = r.$ref ? resolveRef<RawResponse>(root, r.$ref) : r;
  const [contentType, media] = Object.entries(res.content ?? {})[0] ?? [];
  return {
    status,
    description: res.description ?? '',
    contentType,
    schema: media?.schema,
    examples: examplesOf(media),
    headers: Object.entries(res.headers ?? {}).map(([name, h]) => ({ name, description: h.description ?? '' }))
  };
}

function securityNames(security: unknown): string[] {
  if (!Array.isArray(security)) return [];
  return security.flatMap((req) => Object.keys(asRecord(req)));
}

/** Parse the OpenAPI document text into a flat, serialisable model. Throws on anything it cannot place, so a spec change that breaks the site fails the build. */
export function parseSpec(text: string): Spec {
  const doc = parseYaml(text) as Raw;
  if (!doc || typeof doc.openapi !== 'string' || !String(doc.openapi).startsWith('3.')) {
    throw new Error('Not an OpenAPI 3 document');
  }
  const info = asRecord(doc.info);
  const rawComponents = asRecord(doc.components);
  const components: Components = {
    schemas: asRecord(rawComponents.schemas) as Record<string, Schema>,
    parameters: asRecord(rawComponents.parameters) as Record<string, RawParameter>,
    responses: asRecord(rawComponents.responses) as Record<string, RawResponse>,
    securitySchemes: asRecord(rawComponents.securitySchemes) as Components['securitySchemes']
  };

  const tagMeta = new Map<string, string>();
  for (const t of Array.isArray(doc.tags) ? (doc.tags as Raw[]) : [])
    tagMeta.set(String(t.name), String(t.description ?? ''));

  const operations: Operation[] = [];
  for (const [path, item] of Object.entries(asRecord(doc.paths))) {
    const pathItem = asRecord(item);
    const shared = (Array.isArray(pathItem.parameters) ? (pathItem.parameters as RawParameter[]) : []).map((p) =>
      normaliseParam(doc, p)
    );
    for (const method of HTTP_METHODS) {
      const op = pathItem[method] as Raw | undefined;
      if (!op) continue;
      const id = String(op.operationId ?? '');
      if (!id) throw new Error(`${method.toUpperCase()} ${path} has no operationId`);
      const tag = String((op.tags as string[] | undefined)?.[0] ?? 'Other');
      const realm = realmOf(path);
      const own = (Array.isArray(op.parameters) ? (op.parameters as RawParameter[]) : []).map((p) =>
        normaliseParam(doc, p)
      );
      const parameters = [...shared.filter((s) => !own.some((o) => o.name === s.name && o.in === s.in)), ...own];

      const rb = asRecord(op.requestBody);
      const [contentType, media] = Object.entries(asRecord(rb.content))[0] ?? [];
      const mediaRec = asRecord(media) as {
        schema?: Schema;
        examples?: Record<string, { summary?: string; value?: unknown }>;
      };

      operations.push({
        id,
        method,
        path,
        summary: String(op.summary ?? id),
        description: String(op.description ?? ''),
        tag,
        tagSlug: slugify(tag),
        realm,
        internal: REALM_INFO[realm].internal,
        parameters,
        body: media
          ? {
              required: Boolean(rb.required),
              contentType: contentType as string,
              schema: mediaRec.schema ?? {},
              examples: examplesOf(mediaRec)
            }
          : undefined,
        responses: Object.entries(asRecord(op.responses)).map(([status, r]) =>
          normaliseResponse(doc, status, r as RawResponse)
        ),
        security: securityNames(op.security),
        permission: String(op['x-permission'] ?? ''),
        audit: String(op['x-audit'] ?? ''),
        tables: Array.isArray(op['x-tables']) ? (op['x-tables'] as string[]) : [],
        idempotent: Boolean(op['x-idempotent']),
        status: String(op['x-status'] ?? 'unknown')
      });
    }
  }

  const ids = new Set<string>();
  for (const o of operations) {
    if (ids.has(o.id)) throw new Error(`Duplicate operationId ${o.id}`);
    ids.add(o.id);
  }

  const tags = groupByTag(operations, tagMeta);
  const realms = groupByRealm(tags);

  const byRealm: Record<string, number> = {};
  const byStatus: Record<string, number> = {};
  for (const o of operations) {
    byRealm[o.realm] = (byRealm[o.realm] ?? 0) + 1;
    byStatus[o.status] = (byStatus[o.status] ?? 0) + 1;
  }

  return {
    title: String(info.title ?? 'API'),
    version: String(info.version ?? ''),
    summary: String(info.summary ?? ''),
    openapi: String(doc.openapi),
    servers: (Array.isArray(doc.servers) ? (doc.servers as Raw[]) : []).map((s) => ({
      url: String(s.url),
      description: String(s.description ?? '')
    })),
    components,
    operations,
    tags,
    realms,
    stats: {
      operations: operations.length,
      byRealm,
      byStatus,
      tags: tags.length,
      schemas: Object.keys(components.schemas).length
    }
  };
}

/** Group operations by their first tag. Tags keep the order the spec declares them; undeclared tags go last. Within a tag, operations keep spec order. */
export function groupByTag(operations: Operation[], tagMeta: Map<string, string>): TagGroup[] {
  const declared = [...tagMeta.keys()];
  const map = new Map<string, Operation[]>();
  for (const o of operations) {
    const list = map.get(o.tag) ?? [];
    list.push(o);
    map.set(o.tag, list);
  }
  const names = [...declared.filter((n) => map.has(n)), ...[...map.keys()].filter((n) => !tagMeta.has(n))];
  return names.map((name) => {
    const ops = map.get(name) as Operation[];
    const realm = ops[0].realm;
    return {
      name,
      slug: slugify(name),
      description: tagMeta.get(name) ?? '',
      realm,
      internal: ops[0].internal,
      operations: ops
    };
  });
}

export function groupByRealm(tags: TagGroup[]): RealmGroup[] {
  return REALM_ORDER.map((realm) => {
    const list = tags.filter((t) => t.realm === realm);
    return { realm, ...REALM_INFO[realm], tags: list, count: list.reduce((n, t) => n + t.operations.length, 0) };
  }).filter((r) => r.tags.length > 0);
}

export function findOperation(spec: Spec, id: string): Operation | undefined {
  return spec.operations.find((o) => o.id === id);
}

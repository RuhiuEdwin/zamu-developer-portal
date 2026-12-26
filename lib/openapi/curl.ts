import { exampleFor } from './example';
import type { Components, Operation, Param, Spec } from './types';

export const KEY_ENV: Record<string, string> = {
  PublicKey: 'ZAMU_PUBLIC_KEY',
  ShopKey: 'ZAMU_SHOP_KEY',
  AdminKey: 'ZAMU_ADMIN_KEY'
};

const SAMPLE_UUID = 'b7d1a6f2-0c75-4b8e-8f44-2a9a1d0b5c01';
const SAMPLE_KEY = 'a3f9c1e2-7b4d-4c8a-9e21-5d6f0b7a1c33';

/** A readable value for a path, query or header parameter. */
export function sampleParam(p: Param, components: Components): string {
  if (p.example !== undefined) return String(p.example);
  const s = p.schema;
  if (s.example !== undefined) return String(s.example);
  if (s.enum?.length) return String(s.enum[0]);
  if (s.default !== undefined) return String(s.default);
  if (s.$ref) {
    const ex = exampleFor(s, components);
    if (ex !== null && typeof ex !== 'object') return String(ex);
  }
  if (p.name.toLowerCase() === 'idempotency-key') return SAMPLE_KEY;
  if (s.format === 'uuid') return SAMPLE_UUID;
  if (s.format === 'date-time') return '2026-10-30T07:41:00Z';
  if (s.pattern?.startsWith('^ZM-')) return 'ZM-4F9QK';
  if (s.pattern?.startsWith('^RV-')) return 'RV-8KQ2M';
  if (s.pattern?.startsWith('^\\d{4}-')) return '2026-10-30';
  if (s.type === 'integer' || s.type === 'number') return String(s.minimum ?? 1);
  return `<${p.name}>`;
}

function shellSingle(text: string): string {
  return `'${text.replace(/'/g, `'\\''`)}'`;
}

export function pathWithParams(op: Operation, components: Components): string {
  let path = op.path;
  for (const p of op.parameters.filter((x) => x.in === 'path'))
    path = path.replace(`{${p.name}}`, encodeURIComponent(sampleParam(p, components)));
  const query = op.parameters
    .filter((x) => x.in === 'query' && x.required)
    .map((p) => `${encodeURIComponent(p.name)}=${encodeURIComponent(sampleParam(p, components))}`);
  return query.length ? `${path}?${query.join('&')}` : path;
}

/** A copy-pasteable curl command. Secrets are environment variables; nothing here is a real key. */
export function curlFor(op: Operation, spec: Pick<Spec, 'components' | 'servers'>, baseUrl?: string): string {
  const base = (baseUrl ?? spec.servers[0]?.url ?? 'https://api.zamu.co.ke').replace(/\/$/, '');
  const url = base + pathWithParams(op, spec.components);
  const lines: string[] = [];
  lines.push(
    op.method === 'get' ? `curl ${shellSingle(url)}` : `curl -X ${op.method.toUpperCase()} ${shellSingle(url)}`
  );

  const scheme = op.security[0];
  if (scheme) lines.push(`-H "Authorization: Bearer $${KEY_ENV[scheme] ?? 'ZAMU_KEY'}"`);
  for (const h of op.parameters.filter((p) => p.in === 'header' && p.required)) {
    const value = h.name === 'X-Zamu-Actor' ? '$ZAMU_ACTOR_ID' : sampleParam(h, spec.components);
    lines.push(`-H "${h.name}: ${value}"`);
  }
  // Every shop call names the person and the session they are on (see Authentication). The spec marks the epoch header
  // optional only because a support session may leave it out, so it is added here.
  if (scheme === 'ShopKey' && !op.parameters.some((p) => p.in === 'header' && p.name === 'X-Zamu-Epoch' && p.required))
    lines.push('-H "X-Zamu-Epoch: $ZAMU_SESSION_EPOCH"');
  if (op.body && op.body.schema.format === 'binary') {
    // A file upload: the picture or document is the whole body, sent as it is.
    lines.push(`-H "Content-Type: ${op.body.contentType}"`);
    const ext =
      op.body.contentType
        .split('/')[1]
        ?.replace('jpeg', 'jpg')
        .replace(/[^a-z0-9].*$/, '') || 'bin';
    lines.push(`--data-binary @${op.body.contentType.startsWith('image/') ? 'logo' : 'file'}.${ext}`);
  } else if (op.body) {
    lines.push(`-H "Content-Type: ${op.body.contentType}"`);
    const body = op.body.examples[0]?.value ?? exampleFor(op.body.schema, spec.components);
    lines.push(`-d ${shellSingle(JSON.stringify(body, null, 2))}`);
  }
  return lines.join(' \\\n  ');
}

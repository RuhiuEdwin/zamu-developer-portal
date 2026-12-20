import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseSpec, realmOf, slugify, resolveRef } from '@/lib/openapi/parse';
import { describeSchema, exampleFor } from '@/lib/openapi/example';
import { curlFor } from '@/lib/openapi/curl';
import { buildSearchIndex, searchIndex } from '@/lib/openapi/search';
import { IN_DEVELOPMENT } from '@/content/in-development';
import { ERRORS, INTERNAL_CODE } from '@/content/errors';

const fixture = `
openapi: 3.1.0
info: { title: T, version: '1' }
servers: [{ url: 'https://api.example.com' }]
tags:
  - { name: 'Public: things', description: Public things }
  - { name: 'Admin: things', description: Admin things }
paths:
  /v1/public/things/{slug}:
    parameters:
      - { name: slug, in: path, required: true, schema: { type: string } }
    get:
      operationId: getThing
      tags: ['Public: things']
      summary: Read a thing
      parameters:
        - $ref: '#/components/parameters/Rid'
      responses:
        '200':
          description: OK
          content: { application/json: { schema: { $ref: '#/components/schemas/Thing' } } }
        '404': { $ref: '#/components/responses/Missing' }
      security: [{ PublicKey: [] }]
      x-permission: public
      x-audit: none
      x-idempotent: false
      x-status: built-ui
  /v1/admin/things:
    post:
      operationId: makeThing
      tags: ['Admin: things']
      summary: Make a thing
      parameters:
        - { $ref: '#/components/parameters/Idem' }
      requestBody:
        required: true
        content:
          application/json:
            schema: { $ref: '#/components/schemas/Thing' }
            examples: { first: { value: { name: Chair, parent: null } } }
      responses: { '201': { description: Created } }
      security: [{ AdminKey: [] }]
      x-permission: things.write
      x-audit: thing.create
      x-idempotent: true
      x-status: planned
components:
  parameters:
    Rid: { name: X-Request-Id, in: header, schema: { type: string } }
    Idem: { name: Idempotency-Key, in: header, required: true, schema: { type: string } }
  responses:
    Missing:
      description: Not found
      content: { application/problem+json: { schema: { type: object, properties: { code: { type: string } } } } }
  schemas:
    Thing:
      type: object
      required: [name]
      properties:
        name: { type: string, maxLength: 20 }
        parent: { oneOf: [{ $ref: '#/components/schemas/Thing' }, { type: 'null' }] }
        kids: { type: array, items: { $ref: '#/components/schemas/Thing' } }
`;

const real = parseSpec(readFileSync(path.join(process.cwd(), 'spec', 'openapi.yaml'), 'utf8'));

describe('parseSpec on a small document', () => {
  const spec = parseSpec(fixture);

  it('reads every operation with its metadata', () => {
    expect(spec.operations.map((o) => o.id)).toEqual(['getThing', 'makeThing']);
    const make = spec.operations[1];
    expect(make).toMatchObject({
      method: 'post',
      permission: 'things.write',
      audit: 'thing.create',
      idempotent: true,
      status: 'planned',
      realm: 'admin',
      internal: true
    });
  });

  it('merges path-level parameters and resolves $ref parameters and responses', () => {
    const get = spec.operations[0];
    expect(get.parameters.map((p) => `${p.in}:${p.name}:${p.required}`)).toEqual([
      'path:slug:true',
      'header:X-Request-Id:false'
    ]);
    expect(get.responses.find((r) => r.status === '404')).toMatchObject({
      description: 'Not found',
      contentType: 'application/problem+json'
    });
  });

  it('groups by tag in declared order and by realm with the admin realm last', () => {
    expect(spec.tags.map((t) => [t.slug, t.operations.length])).toEqual([
      ['public-things', 1],
      ['admin-things', 1]
    ]);
    expect(spec.realms.map((r) => r.realm)).toEqual(['public', 'admin']);
    expect(spec.realms[1].internal).toBe(true);
    expect(spec.realms[0].internal).toBe(false);
  });

  it('rejects non-OpenAPI input and duplicate operation ids', () => {
    expect(() => parseSpec('hello: world')).toThrow(/OpenAPI/);
    const dup = fixture.replace('operationId: makeThing', 'operationId: getThing');
    expect(() => parseSpec(dup)).toThrow(/Duplicate operationId/);
  });

  it('throws on an unresolved reference', () => {
    expect(() => resolveRef({ a: {} }, '#/a/b')).toThrow(/Unresolved/);
  });
});

describe('helpers', () => {
  it('places paths in realms', () => {
    expect(realmOf('/v1/public/shops')).toBe('public');
    expect(realmOf('/v1/shops/{shopId}/clients')).toBe('shop');
    expect(realmOf('/v1/admin/cases')).toBe('admin');
    expect(realmOf('/v1/webhooks/daraja/{token}/stk')).toBe('callbacks');
    expect(() => realmOf('/v2/x')).toThrow();
  });
  it('slugifies tags', () => {
    expect(slugify('Public: booking')).toBe('public-booking');
    expect(slugify('Shop: Front desk')).toBe('shop-front-desk');
  });
});

describe('schemas and examples', () => {
  const spec = parseSpec(fixture);
  it('describes a recursive schema without looping', () => {
    const node = describeSchema({ $ref: '#/components/schemas/Thing' }, spec.components);
    expect(node.children?.map((c) => c.name)).toEqual(['name', 'parent', 'kids']);
    expect(node.children?.[0]).toMatchObject({ required: true, constraints: ['max length 20'] });
    expect(node.children?.[1].type).toBe('one of');
  });
  it('builds an example from a recursive schema', () => {
    const ex = exampleFor({ $ref: '#/components/schemas/Thing' }, spec.components) as Record<string, unknown>;
    expect(ex.name).toBe('string');
    expect(Array.isArray(ex.kids)).toBe(true);
  });
});

describe('curl examples', () => {
  const spec = parseSpec(fixture);
  it('uses an env var for the key, the spec example as the body, and an idempotency key when required', () => {
    const cmd = curlFor(spec.operations[1], spec);
    expect(cmd).toContain("curl -X POST 'https://api.example.com/v1/admin/things'");
    expect(cmd).toContain('Authorization: Bearer $ZAMU_ADMIN_KEY');
    expect(cmd).toContain('Idempotency-Key: ');
    expect(cmd).toContain('"name": "Chair"');
  });
  it('fills path parameters and leaves optional headers out', () => {
    const cmd = curlFor(spec.operations[0], spec);
    expect(cmd).toContain("'https://api.example.com/v1/public/things/%3Cslug%3E'");
    expect(cmd).not.toContain('X-Request-Id');
    expect(cmd).toContain('$ZAMU_PUBLIC_KEY');
  });
});

describe('response headers', () => {
  it('keeps the export headers the spec lists, and the Retry-After on a 429', () => {
    const op = real.operations.find((o) => o.id === 'exportBookings')!;
    const names = op.responses.find((r) => r.status === '200')!.headers.map((h) => h.name);
    expect(names).toEqual(['Content-Disposition', 'X-Zamu-Rows', 'X-Zamu-Range-Limited']);
    expect(op.responses.find((r) => r.status === '429')!.headers.map((h) => h.name)).toContain('Retry-After');
  });
});

describe('curl for a file upload', () => {
  it('sends the file as it is, not as JSON', () => {
    const op = real.operations.find((o) => o.id === 'uploadShopLogo')!;
    const cmd = curlFor(op, real);
    expect(cmd).toContain('-X PUT');
    expect(cmd).toContain('Content-Type: image/png');
    expect(cmd).toContain('--data-binary @logo.png');
    expect(cmd).not.toContain('-d ');
  });
  it('leaves the key off the public logo image', () => {
    const op = real.operations.find((o) => o.id === 'getPublicShopLogo')!;
    expect(curlFor(op, real)).not.toContain('Authorization');
  });
});

describe('search', () => {
  const index = buildSearchIndex(real, [
    { title: 'Authentication', href: '/authentication', group: 'Start', keywords: 'api keys' }
  ]);
  it('finds an operation by id, path words and summary', () => {
    expect(searchIndex(index, 'createPublicBooking')[0].href).toBe('/reference/public-booking#createPublicBooking');
    expect(searchIndex(index, 'public slots')[0].detail).toBe('GET /v1/public/shops/{slug}/slots');
    expect(searchIndex(index, 'cancel reschedule').some((e) => e.id === 'updatePublicBooking')).toBe(true);
    expect(searchIndex(index, 'cancel or reschedule')[0].id).toBe('updatePublicBooking');
  });
  it('requires every word and returns nothing for empty or unknown queries', () => {
    expect(searchIndex(index, '')).toEqual([]);
    expect(searchIndex(index, 'zzzznotathing')).toEqual([]);
  });
  it('ranks public results above internal ones and finds doc pages', () => {
    expect(searchIndex(index, 'api keys')[0].kind).toBe('page');
    const mk = (group: string, id: string) => ({
      kind: 'operation' as const,
      title: 'List refunds',
      detail: 'GET /x',
      href: '/x',
      group,
      id,
      haystack: 'list refunds'
    });
    const tie = [mk('Admin: Refunds (internal)', 'a'), mk('Shop: Money', 'b')];
    expect(searchIndex(tie, 'refunds').map((e) => e.id)).toEqual(['b', 'a']);
  });
});

describe('the real spec snapshot', () => {
  it('has the documented operation counts', () => {
    expect(real.stats.operations).toBe(162);
    expect(real.stats.byStatus).toEqual({ 'built-ui': 162 });
    expect(real.stats.byRealm).toEqual({ public: 10, shop: 66, auth: 6, callbacks: 7, system: 2, admin: 71 });
  });
  it('puts every tag in exactly one realm and every operation in its tag group', () => {
    for (const t of real.tags) expect(new Set(t.operations.map((o) => o.realm)).size).toBe(1);
    expect(real.tags.reduce((n, t) => n + t.operations.length, 0)).toBe(real.stats.operations);
    expect(real.tags).toHaveLength(25);
  });
  it('marks every admin operation internal and nothing else', () => {
    expect(real.operations.filter((o) => o.internal).every((o) => o.realm === 'admin')).toBe(true);
    expect(real.operations.filter((o) => o.realm === 'admin').every((o) => o.internal)).toBe(true);
  });
  it('gives every operation a permission, an audit action, a unique slug-able tag and a curl example', () => {
    for (const o of real.operations) {
      expect(o.permission, o.id).not.toBe('');
      expect(o.audit, o.id).not.toBe('');
      expect(curlFor(o, real), o.id).toContain('curl');
    }
  });
  it('requires a key for every non-callback operation and none for callbacks, health and the public logo image', () => {
    // An image tag cannot send a header, so the public logo is the one keyless operation outside callbacks and health.
    const keyless = new Set(['getPublicShopLogo']);
    for (const o of real.operations) {
      if (o.realm === 'callbacks' || o.realm === 'system' || keyless.has(o.id)) expect(o.security, o.id).toEqual([]);
      else expect(o.security.length, o.id).toBeGreaterThan(0);
    }
  });
  it('only marks operations in development that exist in the spec', () => {
    for (const id of Object.keys(IN_DEVELOPMENT))
      expect(
        real.operations.some((o) => o.id === id),
        id
      ).toBe(true);
  });
  it('documents every error code the Problem schema lists', () => {
    const codes = real.components.schemas.Problem.properties?.code.enum as string[];
    const documented = new Set(ERRORS.map((e) => e.code));
    for (const c of codes) expect(documented.has(c), c).toBe(true);
    expect(codes).not.toContain(INTERNAL_CODE);
  });
  it('builds a search index entry per operation', () => {
    expect(buildSearchIndex(real)).toHaveLength(162);
  });
});

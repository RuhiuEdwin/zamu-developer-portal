import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseSpec, realmOf, slugify, resolveRef } from '@/lib/openapi/parse';
import { describeSchema, exampleFor } from '@/lib/openapi/example';
import { curlFor } from '@/lib/openapi/curl';
import { buildSearchIndex, searchIndex } from '@/lib/openapi/search';
import { HIDDEN_TAGS, assertNoLeaks, fullOperationCount, publicDocument, publicSpecText } from '@/lib/openapi/public';
import { parse as parseYaml } from 'yaml';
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

const fullText = readFileSync(path.join(process.cwd(), 'spec', 'openapi.yaml'), 'utf8');
// What the site shows and serves is the public cut of the snapshot.
const real = parseSpec(publicSpecText(fullText));
const full = parseSpec(fullText);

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
    expect(realmOf('/v1/calendar/{file}')).toBe('shop');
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
  it('sends the session epoch on shop calls and not on public ones', () => {
    const shop = real.operations.find((o) => o.id === 'listBookingSeries')!;
    expect(curlFor(shop, real)).toContain('X-Zamu-Epoch: $ZAMU_SESSION_EPOCH');
    expect(
      curlFor(
        real.operations.find((o) => o.id === 'getPublicShop')!,
        real
      )
    ).not.toContain('X-Zamu-Epoch');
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

describe('the public cut of the spec snapshot', () => {
  it('counts the whole API and what is published', () => {
    expect(fullOperationCount(fullText)).toBeGreaterThanOrEqual(233);
    expect(full.stats.operations).toBe(fullOperationCount(fullText));
  });
  it('publishes no admin and no callback operations, and only known realms', () => {
    expect(real.operations.some((o) => o.realm === 'admin' || o.realm === 'callbacks')).toBe(false);
    expect(real.operations.every((o) => ['public', 'shop', 'auth', 'system'].includes(o.realm))).toBe(true);
    const hiddenTagged = full.operations.filter(
      (o) => HIDDEN_TAGS.includes(o.tag) && o.realm !== 'admin' && o.realm !== 'callbacks'
    ).length;
    expect(hiddenTagged).toBeGreaterThan(0);
    expect(real.stats.operations).toBe(
      full.stats.operations - (full.stats.byRealm.admin ?? 0) - (full.stats.byRealm.callbacks ?? 0) - hiddenTagged
    );
    expect(real.operations.some((o) => HIDDEN_TAGS.includes(o.tag))).toBe(false);
  });
  it('keeps the new feature groups and the calendar file together', () => {
    const names = real.tags.map((t) => t.name);
    for (const n of [
      'Shop: Recurring bookings',
      'Shop: Packages',
      'Shop: Templates',
      'Shop: WhatsApp booking',
      'Shop: Calendar'
    ])
      expect(names, n).toContain(n);
    const feed = real.operations.find((o) => o.id === 'getCalendarFeedFile')!;
    expect(feed.tag).toBe('Shop: Calendar');
    expect(feed.realm).toBe('shop');
  });
  it('leaves nothing private in the text it serves', () => {
    const text = publicSpecText(fullText);
    expect(text).not.toMatch(/\/v1\/admin|AdminKey|CALLBACK_PATH_TOKEN|DARAJA_CALLBACK_SECRET|WHATSAPP_WEBHOOK_SECRET/);
    expect(text).not.toMatch(/impersonat|X-Zamu-Imp/i);
    expect(text).not.toMatch(/localhost/);
    const doc = parseYaml(text) as {
      webhooks?: unknown;
      tags: { name: string }[];
      components: { securitySchemes: object };
    };
    expect(doc.webhooks).toBeUndefined();
    expect(doc.tags.some((t) => /^Admin:|^Webhooks$/.test(t.name))).toBe(false);
    expect(Object.keys(doc.components.securitySchemes)).toEqual(['PublicKey', 'ShopKey']);
  });
  it('drops components only the hidden operations used, and none that are still used', () => {
    const doc = parseYaml(publicSpecText(fullText)) as { components: { schemas: Record<string, unknown> } };
    const raw = parseYaml(fullText) as { components: { schemas: Record<string, unknown> } };
    expect(Object.keys(doc.components.schemas).length).toBeLessThan(Object.keys(raw.components.schemas).length);
    // Every reference in the public text resolves (parseSpec resolves parameters and responses; schemas are checked here).
    const refs = [...publicSpecText(fullText).matchAll(/#\/components\/schemas\/([A-Za-z0-9_]+)/g)].map((m) => m[1]);
    for (const r of refs) expect(doc.components.schemas[r], r).toBeDefined();
  });
  it('does not change the document it is given', () => {
    const raw = parseYaml(fullText) as Record<string, unknown>;
    const before = JSON.stringify(raw);
    publicDocument(raw);
    expect(JSON.stringify(raw)).toBe(before);
  });
  it('stops the build when something private is left in', () => {
    expect(() => assertNoLeaks({ paths: { '/x': { description: 'see /v1/admin/shops' } } })).toThrow(/still contains/);
    expect(() => assertNoLeaks({ paths: { '/x': { description: 'fine' } } })).not.toThrow();
  });
});

describe('the real spec snapshot', () => {
  it('has the counts the site shows', () => {
    // Lower bounds, so a sync that adds operations does not break the suite; the sums must always agree.
    expect(real.stats.operations).toBeGreaterThanOrEqual(130);
    expect(Object.values(real.stats.byStatus).reduce((a, b) => a + b, 0)).toBe(real.stats.operations);
    expect(Object.keys(real.stats.byStatus).sort()).toEqual(['built-ui', 'planned']);
    expect(Object.keys(real.stats.byRealm).sort()).toEqual(['auth', 'public', 'shop', 'system']);
    expect(real.stats.byRealm.public).toBeGreaterThanOrEqual(16);
  });
  it('puts every tag in exactly one realm and every operation in its tag group', () => {
    for (const t of real.tags) expect(new Set(t.operations.map((o) => o.realm)).size).toBe(1);
    expect(real.tags.reduce((n, t) => n + t.operations.length, 0)).toBe(real.stats.operations);
    expect(real.tags.length).toBeGreaterThanOrEqual(17);
  });
  it('gives every operation a permission, an audit action, a unique slug-able tag and a curl example', () => {
    for (const o of real.operations) {
      expect(o.permission, o.id).not.toBe('');
      expect(o.audit, o.id).not.toBe('');
      expect(curlFor(o, real), o.id).toContain('curl');
    }
  });
  it('requires a key for every operation except health, the public logo image and the calendar file', () => {
    // An image tag cannot send a header, and a calendar app cannot either: the address is the credential.
    const keyless = new Set(['getPublicShopLogo', 'getCalendarFeedFile']);
    for (const o of real.operations) {
      if (o.realm === 'system' || keyless.has(o.id)) expect(o.security, o.id).toEqual([]);
      else expect(o.security.length, o.id).toBeGreaterThan(0);
    }
  });
  it('only marks operations in development that are published', () => {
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
    expect(buildSearchIndex(real)).toHaveLength(real.stats.operations);
  });
  it('pages every shop list, including packages, client packages and templates', () => {
    for (const id of ['listPackages', 'listClientPackages', 'listTemplates']) {
      const names = real.operations.find((o) => o.id === id)!.parameters.map((p) => p.name);
      expect(names, id).toEqual(expect.arrayContaining(['limit', 'cursor']));
    }
  });
  it('lets a client reschedule against their own booking, and names the client export file', () => {
    for (const id of ['getPublicSlots', 'getPublicAvailability'])
      expect(
        real.operations.find((o) => o.id === id)!.parameters.map((p) => p.name),
        id
      ).toContain('rescheduleRef');
    const exp = real.operations.find((o) => o.id === 'exportClientData')!;
    expect(exp.responses.find((r) => r.status === '200')!.headers.map((h) => h.name)).toContain('Content-Disposition');
  });
  it('carries the shop status on the shop and the snapshot', () => {
    const shop = real.components.schemas.ShopSelf;
    expect(shop.properties?.status.enum).toEqual(['pending', 'trial', 'active', 'suspended']);
    expect(shop.required).toContain('status');
  });
  it('scrubs support-session wording at build time and fails the build if any survives', () => {
    const text = publicSpecText(fullText);
    expect(text).not.toMatch(/support access|support[ -]sessions?/i);
    const audit = real.operations.find((o) => o.id === 'listShopAudit')!;
    expect(audit.description ?? '').toContain('Ids only, no client details.');
    expect(() => assertNoLeaks({ info: { description: 'see the Support access page' } })).toThrow(/Support access/i);
    expect(() => assertNoLeaks({ info: { description: 'Not available in a support session.' } })).toThrow();
  });
  it('keeps enrol_required in the Problem code enum but out of the shop 403 text', () => {
    const text = publicSpecText(fullText);
    expect(text).toMatch(/- enrol_required/);
    expect(text).not.toMatch(/enrolment window|On an admin operation|Set up your authenticator/);
  });
  it('keeps the guides to the published cut: hidden things stay out of the text', () => {
    const text = publicSpecText(fullText);
    expect(text).not.toMatch(/X-Zamu-Forward-Secret|CLIENT_IP_FORWARD_SECRETS|X-Zamu-Client-IP/i);
    expect(real.tags.some((t) => /support access/i.test(t.name))).toBe(false);
  });
});

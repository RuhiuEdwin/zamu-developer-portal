import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { CHANGELOG } from '@/content/changelog';
import { DOC_PAGES } from '@/lib/nav';

const root = process.cwd();

function pagesUnder(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name);
    return statSync(full).isDirectory() ? pagesUnder(full) : [full];
  });
}

describe('docs pages', () => {
  it('has a page file for every entry in the search and navigation list', () => {
    for (const p of DOC_PAGES) {
      const file = p.href === '/' ? 'app/page.tsx' : `app${p.href}/page.tsx`;
      expect(existsSync(path.join(root, file)), p.href).toBe(true);
    }
  });

  it('states the plan terms the owner decided', () => {
    const plans = readFileSync(path.join(root, 'app/plans/page.tsx'), 'utf8');
    for (const text of ['Free', 'KSh 1,500 a month', 'KSh 4,000 a month', '1.5%', '1.2%'])
      expect(plans).toContain(text);
  });

  it('names no support session or support access page in any page or content file', () => {
    const files = [...pagesUnder(path.join(root, 'app')), ...pagesUnder(path.join(root, 'content'))].filter((f) =>
      /\.(tsx?|json)$/.test(f)
    );
    for (const f of files) expect(readFileSync(f, 'utf8'), f).not.toMatch(/support access|support[ -]sessions?/i);
  });

  it('publishes no staff-console path or callback secret name in any page or content file', () => {
    const files = [...pagesUnder(path.join(root, 'app')), ...pagesUnder(path.join(root, 'content'))].filter((f) =>
      /\.(tsx?|json)$/.test(f)
    );
    for (const f of files) {
      const text = readFileSync(f, 'utf8');
      expect(text, f).not.toMatch(
        /\/v1\/admin|CALLBACK_PATH_TOKEN|DARAJA_CALLBACK_SECRET|WHATSAPP_WEBHOOK_SECRET|X-Zamu-Forward-Secret|CLIENT_IP_FORWARD_SECRETS|X-Zamu-Client-IP/
      );
    }
  });
});

describe('changelog', () => {
  it('is newest first and never dated after today', () => {
    const dates = CHANGELOG.map((e) => e.date);
    expect([...dates].sort().reverse()).toEqual(dates);
    expect(dates[0] <= '2026-12-26').toBe(true);
  });
  it('covers the batches since 20 December', () => {
    const titles = CHANGELOG.map((e) => e.title).join(' | ');
    for (const t of ['Batch A', 'Batch B', 'Per-person prices', 'Fixes to packages']) expect(titles).toContain(t);
  });
});

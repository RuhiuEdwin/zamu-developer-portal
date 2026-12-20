import type { Spec } from './types';

export type SearchEntry = {
  kind: 'operation' | 'page';
  title: string;
  detail: string;
  href: string;
  group: string;
  /** Lower-cased text the query is matched against. */
  haystack: string;
  /** Extra weight for exact identifiers. */
  id?: string;
};

export type PageEntry = { title: string; href: string; group: string; keywords?: string };

export function buildSearchIndex(spec: Spec, pages: PageEntry[] = []): SearchEntry[] {
  const ops: SearchEntry[] = spec.operations.map((o) => ({
    kind: 'operation',
    title: o.summary,
    detail: `${o.method.toUpperCase()} ${o.path}`,
    href: `/reference/${o.tagSlug}#${o.id}`,
    group: o.internal ? `${o.tag} (internal)` : o.tag,
    id: o.id,
    haystack: [o.id, o.method, o.path, o.summary, o.tag, o.permission, o.audit, o.internal ? 'internal admin' : '']
      .join(' ')
      .toLowerCase()
  }));
  const docs: SearchEntry[] = pages.map((p) => ({
    kind: 'page',
    title: p.title,
    detail: p.href,
    href: p.href,
    group: p.group,
    haystack: `${p.title} ${p.group} ${p.keywords ?? ''}`.toLowerCase()
  }));
  return [...docs, ...ops];
}

function tokens(q: string): string[] {
  return q
    .toLowerCase()
    .split(/[\s/]+/)
    .filter(Boolean);
}

/** Every word must appear. Identifier and title matches rank above path and tag matches; public and shop rank above internal. */
export function searchIndex(index: SearchEntry[], query: string, limit = 12): SearchEntry[] {
  const words = tokens(query);
  if (!words.length) return [];
  const scored: { e: SearchEntry; score: number; i: number }[] = [];
  index.forEach((e, i) => {
    let score = 0;
    for (const w of words) {
      if (!e.haystack.includes(w)) return;
      const id = e.id?.toLowerCase();
      if (id === w) score += 50;
      else if (id?.startsWith(w)) score += 6;
      if (e.title.toLowerCase().includes(w)) score += 10;
      if (e.title.toLowerCase().startsWith(w)) score += 5;
      if (e.detail.toLowerCase().includes(w)) score += 3;
      score += 1;
    }
    if (e.kind === 'page') score += 4;
    if (e.group.startsWith('Public')) score += 2;
    score -= e.title.length * 0.05; // among equal matches, the shorter title is usually the better answer
    if (e.group.endsWith('(internal)')) score -= 2;
    scored.push({ e, score, i });
  });
  return scored
    .sort((a, b) => b.score - a.score || a.i - b.i)
    .slice(0, limit)
    .map((s) => s.e);
}

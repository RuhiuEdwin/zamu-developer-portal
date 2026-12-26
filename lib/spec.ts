import { readFileSync } from 'node:fs';
import path from 'node:path';
import { parseSpec } from './openapi/parse';
import { fullOperationCount, publicSpecText } from './openapi/public';
import type { Spec } from './openapi/types';

type Loaded = { spec: Spec; text: string; total: number };
let cached: Loaded | undefined;

function load(): Loaded {
  if (!cached) {
    // spec/openapi.yaml is the whole API, copied by `npm run spec:sync`. Everything the site shows or serves is the
    // public cut of it, made here on every build.
    const full = readFileSync(path.join(process.cwd(), 'spec', 'openapi.yaml'), 'utf8');
    const text = publicSpecText(full);
    cached = { spec: parseSpec(text), text, total: fullOperationCount(full) };
  }
  return cached;
}

/** The public spec, parsed once per build process. */
export function getSpec(): Spec {
  return load().spec;
}

/** The public spec as YAML, for the download. */
export function getSpecText(): string {
  return load().text;
}

/** How many operations the whole API has, and how many of them this site documents. */
export function getSpecCounts(): { total: number; published: number; hidden: number } {
  const { spec, total } = load();
  return { total, published: spec.stats.operations, hidden: total - spec.stats.operations };
}

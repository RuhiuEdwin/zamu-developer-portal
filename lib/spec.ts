import { readFileSync } from 'node:fs';
import path from 'node:path';
import { parseSpec } from './openapi/parse';
import type { Spec } from './openapi/types';

let cached: Spec | undefined;

/** Parsed once per build process. `spec/openapi.yaml` is a snapshot of the API's spec; `npm run spec:sync` refreshes it. */
export function getSpec(): Spec {
  if (!cached) {
    cached = parseSpec(readFileSync(path.join(process.cwd(), 'spec', 'openapi.yaml'), 'utf8'));
  }
  return cached;
}

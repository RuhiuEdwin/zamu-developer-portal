import { DOC_PAGES } from '@/lib/nav';
import { buildSearchIndex } from '@/lib/openapi/search';
import { getSpec } from '@/lib/spec';

export const dynamic = 'force-static';

export function GET() {
  return Response.json(buildSearchIndex(getSpec(), DOC_PAGES));
}

import type { MetadataRoute } from 'next';
import { DOC_PAGES } from '@/lib/nav';
import { SITE } from '@/lib/site';
import { getSpec } from '@/lib/spec';

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = [...DOC_PAGES.map((p) => p.href), '/guides', ...getSpec().tags.map((t) => `/reference/${t.slug}`)];
  return [...new Set(pages)].map((href) => ({ url: `${SITE.url}${href}` }));
}

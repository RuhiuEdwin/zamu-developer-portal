import type { PageEntry } from './openapi/search';
import type { Realm, Spec } from './openapi/types';

export type NavLinkItem = { label: string; href: string; count?: number };
export type NavGroup = { title?: string; items: NavLinkItem[]; internal?: boolean };
export type NavSection = { title: string; groups: NavGroup[]; collapsible?: boolean; internal?: boolean };

export const DOC_PAGES: PageEntry[] = [
  { title: 'Overview', href: '/', group: 'Start', keywords: 'introduction base url versioning pagination conventions' },
  {
    title: 'Authentication',
    href: '/authentication',
    group: 'Start',
    keywords: 'api keys bearer actor X-Zamu-Actor idempotency errors rate limits 429 problem+json'
  },
  { title: 'Realms', href: '/realms', group: 'Start', keywords: 'public shop admin namespaces audiences' },
  {
    title: 'Take a booking from your own site',
    href: '/guides/take-a-booking',
    group: 'Guides',
    keywords: 'slots create booking slot_taken'
  },
  {
    title: 'Receive M-Pesa payment status',
    href: '/guides/mpesa-payment-status',
    group: 'Guides',
    keywords: 'deposit stk push tefo payment awaiting paid'
  },
  {
    title: 'Export your data as CSV',
    href: '/guides/export-your-data',
    group: 'Guides',
    keywords: 'csv spreadsheet bookings clients payouts export X-Zamu-Range-Limited Retry-After plan limit 402'
  },
  {
    title: 'Upload a logo',
    href: '/guides/upload-a-logo',
    group: 'Guides',
    keywords: 'logo image png jpeg brand upload 400 KB svg webp'
  },
  { title: 'Webhooks', href: '/guides/webhooks', group: 'Guides', keywords: 'callbacks planned daraja' },
  { title: 'API reference', href: '/reference', group: 'Reference', keywords: 'openapi operations' },
  { title: 'Changelog', href: '/changelog', group: 'Reference', keywords: 'release notes history' }
];

const GUIDES: NavLinkItem[] = DOC_PAGES.filter((p) => p.group === 'Guides').map((p) => ({
  label: p.title,
  href: p.href
}));

export const REALM_TITLE: Record<Realm, string> = {
  public: 'Public',
  shop: 'Shop',
  auth: 'Sign-in',
  callbacks: 'Callbacks',
  system: 'System',
  admin: 'Admin (internal)'
};

/** "Shop: Front desk" becomes "Front desk"; "Public: booking" becomes "Booking". */
export function tagLabel(name: string): string {
  const rest = name.replace(/^[A-Za-z]+: /, '');
  return rest.charAt(0).toUpperCase() + rest.slice(1);
}

export function buildNav(spec: Spec): NavSection[] {
  const refGroups: NavGroup[] = [
    { items: [{ label: 'All operations', href: '/reference', count: spec.stats.operations }] }
  ];
  for (const r of spec.realms) {
    refGroups.push({
      title: REALM_TITLE[r.realm],
      internal: r.internal,
      items: r.tags.map((t) => ({
        label: tagLabel(t.name),
        href: `/reference/${t.slug}`,
        count: t.operations.length
      }))
    });
  }
  const open = refGroups.filter((g) => !g.internal);
  const internal = refGroups.filter((g) => g.internal);
  return [
    {
      title: 'Start',
      groups: [
        {
          items: [
            { label: 'Overview', href: '/' },
            { label: 'Authentication', href: '/authentication' },
            { label: 'Realms', href: '/realms' }
          ]
        }
      ]
    },
    { title: 'Guides', groups: [{ items: GUIDES }] },
    { title: 'API reference', groups: open },
    { title: 'Internal: admin console', groups: internal, collapsible: true, internal: true },
    { title: 'More', groups: [{ items: [{ label: 'Changelog', href: '/changelog' }] }] }
  ].filter((s) => s.groups.length > 0);
}

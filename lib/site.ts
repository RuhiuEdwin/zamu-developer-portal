export const SITE = {
  name: 'Zamu developers',
  // Set NEXT_PUBLIC_SITE_URL once the site has an address; until then links are built for local use.
  url: (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, ''),
  lang: 'en',
  locale: 'en_KE',
  description: 'Guides and API reference for the Zamu API: booking pages, shop dashboard and M-Pesa payment status.'
};

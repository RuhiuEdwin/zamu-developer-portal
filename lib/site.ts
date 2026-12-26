// Where key requests go. Empty until NEXT_PUBLIC_CONTACT_EMAIL is set on the deployment: the request-access page then
// says so instead of showing an address. A value that is not a plain email address counts as unset.
const rawContact = (process.env.NEXT_PUBLIC_CONTACT_EMAIL || '').trim();
const contactEmail = /^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']+$/.test(rawContact) ? rawContact : '';

export const SITE = {
  name: 'Zamu developers',
  // Set NEXT_PUBLIC_SITE_URL once the site has an address; until then links are built for local use.
  url: (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, ''),
  lang: 'en',
  locale: 'en_KE',
  description: 'Guides and API reference for the Zamu API: booking pages, shop dashboard and M-Pesa payment status.',
  contactEmail
};

// Seeded by hand from the git log of zamu-backend (30 commits, 31 Oct to 13 Nov 2026). No author names.
// Entries from 20 Dec 2026 are written from the refreshed spec, not the git log: the API changes were not yet committed.
// Add new entries at the top. Keep to what the API does, in plain words.

export type ChangelogEntry = { date: string; title: string; summary: string; items: string[] };

export const CHANGELOG: ChangelogEntry[] = [
  {
    date: '2026-12-20',
    title: 'Opening hours, logo, CSV exports and verification documents',
    summary: 'The API now has 162 operations: twelve added and two planned ones removed.',
    items: [
      'Opening hours: getOpeningHours and saveOpeningHours set which days a shop opens and when (owner only). resetMemberHours gives a person back the shop week. Bookings on a closed day or outside hours are refused with 422.',
      'Review reports: a visitor can report a review on a shop page (reportPublicReview), limited to 10 an hour per address. Nothing about the reporter is kept.',
      'Logo: uploadShopLogo takes a PNG or JPEG of 400 KB or less as the request body, and getPublicShopLogo serves it without a key. SVG and WebP are refused.',
      'CSV exports: exportBookings, exportClients and exportPayouts. Bookings can come back with X-Zamu-Range-Limited when the plan cuts the range. 10 a minute per person, with Retry-After on 429.',
      'Plan limits: a new 402 payment_required carries plan and upgrade_to when the shop plan does not include a feature, such as exporting clients or payouts on Starter. The M-Pesa 402 is unchanged.',
      'Verification: getShopVerification shows where a shop stands, and uploadVerificationDocument sends one of the four documents (PDF, PNG or JPEG, 5 MB or less). These replace the planned submitVerification and createVerificationUpload, which were never live.',
      'Admin (internal): reviewVerificationDocument marks a document ok, unreadable or not matching, and getVerificationDocumentUrl can now answer 503 setup_required while file storage is not connected.',
      'Booking limits: one phone number may book six times an hour and one address 120 times an hour. The earlier note that the spec and the guide disagreed is removed.'
    ]
  },
  {
    date: '2026-11-13',
    title: 'Shop sign-up',
    summary: 'A new shop can now ask to join Zamu through the API.',
    items: [
      'Added the public shop sign-up endpoint (signUpShop) and its confirmation step (confirmShopSignup).',
      'Sign-up proves the phone first: nothing is created until the one-time code is confirmed.',
      'The limit on sign-in codes per address was raised to 60 an hour.'
    ]
  },
  {
    date: '2026-11-12',
    title: 'Staging tooling',
    summary: 'The API can now be put on a staging server and backed up with scripts.',
    items: ['Added staging deploy and backup scripts, and an end-to-end test that runs against a live server.']
  },
  {
    date: '2026-11-10',
    title: 'Refunds, plans and tidy-up',
    summary: 'Deposit refunds cover more cases, and reports say what was refunded or kept.',
    items: [
      'Deposits are refunded when the shop cancels.',
      'Reports now show refunded and forfeited deposits. Seats are counted from team members.',
      'Whole-shilling M-Pesa amounts are recorded as given. All plans are returned from the plans list.',
      'A shop can opt in to showing a phone number on its booking page.',
      'Support sessions: each hand-off link has its own id. Suspended shops cannot sign in. Unmatched payments stay visible until handled.',
      'A local development hook settles a sent refund the way the provider callback would. It is for local work only.',
      'Added a demo seed and removed dead code.'
    ]
  },
  {
    date: '2026-11-09',
    title: 'Deposits follow verification',
    summary: 'Deposits switch off when a verified shop fails its re-check.',
    items: ['If a verified shop is re-checked and the result is rejected or needs more, its deposits are switched off.']
  },
  {
    date: '2026-11-08',
    title: 'Refund on early cancellation',
    summary: 'A client who cancels in time now starts a refund.',
    items: ["Cancelling outside the shop's cancellation window starts a refund of the deposit."]
  },
  {
    date: '2026-11-06',
    title: 'Plans, limits, files and exports',
    summary: 'Plans and the payment fee were settled and built into the API.',
    items: [
      'Plans, limits and the payment fee (decisions D49 to D55).',
      'File storage on DigitalOcean Spaces, and a shop export.',
      'A whatsapp_reminders feature flag.',
      'Backup and data-protection documents, and sign-in timing changes.',
      'Payments are planned through Tefo and messages through Senami. Until their API documents arrive, both stay as simulations.'
    ]
  },
  {
    date: '2026-11-05',
    title: 'Portals wired further',
    summary: 'The dashboards read counted figures from the API instead of fixed text.',
    items: [
      'Reports and overview figures are counted by the API.',
      'Added the reports and overview endpoints, and the Zamu statements tab.'
    ]
  },
  {
    date: '2026-11-02',
    title: 'Phase 8: hardening',
    summary: 'Security headers, client erasure and launch checks.',
    items: [
      'Security headers, client data erasure, and a refusal to start with a weak callback token.',
      'Launch checklist with results, a load test and a restore drill.',
      'Dependency update (zod 4.6.7).'
    ]
  },
  {
    date: '2026-11-01',
    title: 'Phases 6 and 7: platform money, messaging and jobs',
    summary: 'Fees, settlements and the message pipeline.',
    items: [
      'Platform money: fees, weekly settlement runs, approvals, statements and partner commissions.',
      'Messaging: an outbox and dispatcher, delivery with an SMS fallback, delivery reports, reminders and review requests.',
      'A job runner, with the weekly run and commissions on a schedule.'
    ]
  },
  {
    date: '2026-10-31',
    title: 'Phases 0 to 5: from design to a working API',
    summary: 'The API was built in one push, from foundations to the admin console.',
    items: [
      'Backend design pack: schema, API spec, security model, feature list and an agent guide.',
      'Foundations and sign-in: one-time codes, session revoke, a staff network allowlist, authenticator support and key rotation. Both portals sign in through the API.',
      'Shop data: settings, brand, team, services, blocked time, clients and the dashboard snapshot.',
      'The booking engine: free times, bookings, the walk-in line and the public realm.',
      'Money behind a provider-neutral port, with a placeholder until a provider is connected.',
      'The admin console API: shops, partners, staff, cases, payments, refunds, verification, flags, audit and support sessions. Consent preview for support access.'
    ]
  }
];

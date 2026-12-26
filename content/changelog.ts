// Seeded by hand from the git log of zamu-backend (30 commits, 31 Oct to 13 Nov 2026). No author names.
// Entries from 20 Dec 2026 are written from the refreshed spec and the API's decision log, not the git log: the API
// repository has no commits for them. Their dates are the days the API's migrations and tests for each batch were
// written (22 Dec for batches A and B, 26 Dec for wave A). Only what an outside builder can see is listed; changes to
// the staff console and the provider callbacks are left out because those routes are not published here.
// Add new entries at the top. Keep to what the API does, in plain words.

export type ChangelogEntry = { date: string; title: string; summary: string; items: string[] };

export const CHANGELOG: ChangelogEntry[] = [
  {
    date: '2026-12-26',
    title: 'getShopFeatures is served, a problem code for staff sign-in, and a note on unmatched payments',
    summary: 'Fixes from the third live run (decisions D104 and D105). No new operations.',
    items: [
      "getShopFeatures (GET /v1/shops/{shopId}/features) is now really served. It was in the spec but answered 404, so a dashboard read every feature as on. It answers { key: boolean } for every flag, for any signed-in member of the shop whatever their role: the shop's override if it has one, otherwise the flag's switch and rollout. A flag that has not been made is absent from the map; treat an absent key as on. The booking app's key is refused.",
      'Problem.code has a new value, enrol_required, on a 403 answered only to Zamu staff who have not yet set up an authenticator. The staff console is not published here, so no operation in this reference answers it. It has the same status as forbidden, so a client that checks only 403 behaves as before. See Errors.'
    ]
  },
  {
    date: '2026-12-26',
    title: 'Paging on every list, empty JSON bodies, shop status and rescheduling your own slot',
    summary: 'Fixes from the second live run (decisions D97 to D103). No new operations.',
    items: [
      'listPackages, listClientPackages and listTemplates now take limit and cursor and answer a page with next_cursor, like every other list. A limit under 1 or over 200 is brought into range, never refused. Read the whole list by following next_cursor until it is null.',
      'An empty (or blank) body sent with Content-Type: application/json is read as {}. Decline and leave on the waitlist work from a client that always sets that header. A body with content is parsed as before, and an operation with required fields still answers 422.',
      'exportClientData answers with Content-Disposition: attachment; filename="zamu-client-<first 8 characters of the client id>.json". The name carries no name or phone number.',
      "getShop and the shop in getSnapshot carry status: pending (waiting for approval; the public page answers 404), trial, active or suspended (the shop's people cannot sign in). The public page still gives the same 404 for a pending shop as for an unknown one.",
      "getPublicSlots and getPublicAvailability take rescheduleRef, the reference of the client's own booking. That booking is left out of the busy times, so its current time is offered again. An unknown, malformed, cancelled or other-shop reference changes nothing and is not an error.",
      'A paid, confirmed booking that a client moves goes back to pending for the shop to confirm; the deposit stays paid and is not asked for again.',
      "Opening hours that sign-up wrote as a placeholder no longer count as chosen, so a new shop's checklist item stays open and a template applies its hours."
    ]
  },
  {
    date: '2026-12-26',
    title: 'Documentation brought up to date',
    summary:
      'This site now shows the public and shop parts of the API as they are today: 130 of the 233 operations, with the plan terms and feature guides.',
    items: [
      'The reference is built from the current spec. The whole API has 233 operations (162 on 20 Dec). The other 103 serve the Zamu staff console, the staff hand-off into a shop and the payment and messaging providers; they are not for outside builders and are no longer published here.',
      'openapi.yaml can be downloaded. It is the same public cut of the spec that the reference is built from.',
      'New guides: rate limits and Idempotency-Key, recurring bookings, packages, waitlist, no-show protection, templates, the calendar feed and booking by WhatsApp (marked as a simulation).',
      'Plans and fees: Starter is free, Studio is KSh 1,500 a month, Business is KSh 4,000 a month. Zamu takes 1.5% of payments collected (Business 1.2%).',
      'A page says how to ask for an API key and what to send.',
      'The booking guide now describes the per-person price model: show prices[personId], and read priceDue and depositDue on the booking.',
      'The reference no longer says "planned" for operations that are built: they say "No screen yet" when no Zamu app calls them.'
    ]
  },
  {
    date: '2026-12-26',
    title: 'Fixes to packages, clients, the calendar feed, reminders and the waitlist',
    summary: 'A tidy-up after the second audit. No new operations.',
    items: [
      "Merging two clients moves the folded client's packages (with their session history) and recurring series to the kept client. Before, they were deleted with the folded client.",
      'A booking cannot spend two packages: asking to complete or book with a second package answers 409 and spends nothing. Asking again for the package that already paid changes nothing, even after that package has expired.',
      'sellClientPackage honours Idempotency-Key: the same key and sale returns the first answer, a different sale with the same key is 409 idempotency_conflict.',
      'updatePackage ignores fields that are missing or null instead of blanking them.',
      'The client data export now carries flagged, flag_source, flag_note and flagged_at.',
      'A calendar feed is served only while its person is active and the shop is on trial or active. Deactivating a person removes their feed; reactivating does not bring the old address back, so make a new one.',
      'A header or token with non-ASCII characters is now answered 401 or 404 instead of 500.',
      'The reminder job now reaches every booking that is due, not only the first 200.',
      'Leaving the waitlist when an offer has just lapsed still passes the time on to the next waiter. The public waitlist code routes (read, leave, decline, claim) are limited to 120 an hour per address.',
      'Template hours now apply to a shop that has only the opening hours sign-up wrote, unless the owner has saved hours since.'
    ]
  },
  {
    date: '2026-12-22',
    title: 'Batch B: recurring bookings, packages, templates, calendar feed and WhatsApp booking',
    summary:
      'Five new groups in the shop realm. Operations are built in the API; the reference marks those no Zamu screen calls yet.',
    items: [
      'Recurring bookings: createBookingSeries books the same time weekly, fortnightly or monthly, up to 26 visits, with on_conflict skip or fail_all. getBookingSeries, listBookingSeries and cancelBookingSeries read and cancel. Studio and Business; staff only, no public flow.',
      'Packages: createPackage, updatePackage, listPackages, sellClientPackage, listClientPackages, getClientPackage and voidClientPackage. A sale is a record only: nothing is charged. A client sees their balance by booking code. Studio and Business define and sell.',
      'Templates: listTemplates and applyTemplate set a shop up from salon, barber, clinic_lite, consultancy, law or spa. Applying is owner only and never deletes anything.',
      'Calendar feed: getCalendarFeed, createCalendarFeed and revokeCalendarFeed manage one private ICS address per person, and getCalendarFeedFile serves it with no key. Read only and one way. Every plan.',
      'Booking by WhatsApp: getWhatsappBooking, saveWhatsappBooking and replayWhatsappConversation. This is a simulation: nothing talks to WhatsApp yet. Studio and Business.',
      'Review nudge: the review request after a visit is a reminder setting (review_nudge, review_delay_hours). A client record carries days_since_last_visit and rebook, read only.',
      'GET /slots takes ignoreBookingId (staff only), so a reschedule is offered where the booking already sits. Bulk booking actions take notify for a cancel. Plan terms carry max_intake_questions.'
    ]
  },
  {
    date: '2026-12-22',
    title: 'Batch A: no-show protection, waitlist, reminders and more',
    summary: 'Waitlist and no-show rules, reminder settings, intake questions, review replies and client tools.',
    items: [
      'No-show protection: every plan counts no-shows per client and can flag a client by hand (setClientFlag). Studio and Business also get getNoShowPolicy and saveNoShowPolicy: a deposit for first-time or flagged clients and an automatic flag after N no-shows. The fee note is words only; nothing is charged. A booking says why a deposit was asked in depositReason.',
      'Waitlist: a client joins (joinPublicWaitlist), sees the entry and any offer, claims or declines it, or leaves. When a time frees, the first waiter that fits is offered it for 30 minutes. Studio and Business; on any other shop the public join answers 404. Shops use listWaitlist and removeWaitlistEntry.',
      "Reminder settings: reminders off, 24h or 2h, and a confirmation switch on every plan; both times and a channel choice on Studio and Business. A manual reminder over the month's number is 402 with quota: reminders.",
      'Intake questions: shops create, change and delete their booking questions (3 on Starter, 12 on Studio and Business). The public page shows only active ones.',
      'Reviews: a shop lists its reviews, answers one (Studio and Business), removes its answer, or reports one to Zamu. A shop cannot hide a review.',
      "Clients and team: edit and merge clients, reactivate a person, send an invitation again, and hand a person's upcoming bookings to someone else.",
      'Staff GET /slots and GET /availability ignore lead time and allow switched-off services, for ranges of up to 14 days. A staff cancel takes notify. Blocks carry leave_type. Payment rows carry service.',
      'Idempotency-Key is honoured on the public review POST and the public booking PATCH. The public shop list gives each person a slug.'
    ]
  },
  {
    date: '2026-12-22',
    title: 'Per-person prices, shop hours first, and audit fixes',
    summary: "The price a client sees is the price they are charged, and the shop's opening hours always win.",
    items: [
      'Each service on the public shop page carries prices: what each person charges, by person id. A booking is charged that amount. price stays as the shop-wide figure. A booking now carries priceDue and depositDue, the amounts stored on it.',
      'A booking request that lacks an answer to a required question, or sends one over its length, is refused 422 with the field intake.<key>. Answers are never cut short.',
      "The shop's opening hours always cap a person's own hours: a day the shop is closed has no times for anyone, and staff bookings follow the same rule.",
      'X-Zamu-Epoch is required on every shop request: a missing header is 401, like a stale one.',
      'A cancel takes an optional refund flag. Asking to refund without the refunds permission is 403.',
      "A client's data can be exported (exportClientData, owner only) and erasing a client now reaches every table that holds their data."
    ]
  },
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
      'Suspended shops cannot sign in. Unmatched payments stay visible until handled.',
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
      'The admin console API: shops, partners, staff, cases, payments, refunds, verification, flags and audit.'
    ]
  }
];

// Source: zamu-backend/docs/api.md section 4 and the Problem schema in openapi.yaml.
export type ErrorRow = { status: number; code: string; when: string; note: string };

export const ERRORS: ErrorRow[] = [
  {
    status: 401,
    code: 'unauthorized',
    when: 'Bad, revoked or wrong-audience key. Unknown or inactive actor. The session epoch moved on. Wrong or expired sign-in code.',
    note: 'Sign the person out.'
  },
  {
    status: 402,
    code: 'payment_required',
    when: 'An M-Pesa payment is still pending, failed or short when a booking is completed.',
    note: 'detail says which. Has no plan field.'
  },
  {
    status: 402,
    code: 'payment_required',
    when: "The shop's plan does not include what was asked for, for example exporting clients or payouts on Starter. A plan limit, not an M-Pesa payment.",
    note: 'Also carries plan (the plan in force) and upgrade_to (the next one up). Tell the two 402s apart by plan.'
  },
  {
    status: 403,
    code: 'forbidden',
    when: "The actor's role does not allow it. A refund approved by the person who asked for it.",
    note: 'Plain words in detail.'
  },
  {
    status: 403,
    code: 'enrol_required',
    when: 'Zamu staff only: a staff sign-in that must set up its authenticator before it can do anything else. The staff console is not published here, so no operation in this reference answers it.',
    note: 'Same status as forbidden, so a client that only checks 403 behaves as before. It is in the Problem.code enum; branch on code.'
  },
  {
    status: 404,
    code: 'not_found',
    when: 'No such thing, or not yours to know about.',
    note: "A suspended shop's public page is also 404. A partner asking for another partner's record gets 404, never 403."
  },
  {
    status: 409,
    code: 'conflict',
    when: 'A business rule says no: a booking that cannot move that way, a service with upcoming bookings, a second approval by the same person.',
    note: 'detail is a sentence you can show as it is.'
  },
  {
    status: 409,
    code: 'slot_taken',
    when: 'The time went between the slot list and the write.',
    note: 'Carries nextOpening, or null.'
  },
  {
    status: 409,
    code: 'idempotency_conflict',
    when: 'The same Idempotency-Key with a different request body.',
    note: ''
  },
  { status: 410, code: 'gone', when: 'A consent request or hand-off that has expired or ended.', note: '' },
  {
    status: 412,
    code: 'precondition_failed',
    when: 'If-Match does not match the record version.',
    note: 'Reload and retry.'
  },
  {
    status: 422,
    code: 'validation_failed',
    when: 'A field failed validation. Unknown request fields are rejected on every write.',
    note: 'errors: [{ field, message }].'
  },
  {
    status: 429,
    code: 'rate_limited',
    when: 'Over a limit in the rate limits table.',
    note: 'retryAfter and the Retry-After header, in seconds.'
  },
  {
    status: 503,
    code: 'setup_required',
    when: 'A required secret or setting is missing on this deployment.',
    note: 'The API refuses to guess; it never answers 500 for a setup gap.'
  },
  {
    status: 503,
    code: 'unavailable',
    when: 'The database or another service the API needs cannot be reached right now.',
    note: 'Carries Retry-After.'
  }
];

// Unexpected failures are 500 with code "internal" and a request_id. "internal" is not in the Problem.code enum.
export const INTERNAL_CODE = 'internal';

export type RateRow = { audience: string; limit: string; keyedBy: string };

// Source: zamu-backend/docs/api.md section 7 and the operation texts in openapi.yaml. The staff console's and the
// provider callbacks' limits are left out: those routes are not published here.
export const RATE_LIMITS: RateRow[] = [
  { audience: 'public, all routes', limit: '120 requests a minute', keyedBy: 'client IP' },
  { audience: 'public getPublicSlots', limit: '40 a minute', keyedBy: 'client IP' },
  {
    audience: 'public createPublicBooking',
    limit: '120 an hour, on top of the 120 a minute above',
    keyedBy: 'client IP; and 6 an hour per phone number (the 7th is refused)'
  },
  {
    audience: 'public reportPublicReview',
    limit: '10 an hour',
    keyedBy: 'client IP'
  },
  {
    audience: 'public getPublicShopLogo',
    limit: '600 a minute',
    keyedBy: 'client IP'
  },
  {
    audience: 'public updatePublicBooking, submitPublicReview',
    limit: '10 an hour',
    keyedBy: 'client IP and booking ref'
  },
  { audience: 'auth requestOtp', limit: '5 codes an hour', keyedBy: 'contact; and 60 an hour per IP' },
  {
    audience: 'auth verifyOtp',
    limit: '5 wrong guesses per code, then locked',
    keyedBy: 'code; and 30 a minute per IP'
  },
  {
    audience: 'shop exportBookings, exportClients, exportPayouts',
    limit: '10 a minute',
    keyedBy: 'person'
  },
  {
    audience: 'public waitlist by code (read, leave, decline, claim)',
    limit: '120 an hour',
    keyedBy: 'client IP'
  },
  { audience: 'shop', limit: '600 a minute; 3,000 a minute for the key', keyedBy: 'actor; key' },
  { audience: 'calendar feed file', limit: '120 reads a minute', keyedBy: 'caller address' }
];

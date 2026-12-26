import type { Metadata } from 'next';
import Link from 'next/link';
import { FeatureFacts } from '@/components/FeatureFacts';
import { OpExample } from '@/components/OpExample';
import { RATE_LIMITS } from '@/content/errors';

export const metadata: Metadata = {
  title: 'Rate limits and Idempotency-Key',
  description: 'How to retry safely: the Idempotency-Key header, what a 429 means and how long to wait.'
};

export default function RateLimitsAndIdempotency() {
  return (
    <div className="prose">
      <p className="eyebrow">Guide</p>
      <h1>Rate limits and Idempotency-Key</h1>
      <p className="lead">
        Two things make retries safe: send an <code>Idempotency-Key</code> on every write that asks for one, and wait
        for <code>Retry-After</code> when the API says 429.
      </p>
      <FeatureFacts
        status="Built and live in the API. Counted in its database, so limits hold across restarts."
        plans="Every plan. Limits do not change with the shop's plan."
        notes={
          <>
            Limits are counted per address. If all your visitors reach Zamu through one server address they share that
            address&apos;s limits, so say so when you <Link href="/request-access">ask for a key</Link>.
          </>
        }
      />

      <h2>Idempotency-Key</h2>
      <p>
        8 to 80 characters, a new random value for each user action. A retry of the same action reuses it. The operation
        page shows <code>Idempotency-Key</code> where it is required.
      </p>
      <OpExample id="createPublicBooking" response="201" />
      <ul>
        <li>
          Same key and same body within 24 hours: the first answer comes back with{' '}
          <code>Idempotency-Replayed: true</code>. Nothing happens twice.
        </li>
        <li>
          Same key, different body: 409 <code>idempotency_conflict</code>. Make a new key for a changed request.
        </li>
        <li>
          A twin that arrives while the first is still running waits up to 10 seconds, then gets 409{' '}
          <code>conflict</code>.
        </li>
        <li>
          A key is not a lock on a time. Two different keys for the same slot still cannot both win: the loser gets 409{' '}
          <code>slot_taken</code>.
        </li>
        <li>
          Optional but honoured on the public booking <code>PATCH</code>, the public review <code>POST</code> and the
          waitlist claim.
        </li>
      </ul>

      <h2>Rate limits</h2>
      <p>
        Over a limit the answer is 429 <code>rate_limited</code> with <code>Retry-After</code> in seconds and{' '}
        <code>retryAfter</code> in the body. Wait that long before the next try, and add a little random delay so many
        clients do not return together.
      </p>
      <OpExample id="createPublicBooking" response="429" curl={false} />
      <div className="tablewrap">
        <table>
          <thead>
            <tr>
              <th>Route</th>
              <th>Limit</th>
              <th>Keyed by</th>
            </tr>
          </thead>
          <tbody>
            {RATE_LIMITS.map((r) => (
              <tr key={r.audience}>
                <td>{r.audience}</td>
                <td>{r.limit}</td>
                <td>{r.keyedBy}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="muted small">
        The same table is on <Link href="/authentication#rate-limits">Authentication</Link>. Every error is described
        there too.
      </p>
    </div>
  );
}

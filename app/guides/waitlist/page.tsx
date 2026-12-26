import type { Metadata } from 'next';
import Link from 'next/link';
import { FeatureFacts } from '@/components/FeatureFacts';
import { OpExample } from '@/components/OpExample';

export const metadata: Metadata = {
  title: 'Waitlist',
  description: 'Let a client wait for a time that is full, and claim it when a cancellation frees one.'
};

export default function Waitlist() {
  return (
    <div className="prose">
      <p className="eyebrow">Guide</p>
      <h1>Waitlist</h1>
      <p className="lead">
        When a service is full, a client can join a waitlist. When a cancel or a move frees a time that fits, the first
        waiter is offered it for 30 minutes and can claim it.
      </p>
      <FeatureFacts
        status="Built in the API."
        plans={
          <>
            Studio and Business shops only. For any other shop the public join answers 404, never 402 or 403, so a page
            cannot learn a shop&apos;s plan. Check <code>waitlist</code> on the shop&apos;s page data before offering
            the button.
          </>
        }
        notes={
          <>
            The offer message is sent through the messaging provider, which is a simulation today, so offers do not
            reach real phones yet. A claim that needs a deposit sends an M-Pesa prompt through the payments provider,
            also a simulation.
          </>
        }
      />

      <h2>Join</h2>
      <p>
        Name a service, a person or <code>any</code>, a range of at most 60 days, and the same contact details as a
        booking. Keep the <code>code</code> in the answer: it is the only secret for the entry.
      </p>
      <OpExample id="joinPublicWaitlist" response="201" />

      <h2>See the entry and any offer</h2>
      <OpExample id="getPublicWaitlistEntry" response="200" />
      <p>
        <code>offer</code> is present only while the 30 minute offer lasts. The entry can be left or declined with the
        same code.
      </p>

      <h2>Leave or decline: no body needed</h2>
      <p>
        Leaving and declining take only the code in the path. A client that always sends{' '}
        <code>Content-Type: application/json</code> may send an empty body; it is read as <code>{'{}'}</code>. Joining
        is different: it has required fields, so an empty body answers 422 <code>validation_failed</code>. The three
        code routes (read, leave and decline) share one limit of 120 an hour per address.
      </p>
      <OpExample id="declinePublicWaitlistOffer" response="200" />

      <h2>Claim the time</h2>
      <p>
        A claim books exactly as an online booking would, so a deposit may be asked. Send an{' '}
        <code>Idempotency-Key</code>. A claim has no body to send. 410 <code>gone</code> means the offer ended and the
        client stays on the list; 409 <code>slot_taken</code> means the time went anyway.
      </p>
      <OpExample id="claimPublicWaitlistOffer" response="201" />
      <p>
        Shop side: <code>listWaitlist</code> and <code>removeWaitlistEntry</code> in{' '}
        <Link href="/reference/shop-bookings">Shop: Bookings</Link>. Joining is limited to 8 an hour per phone and 40
        per address; see <Link href="/guides/rate-limits-and-idempotency">rate limits</Link>.
      </p>
    </div>
  );
}

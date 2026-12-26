import type { Metadata } from 'next';
import Link from 'next/link';
import { Callout } from '@/components/Callout';
import { FeatureFacts } from '@/components/FeatureFacts';
import { OpExample } from '@/components/OpExample';

export const metadata: Metadata = {
  title: 'Recurring bookings',
  description: 'Book the same time every week, fortnight or month with one call, from the shop realm.'
};

export default function RecurringBookings() {
  return (
    <div className="prose">
      <p className="eyebrow">Guide</p>
      <h1>Recurring bookings</h1>
      <p className="lead">
        One call books the same time every week, fortnight or month: up to 26 visits inside 366 days. Staff make a
        series; there is no public flow.
      </p>
      <FeatureFacts
        status="Built in the API."
        plans={
          <>
            Studio and Business. Starter gets 402 <code>payment_required</code> with <code>plan</code> and{' '}
            <code>upgrade_to</code>. Reading and cancelling a series stays open if a shop moves down.
          </>
        }
        notes={
          <>
            Clients cannot book or manage a series from the public page (planned only if the owner decides so). The
            series confirmation message goes through the messaging provider, which is a simulation today.
          </>
        }
      />

      <h2>Make a series</h2>
      <p>
        Give <code>start_date</code>, the <code>start_min</code> (minutes after midnight in Nairobi), the{' '}
        <code>frequency</code> and a <code>count</code> or <code>until_date</code>. Every visit is an ordinary staff
        booking and is checked against the shop&apos;s opening hours, the person&apos;s hours and blocks, and overlaps.
        Send an <code>Idempotency-Key</code> so a retry cannot book twice.
      </p>
      <OpExample id="createBookingSeries" response="201" />
      <p>
        <code>on_conflict</code> decides what a clash does. <code>skip</code> (the default) books the visits that fit
        and lists the rest in <code>skipped</code> with the date and a reason. <code>fail_all</code> writes nothing and
        answers 409 <code>conflict</code> with every clash.
      </p>

      <h2>Read it, cancel it</h2>
      <OpExample id="getBookingSeries" response="200" />
      <p>
        <code>cancelBookingSeries</code> cancels the visits still ahead and lists any that could not be cancelled.
        Cancel or move a single visit with the ordinary booking action; it stays in the series.
      </p>
      <Callout title="Related">
        <Link href="/guides/rate-limits-and-idempotency">Rate limits and Idempotency-Key</Link> · full operations under{' '}
        <Link href="/reference/shop-recurring-bookings">Shop: Recurring bookings</Link>
      </Callout>
    </div>
  );
}

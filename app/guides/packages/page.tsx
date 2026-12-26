import type { Metadata } from 'next';
import Link from 'next/link';
import { FeatureFacts } from '@/components/FeatureFacts';
import { OpExample } from '@/components/OpExample';

export const metadata: Metadata = {
  title: 'Packages',
  description: 'Define a package of sessions, record its sale to a client and spend it at booking or completion.'
};

export default function Packages() {
  return (
    <div className="prose">
      <p className="eyebrow">Guide</p>
      <h1>Packages</h1>
      <p className="lead">
        A package is N sessions for a price, used within a number of days. A shop defines it, records its sale to a
        client, and each session is spent when a booking is made with the package or completed with it.
      </p>
      <FeatureFacts
        status="Built in the API."
        plans={
          <>
            Studio and Business define and sell (402 with <code>plan</code> and <code>upgrade_to</code> on Starter).
            Reading, spending and cancelling what was already sold stays open after a downgrade.
          </>
        }
        notes={
          <>
            A sale is a record only: no payment, M-Pesa request or refund is created, and nothing is charged. The shop
            takes the money itself. The rules for forfeited sessions and refunds are a proposal that the owner has not
            confirmed yet.
          </>
        }
      />

      <h2>Define a package</h2>
      <p>
        This is a price-list entry. <code>service_ids</code> limits which services it can pay for; empty means any.
      </p>
      <OpExample id="createPackage" response="201" />

      <h2>List packages and sales</h2>
      <p>
        <code>listPackages</code> and <code>listClientPackages</code> are paged like every other list: send{' '}
        <code>limit</code> (default 50, at most 200; a number outside that is brought into range) and the{' '}
        <code>next_cursor</code> of the last page as <code>cursor</code>, and stop when it is <code>null</code>. A
        client that read the whole list before may now receive a first page of 50, so follow the cursor.
      </p>
      <OpExample id="listPackages" response="200" />

      <h2>Record a sale</h2>
      <p>
        The sale copies the package, so later edits never change it, and sets the last day. Say how the shop was paid in{' '}
        <code>pay_method</code>. Send an <code>Idempotency-Key</code>.
      </p>
      <OpExample id="sellClientPackage" response="201" />

      <h2>Spend and cancel</h2>
      <ul>
        <li>
          Book or complete a visit with <code>package_id</code>. A visit completed with a package takes no payment.
        </li>
        <li>A staff cancel gives the session back. A no-show keeps it spent.</li>
        <li>
          A client cancelling with their booking link gets it back outside the shop&apos;s cancellation window and loses
          it inside.
        </li>
        <li>
          A client sees the balance on the booking-tracking page by booking code; no package code or price is shown.
        </li>
        <li>A booking cannot spend two packages: asking for a second one answers 409 and spends nothing.</li>
      </ul>
      <OpExample id="voidClientPackage" response="200" />
      <p>
        Voiding forfeits what is left. Any refund is the shop&apos;s own; Zamu keeps only the words in{' '}
        <code>refund_note</code>. See <Link href="/reference/shop-packages">Shop: Packages</Link> for every operation.
      </p>
    </div>
  );
}

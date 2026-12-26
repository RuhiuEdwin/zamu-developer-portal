import type { Metadata } from 'next';
import Link from 'next/link';
import { Callout } from '@/components/Callout';
import { CodeBlock } from '@/components/CodeBlock';
import { OpExample } from '@/components/OpExample';

export const metadata: Metadata = {
  title: 'Receive M-Pesa payment status',
  description: 'How a deposit is paid with M-Pesa and how your server finds out the result.'
};

const POLL = `// Poll the booking until the deposit is settled. Server side.
async function waitForDeposit(ref: string, apiKey: string) {
  for (let i = 0; i < 20; i++) {
    const res = await fetch(\`https://api.zamu.co.ke/v1/public/bookings/\${ref}\`, { headers: { Authorization: \`Bearer \${apiKey}\` } });
    if (res.status === 429) { await new Promise((r) => setTimeout(r, 5000)); continue; }
    const booking = await res.json();
    const state = booking.payment?.state;
    if (state && state !== 'awaiting') return booking;   // paid, failed, cancelled ...
    await new Promise((r) => setTimeout(r, 3000));
  }
  throw new Error('Still awaiting payment');
}`;

export default function MpesaStatus() {
  return (
    <div className="prose">
      <p className="eyebrow">Guide</p>
      <h1>Receive M-Pesa payment status</h1>
      <p className="lead">
        A deposit is paid by the client from their phone, straight into the shop&apos;s own till. Your server finds out
        the result by reading the booking.
      </p>

      <Callout kind="dev" title="In development: the payments provider is a simulation">
        Payments are planned through Tefo. Until Tefo&apos;s API document arrives, the payments port in the API is a
        simulation: a service with a deposit answers 503 <code>setup_required</code>, and no real M-Pesa prompt is sent
        or callback received. This guide describes the flow the API is built to follow and the shapes in the spec. The
        parts that need a live provider are marked below. Nothing here has been run against real money.
      </Callout>

      <h2>Zamu never holds the money</h2>
      <p>
        Each shop is paid into its own till. Zamu records and reconciles what arrived; it does not hold shop money.
        Refunds and payouts to team members move from the shop&apos;s own account, never Zamu&apos;s. Zamu&apos;s share
        on a collection is 1.5% of the payment (Business: 1.2%), set by the shop&apos;s plan; see{' '}
        <Link href="/plans">Plans and fees</Link>.
      </p>
      <p>
        <strong>Nothing but a verified provider callback ever marks a payment paid.</strong> No endpoint, flag or admin
        action sets a payment to <code>paid</code> on a browser&apos;s say-so, so you cannot, and should not try to,
        report a payment to Zamu from your side.
      </p>

      <h2>The flow for a deposit</h2>
      <ol className="steps prose">
        <li>
          <h3>Create the booking</h3>
          <p>
            <Link href="/guides/take-a-booking">Create a booking</Link> for a service that has a deposit, in a shop that
            has deposits enabled. The booking is created <code>pending</code> with{' '}
            <code>payment: {'{ amount, state: "awaiting" }'}</code>, and the API sends an M-Pesa prompt (STK push) to
            the client&apos;s phone. <span className="badge b-dev">In development</span>
          </p>
        </li>
        <li>
          <h3>The time is held</h3>
          <p>
            While the payment is <code>awaiting</code>, the booking holds its time. The client enters their M-Pesa PIN
            on their phone.
          </p>
        </li>
        <li>
          <h3>The provider calls Zamu back</h3>
          <p>
            The payments provider sends the result to Zamu&apos;s callback routes. Zamu checks the callback (a secret
            token in the URL, a source address on the provider&apos;s list, and that the id and amount are ones it
            expects), stores it, and in one transaction marks the request <code>paid</code> or <code>failed</code>,
            records the payment against its unique receipt, and confirms or cancels the booking. A repeated callback
            does nothing. <span className="badge b-dev">In development</span>
          </p>
        </li>
        <li>
          <h3>You read the result</h3>
          <p>
            Read the booking. <code>payment.state</code> and <code>status</code> tell you where it stands.
          </p>
          <OpExample id="getPublicBooking" />
        </li>
      </ol>

      <h2>What the states mean</h2>
      <div className="tablewrap">
        <table>
          <thead>
            <tr>
              <th>
                <code>payment.state</code>
              </th>
              <th>
                Booking <code>status</code>
              </th>
              <th>Meaning</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <code>awaiting</code>
              </td>
              <td>
                <code>pending</code>
              </td>
              <td>Prompt sent; the time is held. Keep polling.</td>
            </tr>
            <tr>
              <td>
                <code>paid</code>
              </td>
              <td>
                <code>confirmed</code>
              </td>
              <td>A verified callback arrived. The deposit is in the shop&apos;s till.</td>
            </tr>
            <tr>
              <td>
                <code>failed</code>, <code>cancelled</code>
              </td>
              <td>
                <code>cancelled</code>
              </td>
              <td>
                The client declined or the prompt failed or timed out. The time is released. Offer to try again with a
                new booking.
              </td>
            </tr>
            <tr>
              <td>
                <code>refunded</code>
              </td>
              <td>
                <code>cancelled</code>
              </td>
              <td>Cancelled outside the shop&apos;s cancellation window: full refund.</td>
            </tr>
            <tr>
              <td>
                <code>forfeited</code>
              </td>
              <td>
                <code>cancelled</code>
              </td>
              <td>Cancelled inside the window: the shop keeps the deposit.</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p className="muted small">
        States are the <code>PaymentState</code> enum in the spec. The mapping to booking status follows the API rules
        guide; read both fields rather than inferring one from the other.
      </p>

      <h2>Polling from your server</h2>
      <p>
        There is no push to integrators (see <Link href="/guides/webhooks">Webhooks</Link>), so poll the booking by its
        reference. A few seconds apart is enough; the per-booking read is rate limited, so back off on 429.
      </p>
      <CodeBlock label="TypeScript (server)" code={POLL} />

      <h2>For shop apps: start a prompt and read its status</h2>
      <p>
        In the shop realm, a signed-in team member can start an M-Pesa prompt for a booking or a walk-in (1 to 500,000
        KSh) and read its state. These need a shop key and an actor, and the money rules apply: an M-Pesa payment can
        complete a booking only if its prompt is <code>paid</code>, belongs to this shop, is not already used, and
        covers the amount; otherwise 402 <code>payment_required</code>.
      </p>
      <OpExample id="startStk" />
      <OpExample id="getStkStatus" />
      <p>
        <code>state</code> is <code>pending</code>, <code>paid</code>, <code>failed</code>, <code>cancelled</code> or{' '}
        <code>timeout</code>, with <code>receipt</code> once paid. State is read from the database, which only a
        verified callback writes. Both operations are <span className="badge b-dev">In development</span>.
      </p>

      <h2>Payments that match nothing</h2>
      <p>
        If money arrives at a till with no matching booking, it is kept as an unmatched payment, shown to the shop, and
        can be matched to a booking by someone with the <code>money</code> permission. It stays visible until handled.
      </p>
    </div>
  );
}

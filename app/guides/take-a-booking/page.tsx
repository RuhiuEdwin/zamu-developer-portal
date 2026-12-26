import type { Metadata } from 'next';
import Link from 'next/link';
import { Callout } from '@/components/Callout';
import { CodeBlock } from '@/components/CodeBlock';
import { OpExample } from '@/components/OpExample';

export const metadata: Metadata = {
  title: 'Take a booking from your own site',
  description: 'List free times, then create a booking, using the public realm of the Zamu API.'
};

const FLOW = `// Server side only. ZAMU_PUBLIC_KEY never goes to a browser.
const API = 'https://api.zamu.co.ke';
const headers = { Authorization: \`Bearer \${process.env.ZAMU_PUBLIC_KEY}\`, 'Content-Type': 'application/json' };

const shop = await (await fetch(\`\${API}/v1/public/shops/fade-factory\`, { headers })).json();
const service = shop.services[0];            // service.id, service.mins, service.prices (by person id), service.who
const date = '2026-10-31';

const { slots, reason } = await (
  await fetch(\`\${API}/v1/public/shops/fade-factory/slots?service=\${service.id}&practitioner=any&date=\${date}\`, { headers })
).json();
if (!slots.length) throw new Error(\`No times: \${reason}\`);

const res = await fetch(\`\${API}/v1/public/shops/fade-factory/bookings\`, {
  method: 'POST',
  headers: { ...headers, 'Idempotency-Key': crypto.randomUUID() },
  body: JSON.stringify({
    service: service.id,
    practitioner: slots[0].practitionerId,
    date,
    start: slots[0].start,
    name: 'Collins Rotich',
    phone: '0722 000 418',
    secondsOnForm: 22
  })
});
const body = await res.json();
if (res.status === 201) console.log(body.ref, body.status, body.payment);
else if (body.code === 'slot_taken') console.log('Offer', body.nextOpening);
else console.log(body.code, body.detail);`;

export default function TakeABooking() {
  return (
    <div className="prose">
      <p className="eyebrow">Guide</p>
      <h1>Take a booking from your own site</h1>
      <p className="lead">
        Read a shop, list its free times for a service on one day, then create the booking. Three calls in the public
        realm.
      </p>

      <Callout title="Before you start">
        You need a <Link href="/authentication#keys">public key</Link>, held on your server. Zamu creates keys; ask for
        one. Calls are server to server: your page talks to your server, and your server talks to Zamu. Bookings are
        always for a shop that has a public booking page, named by its slug.
      </Callout>

      <ol className="steps prose">
        <li>
          <h3>Read the shop</h3>
          <p>
            The shop&apos;s page data gives you what you need to build a form: its <code>services</code> (each with{' '}
            <code>id</code>, <code>mins</code>, <code>price</code>, an optional <code>deposit</code> and{' '}
            <code>who</code>, the ids of people who do it), its <code>team</code>, its intake questions, and its{' '}
            <code>policy</code> (<code>cancelHours</code>, <code>leadMinutes</code>). A shop that is pending approval,
            suspended or unknown answers the same 404, so a visitor cannot tell which.
          </p>
          <p>
            <strong>Show the price a person charges.</strong> <code>prices</code> maps each person id to what that
            person charges for the service: their own price where the shop set one, else the shop price (the midpoint of
            a range, rounded to 50). A booking is charged that amount, not <code>service.price</code>, which stays as
            the shop-wide figure. Once a person is chosen show <code>prices[personId]</code>; for <code>any</code> show
            a single price only when every person agrees. The booking you get back carries <code>priceDue</code> and{' '}
            <code>depositDue</code>, the amounts actually stored on it.
          </p>
          <OpExample id="getPublicShop" />
        </li>
        <li>
          <h3>List free times</h3>
          <p>
            Ask for one service on one Nairobi calendar day. <code>practitioner</code> is a person&apos;s id or{' '}
            <code>any</code> (the default). Times step every 15 minutes, up to 60 days ahead. <code>start</code> is
            minutes after midnight, so <code>540</code> is 09:00. An empty list comes with a <code>reason</code>:{' '}
            <code>past</code>, <code>too_far</code>, <code>closed</code>, <code>full</code>, <code>blocked</code>,{' '}
            <code>lead_time</code>, <code>no_service</code> or <code>no_person</code>.
          </p>
          <OpExample id="getPublicSlots" response="200" />
          <p>
            Slots are a snapshot. Another client can take the time before you book it, which is handled in the next
            step.
          </p>
        </li>
        <li>
          <h3>Create the booking</h3>
          <p>
            Send the service, the person (an id from the slot, or <code>any</code>), the date, the <code>start</code>,
            and the client&apos;s <code>name</code> and <code>phone</code>. Send an <code>Idempotency-Key</code>: a new
            random value for each form submission, reused if you retry the same one. A retry then returns the first
            answer instead of booking twice.
          </p>
          <OpExample id="createPublicBooking" response="201" />
          <p>
            The booking starts <code>pending</code>. The response gives a <code>ref</code> such as <code>ZM-4F9QK</code>
            , which is the only secret the client holds: keep it for tracking, cancelling and rescheduling. If the
            service has a deposit, <code>payment</code> is <code>{'{ "amount": 200, "state": "awaiting" }'}</code>; see{' '}
            <Link href="/guides/mpesa-payment-status">Receive M-Pesa payment status</Link>.
          </p>
        </li>
        <li>
          <h3>Handle what can go wrong</h3>
          <div className="tablewrap">
            <table>
              <thead>
                <tr>
                  <th>Answer</th>
                  <th>What it means</th>
                  <th>What to do</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="nw">
                    409 <code>slot_taken</code>
                  </td>
                  <td>Someone booked the time first. The database makes a double booking impossible.</td>
                  <td>
                    Show <code>nextOpening</code> (date, start, person) if it is there, or reload the free times.
                  </td>
                </tr>
                <tr>
                  <td className="nw">
                    422 <code>validation_failed</code>
                  </td>
                  <td>
                    A field is wrong, or the day is closed, the time is outside hours, in the past or too far ahead.
                    Never 409 for these. <code>errors</code> lists each field.
                  </td>
                  <td>
                    Fix the form. Show <code>detail</code>.
                  </td>
                </tr>
                <tr>
                  <td className="nw">
                    409 <code>idempotency_conflict</code>
                  </td>
                  <td>You reused a key with a different body.</td>
                  <td>Generate a new key for a changed form.</td>
                </tr>
                <tr>
                  <td className="nw">
                    429 <code>rate_limited</code>
                  </td>
                  <td>
                    Over 120 requests a minute or 120 bookings an hour per address, or 6 bookings an hour per phone
                    number (the 7th is refused). See <Link href="/guides/rate-limits-and-idempotency">rate limits</Link>
                    .
                  </td>
                  <td>
                    Wait <code>retryAfter</code> seconds.
                  </td>
                </tr>
                <tr>
                  <td className="nw">
                    503 <code>setup_required</code>
                  </td>
                  <td>The service has a deposit and the payments provider is not connected yet.</td>
                  <td>Offer a service without a deposit, or try later. See the in-development note below.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </li>
        <li>
          <h3>Read, cancel or reschedule</h3>
          <p>
            Read a booking by its reference. Only <code>pending</code> and <code>confirmed</code> bookings can change.
            Cancelling inside the shop&apos;s cancellation window keeps the deposit (<code>refund: none</code>); outside
            it the deposit is refunded (<code>refund: full</code>). Rescheduling re-runs the slot check and puts the
            booking back to <code>pending</code> for the shop to confirm. Inside the window a booking can still be
            cancelled but not moved (403).
          </p>
          <OpExample id="getPublicBooking" />
          <OpExample id="updatePublicBooking" />
          <p>
            <strong>Offer the client their own time again.</strong> When a client is choosing a new time, pass the
            booking&apos;s reference as <code>rescheduleRef</code> to the slots (and availability) call. That booking is
            left out of the busy times, so its current time is offered again alongside the others, and the client can
            keep it or move a little. The reference is the secret they already hold, so nothing else is asked. A
            reference that is unknown, malformed, cancelled or from another shop changes nothing and is not an error:
            you get the ordinary list.
          </p>
          <CodeBlock
            label="Slots for a reschedule"
            code={`GET /v1/public/shops/fade-factory/slots?service=<id>&practitioner=any&date=2026-10-31&rescheduleRef=ZM-4F9QK8TA`}
          />
          <p>
            A paid, confirmed booking that is moved goes back to <code>pending</code> for the shop to confirm; the
            deposit stays paid and is not asked for again.
          </p>
        </li>
      </ol>

      <h2>The whole flow</h2>
      <CodeBlock label="TypeScript (server)" code={FLOW} />

      <h2>Good to know</h2>
      <ul>
        <li>
          Anti-abuse: <code>fax_ref</code> is a honeypot that real clients leave empty, and <code>secondsOnForm</code>{' '}
          is how long the form was open. A filled honeypot, or a form finished in under two seconds, is answered 201 and{' '}
          <strong>nothing is written</strong>. If you submit on a client&apos;s behalf, send a true{' '}
          <code>secondsOnForm</code> and never fill <code>fax_ref</code>.
        </li>
        <li>Responses hold public fields only: the client&apos;s first name, never their phone or email.</li>
        <li>
          A review code exists only once a booking is <code>completed</code>; <code>submitPublicReview</code> uses it
          once. A shop&apos;s rating is public only with three or more reviews.
        </li>
      </ul>

      <Callout kind="dev" title="In development">
        Deposits go through the payments provider (Tefo), which is a simulation in the API today. Until it is connected,
        a service with a deposit answers 503 <code>setup_required</code> when you create a booking. Bookings for
        services without a deposit work now.
      </Callout>
    </div>
  );
}

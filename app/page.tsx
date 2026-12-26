import Link from 'next/link';
import { Callout } from '@/components/Callout';
import { CodeBlock } from '@/components/CodeBlock';
import { getSpec, getSpecCounts } from '@/lib/spec';

export default function Overview() {
  const spec = getSpec();
  const s = spec.stats;
  const counts = getSpecCounts();
  return (
    <div className="prose">
      <p className="eyebrow">Zamu API {spec.version}</p>
      <h1>Build on Zamu</h1>
      <p className="lead">
        Zamu is online booking, a front desk and M-Pesa payments for service businesses in Kenya. The API behind it has
        two audiences for outside builders, each with its own key and its own address space. This site documents them,
        straight from the API&apos;s own spec.
      </p>
      <div className="row">
        <Link className="btn btn-primary" href="/guides/take-a-booking">
          Take a booking
        </Link>
        <Link className="btn" href="/reference">
          API reference
        </Link>
        <Link className="btn" href="/request-access">
          Request a key
        </Link>
        <a className="btn" href="/openapi.yaml" download>
          Download openapi.yaml
        </a>
      </div>

      <ul className="stats">
        <li className="stat">
          <b>{s.operations}</b>
          <span>operations</span>
        </li>
        <li className="stat">
          <b>{s.byRealm.public}</b>
          <span>public (booking pages)</span>
        </li>
        <li className="stat">
          <b>{s.byRealm.shop}</b>
          <span>shop (dashboard)</span>
        </li>
        <li className="stat">
          <b>{counts.total}</b>
          <span>in the whole API</span>
        </li>
      </ul>
      <p className="muted small">
        {counts.published} of the API&apos;s {counts.total} operations are documented here. The other {counts.hidden}{' '}
        serve the Zamu staff console, the staff hand-off into a shop and the payment and messaging providers&apos;
        callbacks. They are not part of what outside builders use, and they are not published.
      </p>

      <h2>How the API is used</h2>
      <p>
        Every call is server to server. A Zamu app (the booking pages, the shop dashboard, the admin console) holds a
        key on its own server and calls the API from there. Browsers never call the API, and cross-origin requests from
        a browser are not allowed, so a key never reaches a page.
      </p>
      <p>
        There is no endpoint that creates keys. Zamu creates one key per app and environment. If you want to build
        against the public realm from your own server, <Link href="/request-access">ask Zamu for a public key</Link>.
      </p>

      <h2>Where to start</h2>
      <ul className="cards">
        <li>
          <Link className="card" href="/guides/take-a-booking">
            <h3>Take a booking from your own site</h3>
            <p>List free times, then create the booking, with idempotency and the slot-taken case.</p>
          </Link>
        </li>
        <li>
          <Link className="card" href="/guides/mpesa-payment-status">
            <h3>Receive M-Pesa payment status</h3>
            <p>How a deposit moves from awaiting to paid. Zamu never holds the money.</p>
          </Link>
        </li>
        <li>
          <Link className="card" href="/plans">
            <h3>Plans and fees</h3>
            <p>Starter, Studio and Business: prices, the share on payments, and what each plan lets the API do.</p>
          </Link>
        </li>
        <li>
          <Link className="card" href="/guides">
            <h3>Feature guides</h3>
            <p>Recurring bookings, packages, waitlist, no-show protection, templates, calendar feed and WhatsApp.</p>
          </Link>
        </li>
        <li>
          <Link className="card" href="/changelog">
            <h3>Changelog</h3>
            <p>What changed in the API, newest first.</p>
          </Link>
        </li>
      </ul>

      <h2>Conventions</h2>
      <ul>
        <li>
          Base address <code>{spec.servers[0]?.url}</code>, paths start with <code>/v1</code>. JSON in and out. Unknown
          request fields are rejected with 422; unknown response fields must be ignored.
        </li>
        <li>
          Money is whole Kenyan shillings as integers: <code>600</code> is KSh 600. No decimals.
        </li>
        <li>
          Calendar days are <code>YYYY-MM-DD</code> in Nairobi. Times of day are whole minutes after midnight (
          <code>600</code> is 10:00). Instants are ISO 8601 in UTC. Nairobi is UTC+3 all year.
        </li>
        <li>
          Ids are UUIDs. Human references are text: booking <code>ZM-4F9QK</code>, review code <code>RV-8KQ2M</code>.
        </li>
        <li>
          Every list takes <code>limit</code> (default 50, at most 200) and <code>cursor</code> and answers{' '}
          <code>{'{ "data": [...], "next_cursor": "..." | null }'}</code>, packages, client packages and templates
          included. A <code>limit</code> under 1 or over 200 is brought into range, never refused. Pass the{' '}
          <code>next_cursor</code> of one page as <code>cursor</code> for the next, until it is <code>null</code>.
        </li>
        <li>
          A <code>POST</code> with <code>Content-Type: application/json</code> and an empty (or blank) body is read as{' '}
          <code>{'{}'}</code>. A body that has content is parsed as usual, and an operation with required fields still
          answers 422.
        </li>
        <li>
          Send <code>X-Request-Id</code> (up to 80 characters). It is echoed back, logged and stored on the audit entry.
        </li>
        <li>
          Bookings, services and members carry <code>version</code>. Send it back as{' '}
          <code>If-Match: &quot;6&quot;</code> on a change; a stale version answers 412.
        </li>
        <li>
          Within <code>/v1</code> the API only adds. A removal, rename or tighter validation needs <code>/v2</code>, and{' '}
          <code>/v1</code> keeps working for 12 months after. A route going away is announced with{' '}
          <code>Deprecation: true</code> and a <code>Sunset</code> header at least 6 months ahead.
        </li>
      </ul>

      <h3>Errors in one line</h3>
      <CodeBlock
        label="application/problem+json"
        code={JSON.stringify(
          {
            type: 'https://api.zamu.co.ke/problems/slot_taken',
            title: 'That time was just taken',
            status: 409,
            detail: 'Someone booked that time a moment ago.',
            message: 'Someone booked that time a moment ago.',
            code: 'slot_taken'
          },
          null,
          2
        )}
      />
      <p>
        <Link href="/authentication#errors">The full catalogue</Link> lists every code.
      </p>

      <Callout kind="dev" title="Payments and messages are in development">
        Payments are planned through Tefo and messages through Senami. Until their API documents arrive, both providers
        are simulations in the API. Anything that needs a real M-Pesa prompt or a real message is marked{' '}
        <strong style={{ display: 'inline' }}>In development</strong> here.
      </Callout>
    </div>
  );
}

import type { Metadata } from 'next';
import Link from 'next/link';
import { Callout } from '@/components/Callout';
import { CodeBlock } from '@/components/CodeBlock';
import { ERRORS, INTERNAL_CODE, RATE_LIMITS } from '@/content/errors';

export const metadata: Metadata = {
  title: 'Authentication',
  description: 'API keys per audience, the actor header, idempotency keys, the errors catalogue and rate limits.'
};

export default function Authentication() {
  return (
    <div className="prose">
      <p className="eyebrow">Start</p>
      <h1>Authentication</h1>
      <p className="lead">
        Every call except health checks, provider callbacks and the public logo image carries a bearer key. In the shop
        and admin realms it also names the person who is signed in.
      </p>

      <h2 id="keys">API keys, one per audience</h2>
      <p>
        A key belongs to one app in one environment and has one audience. It goes in the <code>Authorization</code>{' '}
        header:
      </p>
      <CodeBlock
        label="curl"
        code={`curl 'https://api.zamu.co.ke/v1/public/shops' \\\n  -H "Authorization: Bearer $ZAMU_PUBLIC_KEY"`}
      />
      <div className="tablewrap">
        <table>
          <thead>
            <tr>
              <th>Audience</th>
              <th>Used on</th>
              <th>Also needs</th>
              <th>Today held by</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <code>public</code> (<code>PublicKey</code>)
              </td>
              <td>
                <code>{'/v1/public/*'}</code>
              </td>
              <td>Nothing</td>
              <td>The booking pages</td>
            </tr>
            <tr>
              <td>
                <code>shop</code> (<code>ShopKey</code>)
              </td>
              <td>
                <code>{'/v1/shops/{shopId}/*'}</code>, <code>{'/v1/auth/*'}</code>
              </td>
              <td>
                <code>X-Zamu-Actor</code>
              </td>
              <td>The shop dashboard</td>
            </tr>
            <tr>
              <td>
                <code>admin</code> (<code>AdminKey</code>)
              </td>
              <td>
                <code>{'/v1/admin/*'}</code>, <code>{'/v1/auth/*'}</code>
              </td>
              <td>
                <code>X-Zamu-Actor</code>
              </td>
              <td>The staff console (internal)</td>
            </tr>
          </tbody>
        </table>
      </div>
      <ul>
        <li>
          Keys look like <code>zk_&lt;env&gt;_&lt;prefix&gt;_&lt;secret&gt;</code>. Zamu shows a key once, when it is
          made, and stores only its hash.
        </li>
        <li>
          A wrong, revoked or wrong-audience key, or a caller outside the key&apos;s IP allowlist, gets 401. A right key
          on the wrong audience&apos;s namespace gets 403.
        </li>
        <li>
          Keys are server to server. Keep them in environment variables on your server and never send them to a browser.
          Cross-origin browser calls are not allowed.
        </li>
        <li>Keys rotate every 90 days, with two keys valid during the overlap, and at once if one leaks.</li>
        <li>The API has no endpoint for creating keys. To get one, ask Zamu. This site cannot issue them.</li>
      </ul>

      <h2 id="actor">The actor header</h2>
      <p>
        In the shop and admin realms the key proves the call comes from the real app. <code>X-Zamu-Actor</code> says who
        is signed in: a <code>members.id</code> (shop) or an <code>admin_users.id</code> (admin). The API loads that
        person, checks they are active, and takes their role from the database. A role in a header or body is never
        read.
      </p>
      <CodeBlock
        label="curl"
        code={`curl 'https://api.zamu.co.ke/v1/auth/actor' \\\n  -H "Authorization: Bearer $ZAMU_SHOP_KEY" \\\n  -H "X-Zamu-Actor: $ZAMU_ACTOR_ID" \\\n  -H "X-Zamu-Epoch: $ZAMU_SESSION_EPOCH"`}
      />
      <ul>
        <li>
          <code>X-Zamu-Epoch</code> is the person&apos;s <code>session_epoch</code>. It moves on when they are
          deactivated, change role or are signed out everywhere (<Link href="/reference/auth">revokeSessions</Link>); a
          stale epoch gets 401.
        </li>
        <li>
          <code>X-Zamu-Client-IP</code> is the address of the browser behind the app. The API believes it for shop and
          admin keys only, for network allowlists, per-address limits and the audit log.
        </li>
        <li>
          <code>X-Zamu-Imp</code> names an active support session. Support sessions are read-only unless the deployment
          allows assist mode, and every call is audited as <code>support:&lt;admin id&gt;</code>.
        </li>
      </ul>
      <Callout title="What this trusts">
        The API trusts the app to say which person is calling, then applies that person&apos;s real permissions. Signing
        each request is future hardening and is not in v1. A leaked shop key could name any real person in the shop
        audience, which is why keys are IP-restricted, rotated and watched.
      </Callout>

      <h2 id="idempotency">Idempotency keys</h2>
      <p>
        <code>Idempotency-Key</code> (8 to 80 characters, a new random value for each user action) is required on every{' '}
        <code>POST</code> that moves money or sends a message, and on bookings, walk-ins, invitations, imports and
        broadcasts. The operation page shows <span className="badge b-idem">Idempotency-Key</span> where it applies.
      </p>
      <ul>
        <li>
          Same key and same body within 24 hours: the first response comes back again with{' '}
          <code>Idempotency-Replayed: true</code>. Nothing happens twice.
        </li>
        <li>
          Same key, different body: 409 <code>idempotency_conflict</code>.
        </li>
        <li>
          A request still running when its twin arrives: the twin waits up to 10 seconds, then gets 409{' '}
          <code>conflict</code>.
        </li>
        <li>
          A key is not a lock on the slot. Two different keys for the same time still cannot both win: the database
          refuses the second with <code>slot_taken</code>.
        </li>
      </ul>

      <h2 id="errors">Errors</h2>
      <p>
        Every error is <code>application/problem+json</code> with <code>type</code>, <code>title</code>,{' '}
        <code>status</code>, <code>detail</code>, a machine <code>code</code> and a <code>message</code> equal to{' '}
        <code>detail</code>. <code>detail</code> is plain words that say what to do next, safe to show to a person.
        Branch on <code>code</code>, not on text.
      </p>
      <div className="tablewrap">
        <table>
          <thead>
            <tr>
              <th>Status</th>
              <th>
                <code>code</code>
              </th>
              <th>When</th>
              <th>Notes</th>
            </tr>
          </thead>
          <tbody>
            {ERRORS.map((e) => (
              <tr key={`${e.status}-${e.code}-${e.note.slice(0, 12)}`}>
                <td className="nw">{e.status}</td>
                <td>
                  <code>{e.code}</code>
                </td>
                <td>{e.when}</td>
                <td>{e.note}</td>
              </tr>
            ))}
            <tr>
              <td className="nw">500</td>
              <td>
                <code>{INTERNAL_CODE}</code>
              </td>
              <td>
                An unexpected failure. Carries a <code>request_id</code>; nothing from the stack leaves the server.
              </td>
              <td>Quote the request id to support.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2 id="rate-limits">Rate limits</h2>
      <p>
        Limits are counted in the API&apos;s database, so they hold across instances and restarts. Over a limit you get
        429 <code>rate_limited</code> with <code>Retry-After</code> in seconds.
      </p>
      <div className="tablewrap">
        <table>
          <thead>
            <tr>
              <th>Audience</th>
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
        Source: the API guide. One phone number may book six times an hour (the seventh is refused) and one address 120
        times an hour. Many people share an address on a mobile network, so the phone is the limit that stops abuse. The
        logo image is the one public route that takes no key, because an image tag cannot send one.
      </p>

      <h2 id="plan-limit">Plan limits (402)</h2>
      <p>
        A 402 with <code>code: payment_required</code> has two meanings. The M-Pesa one (payment pending, failed or
        short) has no extra fields. A plan limit means the shop&apos;s plan does not include what you asked for: the
        body also has <code>plan</code> (<code>Starter</code>, <code>Studio</code> or <code>Business</code>) and{' '}
        <code>upgrade_to</code>. Check for <code>plan</code> to tell them apart.
      </p>
      <CodeBlock
        label="402 plan limit"
        code={JSON.stringify(
          {
            type: 'https://api.zamu.co.ke/problems/payment_required',
            title: 'Payment needed',
            status: 402,
            detail: 'Exporting clients is not part of your Starter plan. Move to Studio to change this.',
            message: 'Exporting clients is not part of your Starter plan. Move to Studio to change this.',
            code: 'payment_required',
            plan: 'Starter',
            upgrade_to: 'Studio'
          },
          null,
          2
        )}
      />

      <h2 id="response-headers">Response headers worth reading</h2>
      <div className="tablewrap">
        <table>
          <thead>
            <tr>
              <th>Header</th>
              <th>Where</th>
              <th>Meaning</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <code>Retry-After</code>
              </td>
              <td>429 and 503 answers</td>
              <td>Seconds to wait before trying again. On the CSV exports the limit is 10 a minute per person.</td>
            </tr>
            <tr>
              <td>
                <code>X-Zamu-Range-Limited</code>
              </td>
              <td>
                200 from <code>exportBookings</code> only
              </td>
              <td>
                Present only when the shop&apos;s plan cut the start of your date range (Starter reaches back 7 days).
                Its value is the earliest day the file reaches. Absent means the range is what you asked for.
              </td>
            </tr>
            <tr>
              <td>
                <code>X-Zamu-Rows</code>
              </td>
              <td>200 from the CSV exports</td>
              <td>How many data rows the file has.</td>
            </tr>
            <tr>
              <td>
                <code>Idempotency-Replayed</code>
              </td>
              <td>A replayed idempotent write</td>
              <td>
                <code>true</code> when the first response is being returned again.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}

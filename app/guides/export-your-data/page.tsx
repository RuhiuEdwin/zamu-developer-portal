import type { Metadata } from 'next';
import Link from 'next/link';
import { Callout } from '@/components/Callout';
import { CodeBlock } from '@/components/CodeBlock';
import { OpExample } from '@/components/OpExample';

export const metadata: Metadata = {
  title: 'Export your data as CSV',
  description: 'Download bookings, clients and weekly payouts as spreadsheets, and handle plan limits and rate limits.'
};

const FETCH = `// Server side. The file is at most 20,000 rows, so it is read whole.
async function exportBookings(shopId: string, actorId: string, from: string, to: string) {
  const url = \`https://api.zamu.co.ke/v1/shops/\${shopId}/exports/bookings.csv?from=\${from}&to=\${to}\`;
  const res = await fetch(url, {
    headers: { Authorization: \`Bearer \${process.env.ZAMU_SHOP_KEY}\`, 'X-Zamu-Actor': actorId }
  });

  if (res.status === 429) {
    const wait = Number(res.headers.get('Retry-After') ?? 60);   // seconds
    throw new Error(\`Too many exports. Try again in \${wait} seconds.\`);
  }
  if (res.status === 402) {
    const problem = await res.json();                            // has plan and upgrade_to
    throw new Error(problem.detail);
  }
  if (!res.ok) throw new Error((await res.json()).detail);

  // Only present when the plan cut the start of the range.
  const reachesFrom = res.headers.get('X-Zamu-Range-Limited');
  return { csv: await res.text(), rows: Number(res.headers.get('X-Zamu-Rows')), reachesFrom };
}`;

export default function ExportYourData() {
  return (
    <div className="prose">
      <p className="eyebrow">Guide</p>
      <h1>Export your data as CSV</h1>
      <p className="lead">
        Three shop operations return a spreadsheet: bookings, clients and weekly payouts. They use the shop key and an
        actor, like the rest of the shop realm.
      </p>

      <Callout title="Before you start">
        You need a <Link href="/authentication#keys">shop key</Link> and the id of the signed-in person for{' '}
        <code>X-Zamu-Actor</code>. What the file holds depends on that person: a team member gets only their own rows,
        and an export is not available inside a Zamu support session.
      </Callout>

      <h2>The three exports</h2>
      <h3>Bookings</h3>
      <p>
        The same rows as the bookings list. <code>from</code> is included and <code>to</code> is excluded, both as
        Nairobi calendar days (<code>2026-10-30</code>). The default is 30 days back to 90 days ahead, and the range can
        be at most 366 days. <code>status</code> narrows it.
      </p>
      <OpExample id="exportBookings" />

      <h3>Clients</h3>
      <p>
        The same people as the clients list. The Private note column is there only for someone with the{' '}
        <code>privateNotes</code> permission. This export needs a plan that includes client export; otherwise it answers
        a 402 plan limit.
      </p>
      <OpExample id="exportClients" />

      <h3>Weekly payouts</h3>
      <p>
        One line per person per week, by the week it started (<code>from</code> included, <code>to</code> excluded; the
        default is the last 90 days). It needs the payouts permission and a plan with pay tracking, and otherwise
        answers a 402 plan limit.
      </p>
      <OpExample id="exportPayouts" />

      <h2>What comes back</h2>
      <ul>
        <li>
          <code>text/csv</code>: UTF-8 with a byte order mark so Excel opens it, comma separated, CRLF line ends.
        </li>
        <li>
          A text cell that starts with <code>=</code>, <code>+</code>, <code>-</code> or <code>@</code> is prefixed with
          a single quote, so a spreadsheet never runs it as a formula. Keep that quote if you pass the data on.
        </li>
        <li>
          At most 20,000 rows. More than that is a 422 <code>validation_failed</code>: ask for a shorter range.
        </li>
        <li>
          <code>Content-Disposition</code> names the file and <code>X-Zamu-Rows</code> says how many data rows it has.
        </li>
        <li>Each export is audited with counts and dates only, not the rows.</li>
      </ul>

      <h2>One client, as JSON</h2>
      <p>
        <code>exportClientData</code> answers a client&apos;s request for what the shop holds about them, as JSON. The
        answer is sent as a download: <code>Content-Disposition</code> is{' '}
        <code>attachment; filename=&quot;zamu-client-&lt;first 8 characters of the client id&gt;.json&quot;</code>. The
        name carries no name or phone number, so it is safe to keep in a folder or a ticket. Owner only.
      </p>
      <OpExample id="exportClientData" />

      <h2>When the plan shortens your range</h2>
      <p>
        On a plan that limits report history (Starter reaches back 7 days), the bookings export cuts the start of your
        range to what the plan allows and still answers 200. It tells you in the <code>X-Zamu-Range-Limited</code>{' '}
        header, whose value is the earliest day the file reaches. If the header is absent, the range is the one you
        asked for. The payouts export never sends it.
      </p>

      <h2>Limits and errors</h2>
      <div className="tablewrap">
        <table>
          <thead>
            <tr>
              <th>Status</th>
              <th>Meaning</th>
              <th>What to do</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="nw">
                402 <code>payment_required</code>
              </td>
              <td>
                The plan does not include this export (clients, payouts). The body has <code>plan</code> and{' '}
                <code>upgrade_to</code>.
              </td>
              <td>
                Show <code>detail</code>. See <Link href="/authentication#plan-limit">Plan limits</Link>.
              </td>
            </tr>
            <tr>
              <td className="nw">
                429 <code>rate_limited</code>
              </td>
              <td>Over 10 exports a minute for one person.</td>
              <td>
                Wait the seconds in the <code>Retry-After</code> header.
              </td>
            </tr>
            <tr>
              <td className="nw">
                422 <code>validation_failed</code>
              </td>
              <td>A bad date, a range over 366 days, or more than 20,000 rows.</td>
              <td>Narrow the range.</td>
            </tr>
            <tr>
              <td className="nw">403 / 401</td>
              <td>The person may not export this, or the key or actor is wrong.</td>
              <td>
                See <Link href="/authentication#errors">the errors catalogue</Link>.
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2>In code</h2>
      <CodeBlock label="TypeScript (server)" code={FETCH} />
    </div>
  );
}

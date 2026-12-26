import type { Metadata } from 'next';
import Link from 'next/link';
import { getSpec } from '@/lib/spec';

export const metadata: Metadata = {
  title: 'Realms',
  description: 'The public and shop namespaces of the Zamu API.'
};

export default function Realms() {
  const spec = getSpec();
  const n = spec.stats.byRealm;
  return (
    <div className="prose">
      <p className="eyebrow">Start</p>
      <h1>Realms</h1>
      <p className="lead">
        One API, two audiences for outside builders. Each has its own key, its own namespace and its own rules. A key
        for one audience is refused on the other&apos;s namespace with 403.
      </p>

      <div className="tablewrap">
        <table>
          <thead>
            <tr>
              <th>Realm</th>
              <th>Namespace</th>
              <th>Key audience</th>
              <th>Acts as</th>
              <th>Operations</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <Link href="/reference/public-booking">Public</Link>
              </td>
              <td>
                <code>/v1/public</code>
              </td>
              <td>
                <code>public</code>
              </td>
              <td>Nobody: the client holding a booking reference</td>
              <td>{n.public}</td>
            </tr>
            <tr>
              <td>
                <Link href="/reference">Shop</Link>
              </td>
              <td>
                <code>/v1/shops/{'{shopId}'}</code>
              </td>
              <td>
                <code>shop</code>
              </td>
              <td>
                A shop member, named by <code>X-Zamu-Actor</code>
              </td>
              <td>{n.shop}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p className="muted small">
        Also published: <code>/v1/auth</code> ({n.auth}, sign-in codes and sessions) and <code>/v1/health</code> (
        {n.system}). The API has more routes for the Zamu staff console and for payment and messaging providers. They
        are not for outside builders and are not documented here.
      </p>

      <h2 id="public">Public: /v1/public</h2>
      <p>
        What the booking pages need and nothing more: list shops, read one shop&apos;s page data, list free times,
        create a booking, read it back, cancel or reschedule it, join a waitlist and leave a review. Responses contain
        public fields only, never a phone number, email, hash, token, commission or plan. A shop that is pending,
        suspended or unknown answers the same 404.
      </p>
      <p>
        Field names here are camelCase (<code>shopSlug</code>, <code>clientFirstName</code>, <code>cancelHours</code>),
        because the booking app already reads them that way. Rate limits are counted per address; see{' '}
        <Link href="/guides/rate-limits-and-idempotency">Rate limits and Idempotency-Key</Link>.
      </p>
      <p>
        <Link href="/reference/public-booking">Public reference</Link> ·{' '}
        <Link href="/guides/take-a-booking">Guide: take a booking</Link>
      </p>

      <h2 id="shop">Shop: /v1/shops/{'{shopId}'}</h2>
      <p>
        The shop dashboard&apos;s read and write model: overview and reports, settings, money, team, services, bookings,
        the walk-in line, clients, recurring series, packages, templates and the calendar feed. Field names are
        snake_case. The API loads the person named by <code>X-Zamu-Actor</code>, checks they are active, and takes their
        role, shop and permissions from the database. Nothing a caller sends decides what the actor may do.
      </p>
      <p>
        Each operation lists the permission it needs (for example <code>bookings:own</code>, where <code>own</code>{' '}
        means a team member may act only on their own bookings) and the audit action it writes. Every change writes an
        audit entry in the same transaction.
      </p>
      <h3 id="shop-status">Shop status</h3>
      <p>
        <code>getShop</code> and the <code>shop</code> object in <code>getSnapshot</code> carry <code>status</code>, one
        of four values. Read it to decide what the dashboard shows; do not probe the public page for it.
      </p>
      <div className="tablewrap">
        <table>
          <thead>
            <tr>
              <th>status</th>
              <th>What it means</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <code style={{ overflowWrap: 'normal' }}>pending</code>
              </td>
              <td>
                Signed up and waiting for approval. The public booking page answers 404, so there is no link to share
                yet.
              </td>
            </tr>
            <tr>
              <td>
                <code style={{ overflowWrap: 'normal' }}>trial</code>
              </td>
              <td>The booking page is live.</td>
            </tr>
            <tr>
              <td>
                <code style={{ overflowWrap: 'normal' }}>active</code>
              </td>
              <td>The booking page is live.</td>
            </tr>
            <tr>
              <td>
                <code style={{ overflowWrap: 'normal' }}>suspended</code>
              </td>
              <td>The people of the shop cannot sign in.</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p>
        The public page gives the same 404 for a pending shop as for one that does not exist, which is why a visitor
        cannot tell them apart. Only the signed-in owner&apos;s dashboard can read <code>pending</code>.
      </p>
      <p>
        <Link href="/reference">Browse the shop tags</Link> in the reference sidebar.
      </p>
    </div>
  );
}

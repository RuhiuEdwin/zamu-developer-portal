import type { Metadata } from 'next';
import Link from 'next/link';
import { Callout } from '@/components/Callout';
import { getSpec } from '@/lib/spec';

export const metadata: Metadata = {
  title: 'Realms',
  description: 'The public, shop and admin namespaces of the Zamu API.'
};

export default function Realms() {
  const spec = getSpec();
  const n = spec.stats.byRealm;
  return (
    <div className="prose">
      <p className="eyebrow">Start</p>
      <h1>Realms</h1>
      <p className="lead">
        One API, three audiences. Each has its own key, its own namespace and its own rules. A key for one audience is
        refused on another audience&apos;s namespace with 403.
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
            <tr>
              <td>Admin (internal)</td>
              <td>
                <code>/v1/admin</code>
              </td>
              <td>
                <code>admin</code>
              </td>
              <td>
                A Zamu staff member, named by <code>X-Zamu-Actor</code>
              </td>
              <td>{n.admin}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p className="muted small">
        Also in the spec and outside the three realms: <code>/v1/auth</code> ({n.auth}, sign-in codes for the two
        portals), <code>/v1/webhooks</code> ({n.callbacks}, provider callbacks) and <code>/v1/health</code> ({n.system}
        ).
      </p>

      <h2 id="public">Public: /v1/public</h2>
      <p>
        What the booking pages need and nothing more: list shops, read one shop&apos;s page data, list free times,
        create a booking, read it back, cancel or reschedule it, and leave a review. Responses contain public fields
        only, never a phone number, email, hash, token, commission or plan. A suspended shop answers 404.
      </p>
      <p>
        Field names here are camelCase (<code>shopSlug</code>, <code>clientFirstName</code>, <code>cancelHours</code>),
        because the booking app already reads them that way. The client&apos;s address matters for rate limits, so the
        public key may send <code>X-Forwarded-For</code>, trusted only for public keys on the key&apos;s IP allowlist.
      </p>
      <p>
        <Link href="/reference/public-booking">Public reference</Link> ·{' '}
        <Link href="/guides/take-a-booking">Guide: take a booking</Link>
      </p>

      <h2 id="shop">Shop: /v1/shops/{'{shopId}'}</h2>
      <p>
        The shop dashboard&apos;s read and write model: overview and reports, settings, money, team, services, bookings,
        the walk-in line, clients, and support access. Field names are snake_case. The API loads the person named by{' '}
        <code>X-Zamu-Actor</code>, checks they are active, and takes their role, shop and permissions from the database.
        Nothing a caller sends decides what the actor may do.
      </p>
      <p>
        Each operation lists the permission it needs (for example <code>bookings:own</code>, where <code>own</code>{' '}
        means a team member may act only on their own bookings) and the audit action it writes. Every change writes an
        audit entry in the same transaction.
      </p>
      <p>
        <Link href="/reference">Browse the shop tags</Link> in the reference sidebar.
      </p>

      <h2 id="admin">Admin: /v1/admin</h2>
      <Callout kind="internal" title="Internal">
        The admin realm serves the Zamu staff console: shops, partners, staff, cases, refunds, settlements,
        verification, flags, broadcasts and the audit log. It is documented because it is in the spec, but it is not
        part of the integration surface, and every operation is marked internal and collapsed by default in the
        reference.
      </Callout>
      <p>
        A partner asking about another partner&apos;s shop gets 404, never 403, so it cannot learn the record exists.
      </p>
      <p>
        <Link href="/reference/admin-shops">Admin reference</Link>
      </p>
    </div>
  );
}

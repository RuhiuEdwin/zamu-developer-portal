import type { Metadata } from 'next';
import Link from 'next/link';
import { Callout } from '@/components/Callout';

export const metadata: Metadata = {
  title: 'Webhooks',
  description: 'The Zamu API has no webhooks for integrators yet.'
};

export default function Webhooks() {
  return (
    <div className="prose">
      <p className="eyebrow">Guide</p>
      <h1>Webhooks</h1>
      <Callout kind="dev" title="Planned">
        The Zamu API does not send webhooks to integrators yet, and the spec defines none for them. There is nothing to
        subscribe to and no signing secret to configure. Poll instead.
      </Callout>

      <h2>What you can do today</h2>
      <ul>
        <li>
          Read a booking by its reference to see its <code>status</code> and <code>payment.state</code>. See{' '}
          <Link href="/guides/mpesa-payment-status">Receive M-Pesa payment status</Link>.
        </li>
        <li>
          Back off on 429 and keep polling gentle; see{' '}
          <Link href="/guides/rate-limits-and-idempotency">rate limits</Link>.
        </li>
      </ul>

      <h2>What you will not find here</h2>
      <p>
        The API has routes that payment and messaging providers call, and one push from Zamu to its own shop dashboard.
        They are internal: they are not for integrators to call or receive, and they are not documented on this site.
        There is no subscription, signing secret or retry schedule for you to configure.
      </p>

      <h2>What to expect later</h2>
      <p>
        Outbound events for integrators are not designed in the spec. When they are, they will appear here and in the{' '}
        <Link href="/changelog">changelog</Link>. Nothing on this page should be treated as a promise of a date or a
        shape.
      </p>
    </div>
  );
}

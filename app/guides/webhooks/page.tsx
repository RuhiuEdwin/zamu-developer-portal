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
        <li>Back off on 429 and keep polling gentle.</li>
      </ul>

      <h2>What is in the spec that looks like a webhook</h2>
      <p>These exist, but none is for you to receive:</p>
      <ul>
        <li>
          <strong>Provider callbacks into Zamu</strong>, under <code>/v1/webhooks</code>: Daraja-style result and
          confirmation routes for M-Pesa and a delivery report route for messages. They are called by the payments and
          messaging providers, carry a secret token in the path, and are not for integrators. See the{' '}
          <Link href="/reference/webhooks">Webhooks reference</Link>. Both providers are simulations for now.
        </li>
        <li>
          <strong>One push from Zamu to the shop dashboard</strong>, <code>pushUnmatchedPayment</code>, listed under{' '}
          <code>webhooks</code> in the spec: when money arrives with no booking, the API posts it to the
          dashboard&apos;s own address, signed with <code>X-Zamu-Signature</code> (an HMAC-SHA256 of the raw body) and
          retried with backoff for 24 hours. It is wired to Zamu&apos;s own dashboard, not a general subscription.
        </li>
      </ul>

      <h2>What to expect later</h2>
      <p>
        Outbound events for integrators are not designed in the spec. When they are, they will appear here and in the{' '}
        <Link href="/changelog">changelog</Link>. Nothing on this page should be treated as a promise of a date or a
        shape.
      </p>
    </div>
  );
}

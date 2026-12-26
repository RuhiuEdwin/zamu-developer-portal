import type { Metadata } from 'next';
import Link from 'next/link';
import { Callout } from '@/components/Callout';

export const metadata: Metadata = {
  title: 'Plans and fees',
  description: 'The three Zamu plans, what Zamu takes from payments collected, and what each plan lets the API do.'
};

const rows: { feature: string; starter: string; studio: string; business: string; op?: string }[] = [
  {
    feature: 'Recurring bookings',
    starter: '402',
    studio: 'Yes',
    business: 'Yes',
    op: '/guides/recurring-bookings'
  },
  { feature: 'Packages (define and sell)', starter: '402', studio: 'Yes', business: 'Yes', op: '/guides/packages' },
  { feature: 'Waitlist', starter: '404 on the public join', studio: 'Yes', business: 'Yes', op: '/guides/waitlist' },
  {
    feature: 'No-show counts and flags by hand',
    starter: 'Yes',
    studio: 'Yes',
    business: 'Yes',
    op: '/guides/no-show-protection'
  },
  {
    feature: 'No-show deposit policy',
    starter: '402',
    studio: 'Yes',
    business: 'Yes',
    op: '/guides/no-show-protection'
  },
  {
    feature: 'Booking by WhatsApp (simulation)',
    starter: '402',
    studio: 'Yes',
    business: 'Yes',
    op: '/guides/whatsapp-booking'
  },
  { feature: 'Replies to reviews', starter: '402', studio: 'Yes', business: 'Yes' },
  { feature: 'Reminder timing and channel choices', starter: '402', studio: 'Yes', business: 'Yes' },
  { feature: 'Booking questions (intake)', starter: '3', studio: '12', business: '12' },
  { feature: 'Calendar feed', starter: 'Yes', studio: 'Yes', business: 'Yes', op: '/guides/calendar-feed' },
  {
    feature: 'Templates',
    starter: 'Yes (no-show part skipped)',
    studio: 'Yes',
    business: 'Yes',
    op: '/guides/templates'
  }
];

export default function Plans() {
  return (
    <div className="prose">
      <p className="eyebrow">Start</p>
      <h1>Plans and fees</h1>
      <p className="lead">
        A shop is on one of three plans. The plan decides what the API lets that shop do, and what share Zamu takes of
        payments collected.
      </p>

      <div className="tablewrap">
        <table>
          <thead>
            <tr>
              <th>Plan</th>
              <th>Price</th>
              <th>Share on payments collected</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Starter</td>
              <td>Free</td>
              <td>1.5%</td>
            </tr>
            <tr>
              <td>Studio</td>
              <td>KSh 1,500 a month</td>
              <td>1.5%</td>
            </tr>
            <tr>
              <td>Business</td>
              <td>KSh 4,000 a month</td>
              <td>1.2%</td>
            </tr>
          </tbody>
        </table>
      </div>
      <ul>
        <li>
          The share applies to each payment a shop collects through Zamu, with a floor of KSh 5 and a ceiling of KSh 150
          a payment.
        </li>
        <li>A year is billed as ten months.</li>
        <li>
          Zamu never holds the money. Payments go to the shop&apos;s own till; see{' '}
          <Link href="/guides/mpesa-payment-status">Receive M-Pesa payment status</Link>.
        </li>
        <li>During a trial a shop has Studio features, even when it is billed on Starter.</li>
      </ul>
      <Callout title="Where these numbers live">
        Prices and percentages sit in the API&apos;s plan table, so a price change is an edit, not a release. They are
        not part of the OpenAPI file. This page is written by hand from the team&apos;s decision of 6 November 2026; if
        the plan table changes, this page and the <Link href="/changelog">changelog</Link> change with it.
      </Callout>

      <h2 id="gating">What each plan lets the API do</h2>
      <p>
        A feature a plan does not include answers 402 <code>payment_required</code> with <code>plan</code> and{' '}
        <code>upgrade_to</code>, except where noted (the public waitlist hides the plan and answers 404). See{' '}
        <Link href="/authentication#plan-limit">plan limits</Link>.
      </p>
      <p>
        To ask which features are on for a shop before you call them, read{' '}
        <Link href="/reference/shop-overview#getShopFeatures">
          <code>getShopFeatures</code>
        </Link>{' '}
        (<code>GET /v1/shops/{'{shopId}'}/features</code>). It answers <code>{'{ key: boolean }'}</code> for the
        signed-in member of the shop, whatever their role: the shop&apos;s own override if it has one, otherwise the
        flag&apos;s switch and rollout. A feature that is not in the map has not been made yet; treat an absent key as
        on. This is separate from the plan: a plan limit still answers 402 when you call the operation.
      </p>
      <div className="tablewrap">
        <table>
          <thead>
            <tr>
              <th>Feature</th>
              <th>Starter</th>
              <th>Studio</th>
              <th>Business</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.feature}>
                <td>{r.op ? <Link href={r.op}>{r.feature}</Link> : r.feature}</td>
                <td>{r.starter}</td>
                <td>{r.studio}</td>
                <td>{r.business}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="muted small">
        Studio and Business are the same for every feature in this table. The CSV exports have their own plan rules; see{' '}
        <Link href="/guides/export-your-data">Export your data</Link>.
      </p>
    </div>
  );
}

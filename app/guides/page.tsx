import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = { title: 'Guides' };

export default function Guides() {
  return (
    <div className="prose">
      <p className="eyebrow">Guides</p>
      <h1>Guides</h1>
      <ul className="cards">
        <li>
          <Link className="card" href="/guides/take-a-booking">
            <h3>Take a booking from your own site</h3>
            <p>Free times, then create the booking.</p>
          </Link>
        </li>
        <li>
          <Link className="card" href="/guides/mpesa-payment-status">
            <h3>Receive M-Pesa payment status</h3>
            <p>How a deposit is paid, and how you find out.</p>
          </Link>
        </li>
        <li>
          <Link className="card" href="/guides/export-your-data">
            <h3>Export your data as CSV</h3>
            <p>Bookings, clients and weekly payouts as spreadsheets.</p>
          </Link>
        </li>
        <li>
          <Link className="card" href="/guides/upload-a-logo">
            <h3>Upload a logo</h3>
            <p>PNG or JPEG, 400 KB or less.</p>
          </Link>
        </li>
        <li>
          <Link className="card" href="/guides/webhooks">
            <h3>Webhooks</h3>
            <p>Not available yet. What exists and what is planned.</p>
          </Link>
        </li>
      </ul>
    </div>
  );
}

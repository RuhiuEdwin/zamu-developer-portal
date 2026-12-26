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
          <Link className="card" href="/guides/rate-limits-and-idempotency">
            <h3>Rate limits and Idempotency-Key</h3>
            <p>Retry safely, and what a 429 means.</p>
          </Link>
        </li>
        <li>
          <Link className="card" href="/guides/recurring-bookings">
            <h3>Recurring bookings</h3>
            <p>One call books a weekly, fortnightly or monthly series. Studio and Business.</p>
          </Link>
        </li>
        <li>
          <Link className="card" href="/guides/packages">
            <h3>Packages</h3>
            <p>Sessions for a price, recorded as a sale. Studio and Business.</p>
          </Link>
        </li>
        <li>
          <Link className="card" href="/guides/waitlist">
            <h3>Waitlist</h3>
            <p>Offer a freed time to the first client who fits. Studio and Business.</p>
          </Link>
        </li>
        <li>
          <Link className="card" href="/guides/no-show-protection">
            <h3>No-show protection</h3>
            <p>Counts and flags on every plan, a deposit policy on Studio and Business.</p>
          </Link>
        </li>
        <li>
          <Link className="card" href="/guides/templates">
            <h3>Templates</h3>
            <p>Set a shop up from a salon, barber, clinic, consultancy, law or spa preset.</p>
          </Link>
        </li>
        <li>
          <Link className="card" href="/guides/calendar-feed">
            <h3>Calendar feed</h3>
            <p>A private address for Google, Outlook or Apple Calendar.</p>
          </Link>
        </li>
        <li>
          <Link className="card" href="/guides/whatsapp-booking">
            <h3>Booking by WhatsApp</h3>
            <p>A simulation today. Nothing talks to WhatsApp yet.</p>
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

import type { Metadata } from 'next';
import { Callout } from '@/components/Callout';
import { FeatureFacts } from '@/components/FeatureFacts';
import { OpExample } from '@/components/OpExample';

export const metadata: Metadata = {
  title: 'Calendar feed',
  description: 'A private calendar address a person can subscribe to from Google Calendar, Outlook or Apple Calendar.'
};

export default function CalendarFeed() {
  return (
    <div className="prose">
      <p className="eyebrow">Guide</p>
      <h1>Calendar feed</h1>
      <p className="lead">
        Each person who takes bookings can have one private calendar address. Paste it into Google Calendar, Outlook or
        Apple Calendar to see their bookings and blocked time. It is read only and one way.
      </p>
      <FeatureFacts
        status={
          <>
            Built in the API, one way only. Two-way sync with Google or Outlook is planned and needs credentials that
            are not set up.
          </>
        }
        plans="Every plan. The owner or a manager can make one for anyone; a person can make their own."
        notes="The file carries the service and the client's first name only: no phone, email or note."
      />

      <h2>Make the address</h2>
      <p>
        The address is returned <strong>once</strong>, in <code>url</code>; only a hash is stored. Making another
        replaces it and the old one stops working at once. <code>revokeCalendarFeed</code> removes it.
      </p>
      <OpExample id="createCalendarFeed" response="201" />
      <Callout kind="internal" title="Treat the address as a password">
        Anyone who holds it can read that person&apos;s bookings. Do not log it or put it in a page that others can see.
      </Callout>

      <h2>What a calendar app reads</h2>
      <p>
        The file has pending, confirmed, arrived, in-progress and completed bookings from 30 days back to 180 days
        ahead, and blocked time, in <code>Africa/Nairobi</code>. Pending bookings are tentative. A moved booking updates
        the same event and a cancelled one leaves the file. The refresh hint is one hour; a reader that sends{' '}
        <code>If-None-Match</code> gets 304 when nothing changed. No key is needed: the address is the credential, and a
        wrong or replaced one is a plain 404.
      </p>
      <OpExample id="getCalendarFeedFile" />
    </div>
  );
}

import type { Metadata } from 'next';
import Link from 'next/link';
import { Callout } from '@/components/Callout';
import { OpExample } from '@/components/OpExample';

export const metadata: Metadata = {
  title: 'Upload a logo',
  description: 'Send a shop logo as a PNG or JPEG of 400 KB or less, and how it is served on the booking page.'
};

export default function UploadALogo() {
  return (
    <div className="prose">
      <p className="eyebrow">Guide</p>
      <h1>Upload a logo</h1>
      <p className="lead">
        Send the picture itself as the request body. The API stores it and gives back a stable address for the booking
        page.
      </p>

      <Callout title="PNG or JPEG only">
        SVG is refused because it can carry script. WebP is refused because the picture the booking page shares on
        WhatsApp and social media cannot draw it. Both answer 422 with a plain message.
      </Callout>

      <h2>Send it</h2>
      <p>
        <code>PUT</code> the file with its own <code>Content-Type</code> (<code>image/png</code> or{' '}
        <code>image/jpeg</code>). It is not JSON and not a form. The signed-in person needs the <code>brand:full</code>{' '}
        permission.
      </p>
      <OpExample id="uploadShopLogo" />

      <h2>The rules</h2>
      <ul>
        <li>The first bytes of the file must agree with the Content-Type. A PNG sent as JPEG is refused.</li>
        <li>
          400 KB or less. A larger file answers 422 <code>validation_failed</code> with <code>errors[0].field</code> set
          to <code>logo</code> and the size in the message.
        </li>
        <li>
          Over 1 MB the API refuses before reading the file: 422 with &ldquo;That upload is too large. Send a smaller
          file.&rdquo; and no <code>errors</code> list. It is never 413.
        </li>
        <li>
          503 <code>setup_required</code> while file storage is not connected on that deployment.
        </li>
      </ul>

      <h2>What you get back</h2>
      <p>
        The shop&apos;s brand, with <code>logo_url</code>: the https address the booking page uses. The file is served
        by a public route that needs no key, because an image tag cannot send one.
      </p>
      <OpExample id="getPublicShopLogo" />
      <p>
        That route answers 404 when the shop has no logo, is suspended or does not exist, and is cached for a day. The{' '}
        <code>v</code> value on the address changes whenever the logo does, so a new upload shows at once. See also the{' '}
        <Link href="/authentication#rate-limits">rate limits</Link>.
      </p>
    </div>
  );
}

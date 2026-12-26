import type { Metadata } from 'next';
import { Callout } from '@/components/Callout';
import { CodeBlock } from '@/components/CodeBlock';
import { SITE } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Request an API key',
  description: 'How to ask Zamu for an API key, and what to include so the request can be answered.'
};

const REQUEST = `Subject: API key request

Business or company:
What you are building (one or two lines):
Realm you need: public (booking pages) or shop (dashboard)
Environment: test or production
Server address(es) the calls will come from (for the key's IP allowlist):
Expected calls a day, roughly:
Contact person and phone:`;

export default function RequestAccess() {
  const mail = SITE.contactEmail;
  return (
    <div className="prose">
      <p className="eyebrow">Start</p>
      <h1>Request an API key</h1>
      <p className="lead">
        Zamu creates keys, one per app and environment. The API has no endpoint for it and nothing on this site issues
        them. There is no sandbox or test key yet.
      </p>

      <h2>Send this</h2>
      <p>Copy the list, fill it in and send it to Zamu:</p>
      <CodeBlock label="Request" code={REQUEST} />
      {mail ? (
        <p>
          <a className="btn btn-primary" href={`mailto:${mail}?subject=${encodeURIComponent('API key request')}`}>
            Email {mail}
          </a>
        </p>
      ) : (
        <Callout kind="dev" title="Contact address not published yet">
          This site has no contact address set, so there is nowhere to send the request from here. Until one is
          published, ask the person at Zamu who pointed you to this site.
        </Callout>
      )}

      <h2>What happens next</h2>
      <ul>
        <li>
          Zamu replies to each request. How long that takes, and what checks are made before a key is issued, are not
          set out here yet, so do not plan around a date.
        </li>
        <li>
          A key has one audience, <code>public</code> or <code>shop</code>, and can be limited to the server addresses
          you give. A call from outside the list gets 401. See <a href="/authentication#keys">Authentication</a>.
        </li>
        <li>
          The key is shown once, when it is made. Keep it in an environment variable on your server, never in a browser.
        </li>
        <li>Keys rotate every 90 days and at once if one leaks.</li>
      </ul>

      <h2>Before you ask</h2>
      <ul>
        <li>
          Read the <a href="/guides/take-a-booking">booking guide</a> to see whether the public realm is what you need.
        </li>
        <li>
          A shop key acts for a signed-in person of one shop, and today it is held by the shop dashboard. Say what you
          need and Zamu will say which key fits.
        </li>
        <li>
          Payments and messages go through providers that are simulations today. Anything that needs a real M-Pesa
          prompt or a real message is marked <strong style={{ display: 'inline' }}>In development</strong>.
        </li>
      </ul>
    </div>
  );
}

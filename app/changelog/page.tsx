import type { Metadata } from 'next';
import { CHANGELOG } from '@/content/changelog';

export const metadata: Metadata = { title: 'Changelog', description: 'What changed in the Zamu API, newest first.' };

const fmt = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

export default function Changelog() {
  return (
    <div className="prose">
      <p className="eyebrow">Reference</p>
      <h1>Changelog</h1>
      <p className="lead">
        What changed in the API, newest first. Seeded from the API repository&apos;s history from 31 October to 13
        November 2026, then kept by hand from the API&apos;s decision log. Only what an outside builder can see is
        listed. Within <code>/v1</code> the API only adds.
      </p>
      <ol className="log">
        {CHANGELOG.map((e) => (
          <li key={`${e.date}-${e.title}`}>
            <time dateTime={e.date}>{fmt.format(new Date(`${e.date}T00:00:00Z`))}</time>
            <div>
              <h2>{e.title}</h2>
              <p className="muted">{e.summary}</p>
              <ul>
                {e.items.map((it) => (
                  <li key={it}>{it}</li>
                ))}
              </ul>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

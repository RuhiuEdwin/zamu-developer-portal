import type { Metadata } from 'next';
import Link from 'next/link';
import { Callout } from '@/components/Callout';
import { getSpec } from '@/lib/spec';

export const metadata: Metadata = {
  title: 'API reference',
  description: 'Every operation in the Zamu API, grouped by tag, generated from openapi.yaml.'
};

export default function ReferencePage() {
  const spec = getSpec();
  const open = spec.realms.filter((r) => !r.internal);
  const internal = spec.realms.filter((r) => r.internal);
  return (
    <div className="prose">
      <p className="eyebrow">Reference</p>
      <h1>API reference</h1>
      <p className="lead">
        Generated from the API&apos;s <code>openapi.yaml</code> (OpenAPI {spec.openapi}, API version {spec.version})
        when this site is built. {spec.stats.operations} operations in {spec.stats.tags} groups. Use the search box to
        jump to an operation by name or path.
      </p>
      <ul className="stats">
        <li className="stat">
          <b>{spec.stats.operations}</b>
          <span>operations</span>
        </li>
        <li className="stat">
          <b>{spec.stats.byStatus['built-ui'] ?? 0}</b>
          <span>used by an app today</span>
        </li>
        <li className="stat">
          <b>{spec.stats.byStatus.planned ?? 0}</b>
          <span>planned, no screen yet</span>
        </li>
        <li className="stat">
          <b>{spec.stats.schemas}</b>
          <span>schemas</span>
        </li>
      </ul>

      {open.map((r) => (
        <section key={r.realm} aria-labelledby={`r-${r.realm}`}>
          <h2 id={`r-${r.realm}`}>
            {r.label} <span className="muted small">{r.count} operations</span>
          </h2>
          <p className="muted">{r.blurb}</p>
          <ul className="cards">
            {r.tags.map((t) => (
              <li key={t.slug}>
                <Link className="card" href={`/reference/${t.slug}`}>
                  <h3>{t.name}</h3>
                  <p>
                    {t.description} <span className="small">({t.operations.length})</span>
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}

      {internal.map((r) => (
        <details key={r.realm} className="op" style={{ marginTop: 32 }}>
          <summary>
            <span className="badge b-internal">Internal</span>
            <span className="sum" style={{ gridColumn: 'auto' }}>
              <strong>{r.label} console</strong>{' '}
              <span className="muted">{r.count} operations. Collapsed by default.</span>
            </span>
          </summary>
          <div className="op-body">
            <Callout kind="internal" title="Internal">
              The admin realm serves the Zamu staff console. It is documented because it is in the spec, but it is not
              part of the integration surface and its keys are not issued to integrators.
            </Callout>
            <ul className="cards">
              {r.tags.map((t) => (
                <li key={t.slug}>
                  <Link className="card" href={`/reference/${t.slug}`}>
                    <h3>{t.name}</h3>
                    <p>
                      {t.description} <span className="small">({t.operations.length})</span>
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </details>
      ))}
    </div>
  );
}

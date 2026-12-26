import { IN_DEVELOPMENT } from '@/content/in-development';
import { curlFor, KEY_ENV } from '@/lib/openapi/curl';
import { exampleFor } from '@/lib/openapi/example';
import type { Operation, Spec } from '@/lib/openapi/types';
import { CodeBlock } from './CodeBlock';
import { SchemaView } from './SchemaView';

const STATUS_LABEL: Record<string, string> = {
  'built-ui': 'Built. A Zamu app uses it today.',
  planned: 'Built in the API. No Zamu screen calls it yet.'
};

export function OperationBadges({ op }: { op: Operation }) {
  return (
    <>
      {op.internal ? <span className="badge b-internal">Internal</span> : null}
      {IN_DEVELOPMENT[op.id] ? <span className="badge b-dev">In development</span> : null}
      {op.status === 'planned' ? <span className="badge b-planned">No screen yet</span> : null}
      {op.idempotent ? <span className="badge b-idem">Idempotency-Key</span> : null}
    </>
  );
}

function pretty(value: unknown): string {
  return JSON.stringify(value, null, 2);
}

export function OperationView({ op, spec, open }: { op: Operation; spec: Spec; open?: boolean }) {
  const dev = IN_DEVELOPMENT[op.id];
  const params = op.parameters.filter((p) => p.in !== 'header' || p.name !== 'X-Request-Id');
  const reqExample = op.body ? (op.body.examples[0]?.value ?? exampleFor(op.body.schema, spec.components)) : undefined;

  return (
    <details className="op" id={op.id} open={open}>
      <summary>
        <span className={`method m-${op.method}`}>{op.method.toUpperCase()}</span>
        <span className="path">{op.path}</span>
        <span className="sum">{op.summary}</span>
        <span className="badges">
          <OperationBadges op={op} />
        </span>
      </summary>
      <div className="op-body">
        {op.internal ? (
          <div className="callout internal" role="note" style={{ marginTop: 12 }}>
            <strong>Internal</strong>This operation belongs to the Zamu staff console. It is documented for completeness
            and is not part of the integration surface.
          </div>
        ) : null}
        {dev ? (
          <div className="callout dev" role="note" style={{ marginTop: 12 }}>
            <strong>In development</strong>
            {dev}
          </div>
        ) : null}
        <p>
          <code>{op.id}</code>
          <a className="op-link" href={`#${op.id}`}>
            Link to this operation
          </a>
        </p>
        {op.description ? <p>{op.description}</p> : null}

        <dl className="meta">
          <dt>Needs</dt>
          <dd>
            <code>{op.permission}</code>
          </dd>
          <dt>Audit action</dt>
          <dd>{op.audit === 'none' ? 'None (not audited)' : <code>{op.audit}</code>}</dd>
          <dt>Key</dt>
          <dd>
            {op.security.length
              ? op.security
                  .map((s) => <code key={s}>{s}</code>)
                  .reduce<React.ReactNode[]>((a, c, i) => (i ? [...a, ' or ', c] : [c]), [])
              : 'None'}
          </dd>
          <dt>Idempotency-Key</dt>
          <dd>{op.idempotent ? 'Required' : 'Not needed'}</dd>
          <dt>Status</dt>
          <dd>{STATUS_LABEL[op.status] ?? op.status}</dd>
        </dl>

        {params.length ? (
          <>
            <h4>Parameters</h4>
            <div className="tablewrap">
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>In</th>
                    <th>Type</th>
                    <th>Notes</th>
                  </tr>
                </thead>
                <tbody>
                  {params.map((p) => (
                    <tr key={`${p.in}-${p.name}`}>
                      <td>
                        <code>{p.name}</code>
                        {p.required ? (
                          <span className="rq" style={{ color: 'var(--bad)', fontSize: 12, fontWeight: 600 }}>
                            {' '}
                            required
                          </span>
                        ) : null}
                      </td>
                      <td>{p.in}</td>
                      <td>
                        <div>
                          <SchemaView schema={p.schema} components={spec.components} />
                        </div>
                      </td>
                      <td>{p.description}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        ) : null}

        {op.body ? (
          <>
            <h4>
              Request body{' '}
              <span className="muted small">
                {op.body.contentType}
                {op.body.required ? ', required' : ''}
              </span>
            </h4>
            {op.body.schema.format === 'binary' ? (
              <p className="muted small">The file itself, sent as the whole request body. It is not JSON.</p>
            ) : (
              <>
                <SchemaView schema={op.body.schema} components={spec.components} />
                <CodeBlock
                  label={op.body.examples[0] ? `Request example: ${op.body.examples[0].name}` : 'Request example'}
                  code={pretty(reqExample)}
                />
              </>
            )}
          </>
        ) : null}

        <h4>Responses</h4>
        {op.responses.map((r) => {
          const ex =
            r.examples[0]?.value ??
            (r.schema && r.status.startsWith('2') ? exampleFor(r.schema, spec.components) : undefined);
          return (
            <details className="res" key={r.status} open={r.status.startsWith('2')}>
              <summary>
                <span className={`status s${r.status[0]}`}>{r.status}</span>
                {r.description}
                {r.contentType ? <span className="muted small"> {r.contentType}</span> : null}
              </summary>
              {r.headers.length ? (
                <ul className="muted small">
                  {r.headers.map((h) => (
                    <li key={h.name}>
                      <code>{h.name}</code>: {h.description}
                    </li>
                  ))}
                </ul>
              ) : null}
              {r.schema ? <SchemaView schema={r.schema} components={spec.components} /> : null}
              {ex !== undefined ? (
                <CodeBlock
                  label={r.examples[0] ? `Response example: ${r.examples[0].name}` : 'Example shape'}
                  code={pretty(ex)}
                />
              ) : null}
            </details>
          );
        })}

        <h4>Example</h4>
        <CodeBlock label="curl" code={curlFor(op, spec)} />
        {op.security[0] ? (
          <p className="muted small">
            <code>${KEY_ENV[op.security[0]]}</code> is your key and is never written into code. Values shown are
            samples.
          </p>
        ) : null}
      </div>
    </details>
  );
}

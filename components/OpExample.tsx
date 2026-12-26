import Link from 'next/link';
import { curlFor } from '@/lib/openapi/curl';
import { exampleFor } from '@/lib/openapi/example';
import { getSpec } from '@/lib/spec';
import { CodeBlock } from './CodeBlock';

/**
 * A curl command and, when asked, a response, built from the spec at build time so a guide cannot drift from the
 * reference. A response the spec gives as a named example is shown as it is; otherwise the shape is built from the
 * response schema and labelled so.
 */
export function OpExample({ id, response, curl = true }: { id: string; response?: string; curl?: boolean }) {
  const spec = getSpec();
  const op = spec.operations.find((o) => o.id === id);
  if (!op) throw new Error(`Guide refers to ${id}, which is not in the published spec`);
  const res = response ? op.responses.find((r) => r.status === response) : undefined;
  if (response && !res) throw new Error(`${id} has no ${response} response in the spec`);
  const example = res?.examples[0];
  const shape = res && !example && res.schema ? exampleFor(res.schema, spec.components) : undefined;
  return (
    <>
      {curl ? <CodeBlock label={`${op.method.toUpperCase()} ${op.path}`} code={curlFor(op, spec)} /> : null}
      {example ? <CodeBlock label={`${response} response`} code={JSON.stringify(example.value, null, 2)} /> : null}
      {shape !== undefined && shape !== null ? (
        <CodeBlock label={`${response} response (shape from the schema)`} code={JSON.stringify(shape, null, 2)} />
      ) : null}
      <p className="muted small">
        Full details: <Link href={`/reference/${op.tagSlug}#${op.id}`}>{op.id}</Link> in the reference.
      </p>
    </>
  );
}

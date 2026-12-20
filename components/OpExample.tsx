import Link from 'next/link';
import { curlFor } from '@/lib/openapi/curl';
import { getSpec } from '@/lib/spec';
import { CodeBlock } from './CodeBlock';

/** A curl command, built from the spec at build time so a guide cannot drift from the reference. */
export function OpExample({ id, response }: { id: string; response?: string }) {
  const spec = getSpec();
  const op = spec.operations.find((o) => o.id === id);
  if (!op) throw new Error(`Guide refers to ${id}, which is not in the spec`);
  const res = response ? op.responses.find((r) => r.status === response) : undefined;
  const example = res?.examples[0];
  return (
    <>
      <CodeBlock label={`${op.method.toUpperCase()} ${op.path}`} code={curlFor(op, spec)} />
      {example ? <CodeBlock label={`${response} response`} code={JSON.stringify(example.value, null, 2)} /> : null}
      <p className="muted small">
        Full details: <Link href={`/reference/${op.tagSlug}#${op.id}`}>{op.id}</Link> in the reference.
      </p>
    </>
  );
}

import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Callout } from '@/components/Callout';
import { ExpandAll, HashOpen } from '@/components/OperationControls';
import { OperationView } from '@/components/OperationView';
import { getSpec } from '@/lib/spec';

type Props = { params: Promise<{ tag: string }> };

export function generateStaticParams() {
  return getSpec().tags.map((t) => ({ tag: t.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { tag } = await params;
  const group = getSpec().tags.find((t) => t.slug === tag);
  return group ? { title: `${group.name}${group.internal ? ' (internal)' : ''}`, description: group.description } : {};
}

export default async function TagPage({ params }: Props) {
  const { tag } = await params;
  const spec = getSpec();
  const group = spec.tags.find((t) => t.slug === tag);
  if (!group) notFound();
  const realm = spec.realms.find((r) => r.realm === group.realm);

  return (
    <div className="prose">
      <HashOpen />
      <p className="eyebrow">
        {realm?.label} realm {group.internal ? <span className="badge b-internal">Internal</span> : null}
      </p>
      <h1>{group.name}</h1>
      <p className="lead">{group.description}</p>
      {group.internal ? (
        <Callout kind="internal" title="Internal">
          These operations belong to the Zamu staff console and are collapsed by default. They are not part of the
          integration surface.
        </Callout>
      ) : null}
      <div className="opbar">
        <ExpandAll />
        <span className="muted small" style={{ alignSelf: 'center' }}>
          {group.operations.length} operations
        </span>
      </div>
      <div className="ops">
        {group.operations.map((op) => (
          <OperationView key={op.id} op={op} spec={spec} open={group.realm === 'public'} />
        ))}
      </div>
    </div>
  );
}

import type { ReactNode } from 'react';

/** The three things a reader needs first on a feature guide: how far it is built, which plans have it, what is not so. */
export function FeatureFacts({ status, plans, notes }: { status: ReactNode; plans: ReactNode; notes?: ReactNode }) {
  return (
    <dl className="facts">
      <dt>Status</dt>
      <dd>{status}</dd>
      <dt>Plans</dt>
      <dd>{plans}</dd>
      {notes ? (
        <>
          <dt>Limits</dt>
          <dd>{notes}</dd>
        </>
      ) : null}
    </dl>
  );
}

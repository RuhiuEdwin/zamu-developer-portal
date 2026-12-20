import type { ReactNode } from 'react';

export function Callout({
  kind = 'note',
  title,
  children
}: {
  kind?: 'note' | 'dev' | 'internal';
  title?: string;
  children: ReactNode;
}) {
  return (
    <div className={`callout ${kind === 'note' ? '' : kind}`} role="note">
      {title ? <strong>{title}</strong> : null}
      {children}
    </div>
  );
}

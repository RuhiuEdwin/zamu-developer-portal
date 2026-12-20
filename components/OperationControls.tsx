'use client';

import { useEffect } from 'react';

function allOps(): HTMLDetailsElement[] {
  return Array.from(document.querySelectorAll<HTMLDetailsElement>('details.op'));
}

/** Opens the operation named in the URL hash, now and whenever the hash changes, then scrolls to it. */
export function HashOpen() {
  useEffect(() => {
    function openFromHash() {
      const id = decodeURIComponent(window.location.hash.slice(1));
      if (!id) return;
      const el = document.getElementById(id);
      if (el instanceof HTMLDetailsElement && el.classList.contains('op')) {
        el.open = true;
        el.scrollIntoView({ block: 'start' });
      }
    }
    openFromHash();
    window.addEventListener('hashchange', openFromHash);
    return () => window.removeEventListener('hashchange', openFromHash);
  }, []);
  return null;
}

export function ExpandAll() {
  return (
    <div className="row" role="group" aria-label="Operations">
      <button type="button" className="btn" onClick={() => allOps().forEach((d) => (d.open = true))}>
        Expand all
      </button>
      <button type="button" className="btn" onClick={() => allOps().forEach((d) => (d.open = false))}>
        Collapse all
      </button>
    </div>
  );
}

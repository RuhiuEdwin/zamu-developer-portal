'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import type { NavSection } from '@/lib/nav';

export function Sidebar({ sections }: { sections: NavSection[] }) {
  const pathname = usePathname();
  // The menu is open only for the page it was opened on, so following a link closes it without an effect.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;

  const current = (href: string) =>
    href === '/' || href === '/reference' ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <aside className="side" aria-label="Documentation">
      <button
        type="button"
        className="menu-btn"
        aria-expanded={open}
        aria-controls="docs-nav"
        onClick={() => setOpenOn(open ? null : pathname)}
      >
        <span>Menu</span>
        <span aria-hidden="true">{open ? 'Close' : 'Browse'}</span>
      </button>
      <nav id="docs-nav" className={open ? 'open' : ''}>
        {sections.map((s) => {
          const inner = s.groups.map((g, i) => (
            <div key={i}>
              {g.title ? <p className="nav-sub">{g.title}</p> : null}
              <ul>
                {g.items.map((it) => (
                  <li key={it.href}>
                    {it.download ? (
                      <a href={it.href} download>
                        <span>{it.label}</span>
                      </a>
                    ) : (
                      <Link href={it.href} aria-current={current(it.href) ? 'page' : undefined}>
                        <span>{it.label}</span>
                        {it.count !== undefined ? <span className="n">{it.count}</span> : null}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ));
          return (
            <div className="nav-sec" key={s.title}>
              {s.collapsible ? (
                <details open={s.groups.some((g) => g.items.some((it) => current(it.href)))}>
                  <summary>{s.title}</summary>
                  {inner}
                </details>
              ) : (
                <>
                  <h2>{s.title}</h2>
                  {inner}
                </>
              )}
            </div>
          );
        })}
      </nav>
    </aside>
  );
}

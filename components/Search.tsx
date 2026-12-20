'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useId, useMemo, useRef, useState } from 'react';
import { searchIndex, type SearchEntry } from '@/lib/openapi/search';

/** Search over pages and every operation. The index is a static file fetched on first focus, so pages stay light. */
export function Search() {
  const router = useRouter();
  const listId = useId();
  const [index, setIndex] = useState<SearchEntry[] | null>(null);
  const [q, setQ] = useState('');
  const [active, setActive] = useState(0);
  const [dismissed, setDismissed] = useState(false);
  const loading = useRef(false);

  async function load() {
    if (index || loading.current) return;
    loading.current = true;
    try {
      const res = await fetch('/search-index.json');
      setIndex((await res.json()) as SearchEntry[]);
    } catch {
      loading.current = false;
    }
  }

  const results = useMemo(() => (index ? searchIndex(index, q, 10) : []), [index, q]);
  const showList = q.trim().length > 0 && !dismissed;

  function go(e: SearchEntry) {
    setDismissed(true);
    setQ('');
    router.push(e.href);
  }

  return (
    <div className="search" role="search">
      <label className="sr" htmlFor={`${listId}-in`}>
        Search the docs and API reference
      </label>
      <input
        id={`${listId}-in`}
        type="search"
        placeholder="Search docs and operations"
        autoComplete="off"
        value={q}
        role="combobox"
        aria-expanded={showList}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={showList && results[active] ? `${listId}-${active}` : undefined}
        onFocus={() => {
          void load();
          setDismissed(false);
        }}
        onChange={(e) => {
          setQ(e.target.value);
          setActive(0);
          setDismissed(false);
        }}
        onBlur={() => setTimeout(() => setDismissed(true), 150)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') {
            e.preventDefault();
            setActive((a) => Math.min(a + 1, results.length - 1));
          } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setActive((a) => Math.max(a - 1, 0));
          } else if (e.key === 'Enter' && results[active]) {
            e.preventDefault();
            go(results[active]);
          } else if (e.key === 'Escape') {
            setDismissed(true);
          }
        }}
      />
      {showList ? (
        results.length ? (
          <ul className="search-list" id={listId} role="listbox" aria-label="Search results">
            {results.map((r, i) => (
              <li key={r.href} id={`${listId}-${i}`} role="option" aria-selected={i === active}>
                <Link
                  href={r.href}
                  onClick={() => {
                    setDismissed(true);
                    setQ('');
                  }}
                >
                  <span className="s-title">{r.title}</span>
                  <span className="s-detail">{r.detail}</span>
                  <span className="s-group">{r.group}</span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <div className="search-list search-empty" id={listId} role="status">
            {index ? `No match for "${q}".` : 'Loading the index'}
          </div>
        )
      ) : null}
    </div>
  );
}

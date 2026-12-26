import type { Metadata, Viewport } from 'next';
import { Figtree, Instrument_Serif } from 'next/font/google';
import Link from 'next/link';
import { Logo } from '@/components/Logo';
import { Search } from '@/components/Search';
import { Sidebar } from '@/components/Sidebar';
import { buildNav } from '@/lib/nav';
import { SITE } from '@/lib/site';
import { getSpec } from '@/lib/spec';
import '@/styles/globals.css';

const display = Instrument_Serif({ subsets: ['latin'], weight: '400', display: 'swap', variable: '--font-display' });
const sans = Figtree({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
  variable: '--font-sans'
});

export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#f5b800' };

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: SITE.name, template: `%s | ${SITE.name}` },
  description: SITE.description,
  applicationName: SITE.name,
  openGraph: {
    type: 'website',
    siteName: SITE.name,
    locale: SITE.locale,
    title: SITE.name,
    description: SITE.description
  }
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const spec = getSpec();
  return (
    <html lang={SITE.lang} className={`${display.variable} ${sans.variable}`}>
      <body>
        <a className="skip" href="#content">
          Skip to content
        </a>
        <header className="top">
          <div className="top-in">
            <Link
              href="/"
              className="logo-link"
              aria-label="Zamu developers home"
              style={{ textDecoration: 'none', color: 'inherit' }}
            >
              <Logo size={30} />
            </Link>
            <span className="tag">Developers</span>
            <Search />
            <nav className="top-links" aria-label="Primary">
              <Link href="/reference">Reference</Link>
              <Link href="/request-access">Get a key</Link>
              <Link href="/changelog" className="hide-sm">
                Changelog
              </Link>
            </nav>
          </div>
        </header>
        <div className="shell">
          <Sidebar sections={buildNav(spec)} />
          <main id="content" className="main">
            {children}
          </main>
        </div>
        <footer className="foot">
          <div className="foot-in">
            <span>
              Zamu API {spec.version} · OpenAPI {spec.openapi} · {spec.stats.operations} operations ·{' '}
              <a href="/openapi.yaml" download>
                openapi.yaml
              </a>
            </span>
            <span>Zamu never holds the money: payments go straight to each shop&apos;s own till.</span>
          </div>
        </footer>
      </body>
    </html>
  );
}

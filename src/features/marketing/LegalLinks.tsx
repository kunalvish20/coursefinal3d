import { MarketingLink as Link } from './adapters';
import { LEGAL_PAGES } from './config/legal';

export function LegalLinks() {
  return <nav className="legal-links" aria-label="Legal and support">
    {LEGAL_PAGES.map(page => <Link key={page.href} href={page.href}>{page.label}</Link>)}
  </nav>;
}

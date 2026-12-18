import { MarketingLink as Link } from '../adapters';
import { BRAND_CONFIG } from '../config/brand';
import { LegalLinks } from '../LegalLinks';
import './legal.css';

type Section = { title: string; paragraphs?: readonly string[]; bullets?: readonly string[] };

export function LegalPage({ eyebrow, title, intro, sections }: {
  eyebrow: string;
  title: string;
  intro: string;
  sections: readonly Section[];
}) {
  return <div className="legal-page">
    <header className="legal-header">
      <Link href="/" className="legal-brand"><span>3D</span><strong>3D Printing <em>Millionaire</em></strong></Link>
      <Link href="/" className="legal-home">Back to course ↗</Link>
    </header>
    <main className="legal-main">
      <div className="legal-hero">
        <span className="legal-eyebrow">{eyebrow}</span>
        <h1>{title}</h1>
        <p>{intro}</p>
        <small>Last updated: 12 December 2026</small>
      </div>
      <div className="legal-body">
        {sections.map((section, index) => <section key={section.title} aria-labelledby={`legal-section-${index}`}>
          <span className="legal-number">{String(index + 1).padStart(2, '0')}</span>
          <div>
            <h2 id={`legal-section-${index}`}>{section.title}</h2>
            {section.paragraphs?.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
            {section.bullets && <ul>{section.bullets.map(bullet => <li key={bullet}>{bullet}</li>)}</ul>}
          </div>
        </section>)}
      </div>
      <aside className="legal-help">
        <div><span>NEED HELP?</span><h2>Talk to our team.</h2><p>For enrolment, payment, privacy, or refund questions, write to us from the email used at checkout.</p></div>
        <a href={`mailto:${BRAND_CONFIG.supportEmail}`}>{BRAND_CONFIG.supportEmail} ↗</a>
      </aside>
    </main>
    <footer className="legal-footer"><p>© 2026 {BRAND_CONFIG.name}</p><LegalLinks /></footer>
  </div>;
}

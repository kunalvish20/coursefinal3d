'use client';

import { DEVICE_PRODUCTS_IMAGE } from './config/assets';

import { MarketingImage as Image, MarketingLink as Link } from './adapters';
import { useCallback, useEffect, useRef, useState, type MouseEvent } from 'react';

import { course, INTRO_VIDEO_URL } from './config/program';
import { FACEBOOK_DISCLAIMER } from './config/brand';
import { useNavigate } from 'react-router-dom';
import { list } from '../../lib';
import { MobileEnrollBar } from './MobileEnrollBar';
import { useStickyEnrollment } from './useStickyEnrollment';
import { LegalLinks } from './LegalLinks';
import { PrinterBuildShowcase } from './PrinterBuildShowcase';


import './workshop.css';

const Cta = () => (
  <button className="sw5-btn" type="button" data-enroll>Start Your 3D Printing Business<span aria-hidden="true" className="sw5-arrow">↗</span></button>
);

const paths = [
  'M6 9V3h12v6M6 18H4V9h16v9h-2M6 14h12v7H6zM16 12h1',
  'M10 3a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM15 15l6 6',
  'M12 2l9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10',
  'M3 10v4h4l12 5V5L7 10zM7 14l2 6h3l-2-5',
  'M3 18l7-7 4 4 7-9M15 6h6v6',
  'M4 5h16v14H4zM10 9l5 3-5 3z',
  'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM9 9a3 3 0 0 1 6 0c0 2-3 2-3 4M12 17h.01',
  'M6 3h9l4 4v14H6zM14 3v5h5M9 12h7M9 16h7',
  'M8 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21v-2a6 6 0 0 1 12 0v2M16 4a4 4 0 0 1 0 8M17 14a5 5 0 0 1 5 5v2',
  'M20 7a9 9 0 1 0 1 8M20 3v5h-5',
  'M20 11a8 8 0 0 1-12 7l-5 2 2-5a8 8 0 1 1 15-4zM8 9c1 4 3 6 7 6',
  'M12 2l2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5z',
  'M3 8h18v4H3zM5 12v9h14v-9M12 8v13M12 8C4 8 5 1 9 4l3 4c8 0 7-7 3-4z',
  'M3 21V11l6 3V7l6 3V3h4v18z',
];
function LineIcon({ index }: { index: number }) { return <span className="sw5-line-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={paths[index]} /></svg></span>; }

function BonusArt({ index }: { index: number }) {
  if (index === 0) return <div className="bonus-art bonus-book" aria-hidden="true"><small>THE BUSINESS GUIDE</small><strong>3D PRINTING <em>MILLIONAIRE</em></strong><span>From one printer to a profitable brand</span><i /><i /><i /></div>;
  if (index === 1) return <div className="bonus-art bonus-call" aria-hidden="true"><div><span>● ● ●</span><b>● LIVE</b></div><section>{[0, 1, 2].map(n => <i key={n}><LineIcon index={8} /></i>)}</section><strong>Ask us anything</strong></div>;
  if (index === 2) return <div className="bonus-art bonus-ticket" aria-hidden="true"><small>DISCOUNT COUPONS</small><strong>₹15,000+</strong><span>Machines · Filaments · Tools</span></div>;
  if (index === 3) return <div className="bonus-art bonus-files" aria-hidden="true">{Array.from({ length: 24 }, (_, n) => <span key={n}><LineIcon index={[2, 5, 7, 11, 12, 13][n % 6]} /></span>)}</div>;
  return <div className="bonus-art bonus-printer" aria-hidden="true"><svg viewBox="0 0 330 220" fill="none"><defs><linearGradient id="printerFrame" x2="1" y2="1"><stop stopColor="#a7a8a5" /><stop offset="1" stopColor="#4b4c4c" /></linearGradient></defs><ellipse cx="166" cy="206" rx="128" ry="9" fill="#000" opacity=".5" /><path d="M60 180V32H270V180M60 94H270" stroke="url(#printerFrame)" strokeWidth="12" strokeLinejoin="round" /><circle cx="239" cy="23" r="22" fill="#d6a84d" /><circle cx="239" cy="23" r="15" stroke="#f7da8c" strokeWidth="2" /><circle cx="239" cy="23" r="7" fill="#24211a" /><path d="M238 23Q165 49 165 92" stroke="#e8e2d2" strokeWidth="2" /><rect x="146" y="83" width="38" height="40" rx="5" fill="#f4f2ec" /><rect x="154" y="92" width="22" height="20" rx="3" fill="#3a3a35" /><circle cx="165" cy="102" r="4" fill="#65ad8a" /><path d="M151 151h28l6 32h-40z" fill="#d9ad58" /><path d="M151 158h29m-31 8h33m-35 8h36" stroke="#f6dc94" /><rect x="43" y="181" width="244" height="24" rx="5" fill="#e5e4df" /><rect x="231" y="187" width="31" height="11" rx="2" fill="#305c4e" /></svg><span>WORTH<br />₹30K+</span></div>;
}

export function CourseLandingPage() {
  const headlineWords = course.hero.headline.split(' ');
  const navigate = useNavigate();
  const [enrollmentOpen, setEnrollmentOpen] = useState(false);
  const [courseError, setCourseError] = useState('');
  const closeEnrollment = useCallback(() => setEnrollmentOpen(false), []);
  const openEnrollment = useCallback(async () => {
    if (enrollmentOpen) return;
    setEnrollmentOpen(true);
    setCourseError('');
    try {
      const available = (await list('courses', {published: true})) || [];
      const configuredId = import.meta.env.VITE_LANDING_COURSE_ID?.trim();
      const explicit = configuredId ? available.find(c => String(c.id) === configuredId) : null;
      const matches = available.filter(c => /3d|printing|millionaire/i.test(`${c.title} ${c.category} ${c.description}`));
      const selected = explicit || matches[0] || (available.length === 1 ? available[0] : null);
      navigate(selected ? `/course/${encodeURIComponent(selected.id)}` : '/courses');
    } catch {
      navigate('/courses');
    } finally { setEnrollmentOpen(false); }
  }, [enrollmentOpen, navigate]);
  const onEnrolClick = (event: MouseEvent<HTMLDivElement>) => {
    if ((event.target as Element).closest('[data-enroll]')) {
      event.preventDefault();
      openEnrollment();
    }
  };
  const [videoModalOpen, setVideoModalOpen] = useState(false);
  const modalRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const stickyVisible = useStickyEnrollment(rootRef, '.sw5-hero-action button');
  useEffect(() => {
    const root = rootRef.current;
    if (!root || !('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('sw5-entered'); observer.unobserve(entry.target); }
    }), { threshold: 0.08 });
    root.querySelectorAll('main > section:not(.sw5-hero) > .sw5-w').forEach(el => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const dialog = modalRef.current;
    if (videoModalOpen && dialog && !dialog.open) dialog.showModal();
    if (!videoModalOpen && dialog?.open) dialog.close();
  }, [videoModalOpen]);

  return (
    <div className="sw5" ref={rootRef} onClickCapture={onEnrolClick}>
      <a className="sw5-skip" href="#main-content">Skip to content</a>
      {/* Section 01: Announcement Bar */}
      <div className="sw5-bar">
        <i aria-hidden="true" />
        <span className="sw5-bar-brand">{course.brand}</span>
        <span className="sw5-bar-promise">6 Hours of Modules &bull; Live 20 December</span>
      </div>

      <main id="main-content">
        {/* Sections 02-05: Hero, Brand Wordmark, Video & Trust Pills */}
        <section className="sw5-dark sw5-hero">
          <div className="sw5-w">
            <div className="sw5-logo-wrap" aria-label={course.brand}>
              <span className="sw5-logo-badge" aria-hidden="true">3D</span>
              <span className="sw5-logo-text">
                3D PRINTING <span className="sw5-gold">MILLIONAIRE</span>
              </span>
            </div>

            <h1 className="sw5-h1">
              {headlineWords.slice(0, 5).join(' ')}{' '}
              <span className="sw5-gold">{headlineWords.slice(5).join(' ')}</span>
            </h1>

            <p className="sw5-h1s">{course.hero.description}</p>

            <div className="sw5-vid sw5-intro" aria-label="Course introduction">
              {INTRO_VIDEO_URL ? <video controls playsInline preload="metadata" poster="/images/hero-course.webp" src={INTRO_VIDEO_URL} /> : <><Image src="/images/hero-course.webp" alt="3D printing and product design workstation" fill sizes="(max-width: 860px) 100vw, 780px" priority /><div className="sw5-intro-label"><span>THE COMPLETE MASTERCLASS</span><b>Learn. Create. Build.</b></div></>}
            </div>

            <div className="sw5-hero-action">
              <Cta />
              <p className="sw5-hero-proof">6 hours of modules &bull; Lifetime access &bull; Beginner friendly</p>
            </div>

            <div className="sw5-rate">
              <div className="sw5-rate-unified">
                <div className="sw5-rate-item">
                  <span className="sw5-rate-icon" aria-hidden="true">
                    <svg width="32" height="32" viewBox="0 0 36 36" fill="none">
                      <rect x="4" y="5" width="28" height="25" rx="3" stroke="#F2B93B" strokeWidth="2.2" />
                      <path d="M4 11H32" stroke="#F2B93B" strokeWidth="2" />
                      <path d="M18 11V16" stroke="#F2B93B" strokeWidth="2" strokeLinecap="round" />
                      <path d="M15 16H21L19.5 19.5H16.5L15 16Z" fill="#F2B93B" />
                      <path d="M18 20L23 22.75V27.25L18 30L13 27.25V22.75L18 20Z" stroke="#F2B93B" strokeWidth="1.8" strokeLinejoin="round" />
                      <path d="M13 22.75L18 25.5L23 22.75M18 25.5V30" stroke="#F2B93B" strokeWidth="1.6" strokeLinejoin="round" />
                      <path d="M7 30H29" stroke="#F2B93B" strokeWidth="2.2" strokeLinecap="round" />
                    </svg>
                  </span>
                  <div className="sw5-rate-body">
                    <span className="sw5-rate-title">6 Hours of Modules</span>
                    <span className="sw5-rate-gold">Millionaire Business Program</span>
                  </div>
                </div>

                <span className="sw5-rate-divider" aria-hidden="true" />

                <div className="sw5-rate-item">
                  <span className="sw5-rate-icon" aria-hidden="true">
                    <svg width="30" height="30" viewBox="0 0 32 32" fill="none">
                      <rect x="4" y="6" width="24" height="22" rx="3.5" stroke="#F2B93B" strokeWidth="2.2" />
                      <path d="M10 3.5V7.5M22 3.5V7.5M4 12H28" stroke="#F2B93B" strokeWidth="2.2" strokeLinecap="round" />
                      <rect x="8.5" y="15.5" width="3" height="3" rx="0.7" fill="#F2B93B" />
                      <rect x="14.5" y="15.5" width="3" height="3" rx="0.7" fill="#F2B93B" />
                      <rect x="20.5" y="15.5" width="3" height="3" rx="0.7" fill="#F2B93B" />
                      <rect x="8.5" y="21" width="3" height="3" rx="0.7" fill="#F2B93B" />
                      <rect x="14.5" y="21" width="3" height="3" rx="0.7" fill="#F2B93B" />
                      <rect x="20.5" y="21" width="3" height="3" rx="0.7" fill="#F2B93B" />
                    </svg>
                  </span>
                  <div className="sw5-rate-body">
                    <span className="sw5-rate-title">Live 20 December</span>
                    <span className="sw5-rate-meta">
                      <span>Self-Paced Access</span>
                      <span className="sw5-ondemand-badge">ON DEMAND</span>
                    </span>
                  </div>
                </div>

                <button type="button" className="sw5-rate-signup" data-enroll>
                  <span>Sign Up Now</span>
                  <span aria-hidden="true" className="sw5-arrow">↗</span>
                </button>
              </div>
            </div>

            <div className="sw5-att-line">
              <span className="sw5-att-rule" aria-hidden="true" />
              <p className="sw5-att">
                From 3D Printer to a Profitable Manufacturing Business — Self-Paced, Step-by-Step.
              </p>
              <span className="sw5-att-rule sw5-att-rule-r" aria-hidden="true" />
            </div>
          </div>
        </section>

        {/* Section 08: Business Opportunities 2-Column Grid */}
        <section className="sw5-sec sw5-cream sw5-c" id="opportunities">
          <div className="sw5-w">
            <h2 className="sw5-h2">{course.opportunities.heading}</h2>
            <p className="sw5-sub">{course.opportunities.description}</p>

            <div className="sw5-sof">
              {course.opportunities.items.map(([n, title, industry, desc, image]) => (
                <article className="sw5-sofc" key={n}>
                  <div className="sw5-sofc-thumb">
                    <Image
                      src={image}
                      alt={title}
                      fill
                      sizes="(max-width: 520px) 80px, 112px"
                    />
                  </div>
                  <div>
                    <small>{n} • {industry}</small>
                    <h3>{title}</h3>
                    <p>{desc}</p>
                  </div>
                </article>
              ))}
            </div>

            <div className="sw5-cta">
              <Cta />
            </div>
          </div>
        </section>

        {/* Section 07: Before vs After Comparison */}
        <section className="sw5-sand sw5-ba sw5-c">
          <div className="sw5-w">
            <h2 className="sw5-h2">
              From a complete beginner to{' '}
              <span className="sw5-hl">starting your own 3D printing business.</span>
            </h2>

            <div className="sw5-bag">
              <article className="sw5-bac">
                <h3>Before</h3>
                {course.transformation.before.map((item) => (
                  <div className="sw5-bai" key={item}>
                    <i aria-hidden="true">×</i>
                    <b>{item}</b>
                  </div>
                ))}
              </article>

              <div className="sw5-vs" aria-hidden="true">VS</div>

              <article className="sw5-bac af">
                <h3>After — Your Business Roadmap</h3>
                {course.transformation.after.map((item) => (
                  <div className="sw5-bai" key={item}>
                    <i aria-hidden="true">✓</i>
                    <b>{item}</b>
                  </div>
                ))}
              </article>
            </div>

            <div className="sw5-cta">
              <Cta />
            </div>
            <p className="sw5-fine">{course.transformation.disclaimer}</p>
          </div>
        </section>

        <section className="sw5-sec sw5-pillars-v2 sw5-c" id="pillars">
          <div className="sw5-w">
            <span className="sw5-pillars-pill">SIMPLE PROCESS</span>
            <h2 className="sw5-h2">
              The <span className="sw5-marker-hl">5 Pillars</span> Of Building A 3D Printing Business
            </h2>
            <p className="sw5-sub">{course.pillars.description}</p>
            <div className="sw5-pillar-grid">
              {course.pillars.items.map(([title, desc], index) => (
                <div className="sw5-pillar" key={title}>
                  <div className={`sw5-step-tile sw5-step-tile-${index + 1}`} aria-hidden="true">
                    {index === 4 ? (
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12 2.5l2.86 5.8 6.4.93-4.63 4.51 1.09 6.37L12 17.1l-5.72 3.01 1.09-6.37-4.63-4.51 6.4-.93L12 2.5z" />
                      </svg>
                    ) : (
                      <span>{index + 1}</span>
                    )}
                  </div>
                  <article className="sw5-pillar-card">
                    <small>{index === 4 ? 'FINAL STEP' : `STEP 0${index + 1}`}</small>
                    <h3>{title}</h3>
                    <p>{desc}</p>
                  </article>
                </div>
              ))}
            </div>
            <div className="sw5-tac"><h3 className="sw5-gold">{course.practical.heading}</h3><p>{course.practical.description}</p></div>
            <div className="sw5-cta"><Cta /></div>
          </div>
        </section>

        {/* Section 11: Founder Story Split (Cream, Image Right) */}
        <section className="sw5-sec sw5-cream" id="founder-story">
          <div className="sw5-w sw5-two">
            <div className="sw5-founder-copy">
              <span className="sw5-founder-tag">100% BOOTSTRAPPED</span>
              <h2 className="sw5-h2">My Journey: From 1 Printer To A <span className="sw5-hl">₹2 Crore</span> Brand.</h2>
              <p className="sw5-sub">{course.founderStory.description}</p>
              <ul className="sw5-chk">
                {course.founderStory.points.map((pt) => (
                  <li key={pt}>{pt}</li>
                ))}
              </ul>
              <div className="sw5-cta l">
                <button
                  type="button"
                  className="sw5-btn"
                  ref={triggerRef}
                  onClick={() => setVideoModalOpen(true)}
                >
                  {course.founderStory.cta}
                </button>
              </div>
            </div>

            <PrinterBuildShowcase />
          </div>
        </section>

        <section className="sw5-sec sw5-sand sw5-c" id="why-now">
          <div className="sw5-w">
            <h2 className="sw5-h2">Why <span className="sw5-orange">Now</span> Is the Best Time to Start</h2>
            <p className="sw5-sub">{course.whyNow.description}</p>
            <div className="sw5-why-grid">
              {course.whyNow.items.map(([num, title, desc, before, after], index) => <article className="sw5-fc sw5-why-card" key={num}><div className="sw5-reason-head"><LineIcon index={[0, 11, 12, 13][index]} /><div><small>REASON {num}</small><h3>{title}</h3></div></div><p>{desc}</p>{before ? <div className="sw5-compare"><div><small>BEFORE</small><s>{before}</s></div><span aria-hidden="true">→</span><div><small>NOW</small><strong>{after}</strong></div></div> : <><div className="sw5-categories">{course.whyNow.categories.map(category => <span key={category}>{category}</span>)}</div><b className="sw5-demand">The demand is already here. You just need to innovate.</b></>}</article>)}
            </div>
            <div className="sw5-why-summary"><div>{['Affordable tech', 'AI design', 'Huge demand', 'Ready infrastructure'].map((item, index) => <span key={item}>{index > 0 && <i>+</i>}<b>{item}</b></span>)}</div><strong>All four have <em>never lined up like this</em> before.</strong></div>
            <div className="sw5-cta"><Cta /></div>
          </div>
        </section>

        <section className="sw5-sec sw5-cream sw5-c" id="masterclass"><div className="sw5-w">
          <h2 className="sw5-h2">{course.masterclass.heading}</h2><p className="sw5-sub">{course.masterclass.description}</p>
          <div className="sw5-live-panel"><div><span className="sw5-live-tag">● LIVE MASTERCLASS</span><h3>6 Live Sessions. <span className="sw5-gold">Everything, Step by Step.</span></h3><p>Learn directly from us in 6 live sessions of up to 1 hour each. From choosing your machine to scaling your business, we cover the entire journey.</p></div><div className="sw5-live-stats">{[['6', 'Live sessions'], ['~1 hr', 'Per session'], ['+', 'Extra doubt-solving classes']].map(([value, label]) => <div key={label}><strong>{value}</strong><span>{label}</span></div>)}</div></div>
          <div className="sw5-benefits">{course.masterclass.items.map(([title, desc], index) => <article key={title}><LineIcon index={index + 5} /><div><h3>{title}</h3><p>{desc}</p></div></article>)}</div>
          <div className="sw5-cta"><Cta /></div>
        </div></section>

        {/* Section 12: Beginner Friendly (Dark, Image Left) */}
        <section className="sw5-sec sw5-dark w5f-d2">
          <div className="sw5-w sw5-two">
            <div>
              <h2 className="sw5-h2">
                You Don&apos;t Need To Be An Engineer.{' '}
                <span className="sw5-gold">You Need The Willingness To Build.</span>
              </h2>
              <p className="sw5-sub">{course.beginner.description}</p>
              <ul className="sw5-chk">
                {course.final.points.map((pt) => (
                  <li key={pt}>{pt}</li>
                ))}
              </ul>
              <div className="sw5-cta l">
                <Cta />
              </div>
            </div>

            <div className="sw5-d1img-wrap w5f-d2img">
              <Image
                src="/images/learning-print.webp"
                alt="3D printer creating physical products"
                fill
                sizes="(max-width: 860px) 100vw, 520px"
              />
            </div>
          </div>
        </section>

        {/* Section 13: Who Is This Course For? (3-Column Grid) */}
        <section className="sw5-sec sw5-cream sw5-c">
          <div className="sw5-w">
            <h2 className="sw5-h2">{course.audience.subheading}</h2>
            <p className="sw5-sub">{course.audience.description}</p>

            <div className="sw5-rv">
              {course.audience.items.map(([num, title, desc]) => (
                <article className="sw5-rc" key={num}>
                  <span className="sw5-rc-num">{num}</span>
                  <h3>{title}</h3>
                  <p>{desc}</p>
                </article>
              ))}
            </div>

            <div className="sw5-cta">
              <Cta />
            </div>
          </div>
        </section>

        <section className="sw5-sec sw5-dark sw5-c sw5-notfor" id="not-for"><div className="sw5-w">
          <span className="sw5-warning-tag">READ THIS BEFORE YOU JOIN</span><h2 className="sw5-h2">This Is <span>NOT</span> For You If…</h2><p className="sw5-sub">We&apos;d rather be honest now than waste your time later.</p>
          <div className="sw5-not-grid">
            {course.notFor.items.map(([title, desc]) => (
              <article key={title}>
                <div>
                  <i aria-hidden="true">
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                      <path d="M3 3l8 8M11 3l-8 8" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
                    </svg>
                  </i>
                  <small>NOT FOR YOU</small>
                </div>
                <h3>“{title}”</h3>
                <p>{desc}</p>
              </article>
            ))}
          </div>
          <div className="sw5-not-cta">
            <div className="sw5-not-cta-copy">
              <span className="sw5-not-cta-icon" aria-hidden="true">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path d="M3.2 8.4 6.4 11.6 12.8 4.6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
              <h3>But if you&apos;re ready to <span className="sw5-gold">learn, put in the work and take action,</span> this masterclass is built for you.</h3>
            </div>
            <Cta />
          </div>
        </div></section>

        {/* Section 14: Home Business Objection Handling (Cream) */}
        <section className="sw5-sec sw5-cream" id="home-business">
          <div className="sw5-w">
            <div className="sw5-two">
              <div>
                <span className="sw5-founder-tag">START FROM HOME</span>
                <h2 className="sw5-h2">{course.home.heading}</h2>
                <p className="sw5-sub">{course.home.description}</p>
                <ul className="sw5-chk">
                  {course.home.points.map((pt) => (
                    <li key={pt}>{pt}</li>
                  ))}
                </ul>
                <div className="sw5-home-callout">
                  <p>{course.home.support}</p>
                  <strong>{course.home.emphasis}</strong>
                </div>
              </div>

              <div className="sw5-home-frame">
                <div className="sw5-d1img-wrap">
                  <Image
                    src={DEVICE_PRODUCTS_IMAGE}
                    alt="3D printed products manufactured from home"
                    fill
                    sizes="(max-width: 860px) 100vw, 520px"
                  />
                </div>
              </div>
            </div>

            <div className="sw5-cta">
              <Cta />
            </div>
          </div>
        </section>

        {/* Timing Callout (Sand) */}
        <section className="sw5-sec sw5-sand w5f-hol" id="timing-callout">
          <div className="sw5-w sw5-two">
            <div>
              <h2 className="sw5-h2">{course.final.heading}</h2>
              <p className="sw5-sub">{course.final.description}</p>

              <ul className="sw5-chk">
                {course.final.points.map((pt) => (
                  <li key={pt}>{pt}</li>
                ))}
              </ul>

              <div className="sw5-cta l">
                <Cta />
              </div>
            </div>

            <div className="w5f-timing-card">
              <span className="w5f-timing-tag">START FROM HOME</span>
              <blockquote className="w5f-timing-quote">
                &ldquo;{course.final.emphasis}&rdquo;
              </blockquote>
              <div className="w5f-timing-divider" aria-hidden="true" />
              <p className="w5f-timing-close">{course.final.close}</p>
              <div className="w5f-timing-pills">
                <span>1 Machine</span>
                <span>Core Skills</span>
                <span>30-Day Roadmap</span>
              </div>
            </div>
          </div>
        </section>

        {/* Section 16: Dark 3-Card Framework & Signature Quote */}
        <section className="sw5-sec sw5-dark">
          <div className="sw5-w">
            <h2 className="sw5-3h">
              Built for <span className="sw5-gold">Practical Execution</span> From Home.
            </h2>

            <div className="sw5-3">
              <div className="sw5-3c">
                <div className="sw5-3n">01 • Business Model</div>
                <p>Choose from four 3D printing business opportunities</p>
                <small>Pick the right model for your goals</small>
                <span className="sw5-stamp">MODEL</span>
              </div>
              <div className="sw5-3c">
                <div className="sw5-3n">02 • Manufacturing</div>
                <p>Start with 1 reliable desktop printer</p>
                <small>No factory or large inventory required</small>
                <span className="sw5-stamp">BUILD</span>
              </div>
              <div className="sw5-3c">
                <div className="sw5-3n">03 • Customer Growth</div>
                <p>First-100-customers acquisition playbook</p>
                <small>Instagram, WhatsApp, marketplaces &amp; B2B</small>
                <span className="sw5-stamp">LAUNCH</span>
              </div>
            </div>

            <div className="sw5-al">
              <blockquote>
                &ldquo;{course.home.emphasis}&rdquo;
              </blockquote>
              <div className="sw5-sig">
                <span>{course.brand}</span>
              </div>
            </div>

            <div className="sw5-cta">
              <Cta />
            </div>
          </div>
        </section>

        {/* Section 8: What You'll Learn Inside The Course */}
        <section className="sw5-sec sw5-cream" id="curriculum">
          <div className="sw5-w">
            <div className="sw5-c">
              <span className="sw5-cur-eyebrow">COURSE CURRICULUM</span>
              <h2 className="sw5-h2">{course.curriculum.heading}</h2>
              <p className="sw5-sub">{course.pillars.description}</p>
            </div>

            <div className="sw5-cur-grid">
              {course.curriculum.items.map(([num, title, desc], idx) => (
                <article
                  className={idx === 6 ? 'sw5-cur-card sw5-cur-cap' : 'sw5-cur-card'}
                  key={num}
                >
                  <div className="sw5-cur-top">
                    <span className="sw5-cur-num">
                      {idx === 6 ? `${num} · FINAL ROADMAP` : `MODULE ${num}`}
                    </span>
                    <span className="sw5-cur-chk" aria-hidden="true">
                      ✓
                    </span>
                  </div>
                  <h3>{title}</h3>
                  <p>{desc}</p>
                </article>
              ))}
            </div>

            <div className="sw5-cta">
              <Cta />
            </div>
          </div>
        </section>

        <section className="sw5-sec sw5-dark sw5-bonuses" id="bonuses"><div className="sw5-w">
          <div className="sw5-c"><span className="sw5-bonus-eyebrow">{course.bonuses.eyebrow}</span><h2 className="sw5-h2">{course.bonuses.heading} <span className="sw5-gold">{course.bonuses.headingAccent}</span></h2><p className="sw5-sub">Including over <strong>₹45,000</strong> in discounts and giveaway value</p></div>
          <div className="sw5-bento">{course.bonuses.items.map(([label, title, desc], index) => <article className={`sw5-bento-card bonus-${index + 1}`} key={label}><div className="bonus-copy"><div className="sw5-bonus-top"><span className="sw5-bonus-tag">{label}</span><span className="sw5-bonus-free">{index === 4 ? 'FREE ENTRY' : 'FREE'}</span></div>{index === 3 && <strong className="bonus-big sw5-gold">1 Lakh+</strong>}<h3>{index === 3 ? 'Ready-to-Print 3D Files' : title}</h3><p>{desc}</p>{index === 0 && <div className="bonus-pills"><span>100+ pages</span><span>Step-by-step</span><span>Real examples</span></div>}{index === 3 && <div className="bonus-pills">{['Home décor', 'Gifts', 'Toys', 'Office', 'Functional'].map(x => <span key={x}>{x}</span>)}</div>}{index === 4 && <div className="bonus-value"><div><small>ESTIMATED MARKET VALUE</small><b>₹30,000+</b></div><div><small>WINNERS</small><b>1 Lucky Winner</b></div></div>}</div><BonusArt index={index} /></article>)}</div>
          <div className="sw5-cta"><Cta /></div><p className="sw5-fine">Discounts are subject to coupon terms and eligibility. Giveaway value is an estimate, not a guaranteed benefit. Bambu Lab is not affiliated with this course. Giveaway terms apply.</p>
        </div></section>

        {/* Section 10: Course Pricing Section */}
        <section className="sw5-sec sw5-cream" id="pricing" aria-labelledby="pricing-heading">
          <div className="sw5-w">
            <h2 className="sw5-h2 sw5-c" id="pricing-heading">{course.pricing.heading}</h2>

            <div className="sw5-offer-card">
              <div className="sw5-offer-left">
                <div className="sw5-kit" aria-hidden="true">
                  <div className="sw5-kit-art">
                    <div className="sw5-wb">
                      <small>3D PRINTING</small>
                      <b>
                        Business
                        <span>Launch</span>
                        Workbook
                      </b>
                      <em>6 Live Sessions</em>
                    </div>
                    <div className="sw5-bg">
                      <small>COURSE KIT</small>
                      <b>3D<br />Printing</b>
                      <i>ROADMAP</i>
                      <u>INCLUDED</u>
                    </div>
                  </div>
                </div>
              </div>

              <div className="sw5-offer-right">
                <h3>{course.pricing.title}</h3>
                <p className="sw5-offer-sub">{course.pricing.subtitle}</p>

                <p className="sw5-offer-label">{course.pricing.includedLabel}</p>
                <ul className="sw5-offer-list">
                  {course.pricing.includedItems.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>

                <Cta />
              </div>
            </div>

            <p className="sw5-fine">{course.transformation.disclaimer}</p>
          </div>
        </section>

        {/* Section 21: FAQ */}
        <section className="sw5-sec sw5-sand" id="faq" aria-labelledby="faq-heading">
          <div className="sw5-w sw5-faq-layout">
            <h2 className="sw5-h2" id="faq-heading">Frequently Asked <span>Questions</span></h2>
            <div className="sw5-faq">
              {course.faqs.map(([question, answer]) => (
                <details key={question} name="course-faq">
                  <summary>{question}</summary>
                  <p>{answer}</p>
                </details>
              ))}
            </div>
            <div className="sw5-cta">
              <Cta />
            </div>
          </div>
        </section>

        {/* Section 22: Final Conversion */}
        <section className="sw5-dark sw5-end" id="final-cta">
          <div className="sw5-w">
            <h2 className="sw5-h2">{course.final.close}</h2>
            <div className="sw5-cta">
              <Cta />
            </div>
            <div className="sw5-ed">
              <span>{course.brand}</span>
              <span>6 Live Sessions</span>
              <span>Start From Home</span>
            </div>
          </div>
        </section>
      </main>

      {/* Section 23: Footer */}
      <footer className="sw5-ft">
        <p>{course.transformation.disclaimer}</p>
        <p className="facebook-disclaimer">{FACEBOOK_DISCLAIMER}</p><LegalLinks />
        <nav aria-label="Footer navigation"><Link href="/future-prod">Explore our learning platform</Link><Link href="/programs/learning-journey">Learning journey</Link><Link href="/resources/material-guide">Material guide</Link><button type="button" data-enroll>Start Your 3D Printing Business</button></nav><p>© 2026 {course.brand}. All rights reserved.</p>
      </footer>

      <dialog ref={modalRef} className="sw5-native-dialog" aria-labelledby="founder-video-title" onClose={() => { setVideoModalOpen(false); triggerRef.current?.focus(); }} onClick={event => { if (event.target === event.currentTarget) setVideoModalOpen(false); }}>
        <div className="sw5-modal-head"><b id="founder-video-title">{course.founderStory.cta}</b><button type="button" className="sw5-modal-close" aria-label="Close video modal" onClick={() => setVideoModalOpen(false)}>×</button></div>
        <div className="sw5-modal-player">{videoModalOpen && course.founderStory.videoUrl ? <video src={course.founderStory.videoUrl} controls autoPlay playsInline /> : <div className="sw5-modal-empty"><Image src={course.founderStory.image} alt={course.founderStory.imageAlt} width={720} height={480} /><small>Factory journey video will be available once it is connected.</small></div>}</div>
      </dialog>
      <MobileEnrollBar visible={stickyVisible && !enrollmentOpen && !videoModalOpen} onClick={openEnrollment} label="Start Your 3D Printing Business" />


    </div>
  );
}

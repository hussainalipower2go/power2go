'use client';

import Link from 'next/link';
import Image from 'next/image';
import { gsap } from 'gsap';
import { useEffect, useRef, useState } from 'react';
import { productLinks, routeData } from './route-data';

const nav = {
  Homeowners: [['Overview', '/en/homeowner'], ['Find Solutions', '/en/calculate-tool']],
  'Business Owners': [['Overview', '/en/businessowner']],
  Installers: [['Overview', '/en/Installers'], ['Documentation', '/en/documentation'], ['System builder', '/en/calculate-tool'], ['Find a Distributor', '/en/find-a-distributor'], ['Become Our Partner', '/en/become-partner']],
  Support: [['Homeowner Support', '/en/homeowner-support'], ['Installer Support', '/en/installer-support']],
  Explore: [['About Us', '/en/about-us'], ['Case Study', '/en/case-study'], ['News', '/en/news'], ['Contact Us', '/en/contact-us']],
};

function Header({ mobileOpen, setMobileOpen }) {
  const [activeMenu, setActiveMenu] = useState(null);
  const [activeMenuLeft, setActiveMenuLeft] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => { const onScroll = () => setScrolled(window.scrollY > 80); window.addEventListener('scroll', onScroll); return () => window.removeEventListener('scroll', onScroll); }, []);
  const openMenu = (label, left) => { setActiveMenu(label); setActiveMenuLeft(left); };
  return <header className={`site-header ${scrolled || activeMenu ? 'scrolled menu-open' : ''}`} onMouseLeave={() => setActiveMenu(null)}>
    <Link className="brand" href="/" aria-label="Power2G home"><Image className="brand-logo" src={scrolled || activeMenu ? '/power2g-logo.png' : '/power2g-logo-light.png'} alt="Power2G" width={905} height={168} priority /></Link>
    <nav className="desktop-nav" aria-label="Primary navigation"><button className={activeMenu === 'Products' ? 'active' : ''} onMouseEnter={(event) => openMenu('Products', event.currentTarget.getBoundingClientRect().left)} onClick={(event) => openMenu('Products', event.currentTarget.getBoundingClientRect().left)}>Products</button>{Object.keys(nav).map((label) => <button key={label} className={activeMenu === label ? 'active' : ''} onMouseEnter={(event) => openMenu(label, event.currentTarget.getBoundingClientRect().left)} onClick={(event) => openMenu(label, event.currentTarget.getBoundingClientRect().left)}>{label}</button>)}</nav>
    <div className="header-actions"><button className="icon-btn menu-btn" onClick={() => setMobileOpen(!mobileOpen)} aria-expanded={mobileOpen} aria-label="Open menu">☰</button></div>
    {activeMenu && <DesktopMenu label={activeMenu} close={() => setActiveMenu(null)} left={activeMenuLeft} />}
    <aside className={`mobile-menu ${mobileOpen ? 'active' : ''}`}><div className="mobile-menu-inner"><MobileGroup label="Products" openItems={productLinks} />{Object.entries(nav).map(([label, items]) => <MobileGroup key={label} label={label} openItems={items} />)}</div></aside>
  </header>;
}

function DesktopMenu({ label, close, left }) {
  if (label === 'Products') return <div className="desktop-mega products-mega">{productLinks.map(([text, href], i) => <Link className="mega-product" href={href} key={href} onClick={close}><span className={`mega-product-art art-${i}`}></span><span>{text}</span></Link>)}</div>;
  return <div className="desktop-mega simple-mega"><div style={{ left }}>{nav[label].map(([text, href]) => <Link href={href} key={href} onClick={close}>{text}</Link>)}</div></div>;
}

function MobileGroup({ label, openItems }) { const [open, setOpen] = useState(label === 'Products'); return <div className={`accordion ${open ? 'open' : ''}`}><button className="accordion-trigger" onClick={() => setOpen(!open)}>{label}<span>{open ? '−' : '+'}</span></button>{open && <div className="accordion-panel">{openItems.map(([text, href]) => <Link key={href} href={href}>{text}</Link>)}</div>}</div>; }

const homeStories = [
  {
    title: 'YOUR OWN MINI<br/>POWER PLANT',
    description: 'Step into the future where every home becomes a mini energy center, generating its own clean energy, reducing grid dependence and leading a more sustainable lifestyle.',
  },
  {
    title: 'ENERGY SUSTAINABLE<br/>AND ECO-FRIENDLY',
    description: 'Imagine a world where you live sustainably fulfilling all your energy needs, paving the way to an era of zero-energy and eco-friendly living.',
  },
  {
    title: 'INTELLIGENT ENERGY.<br/>EFFORTLESS CONTROL.',
    description: 'Manage all your smart home devices with ease using AI-powered platform. Enjoy real-time control, privacy and security, transforming your home into an intelligent energy hub.',
  },
  {
    title: 'SUSTAINABLE COMMUNITIES,<br/>POWERED BY US',
    description: 'Help you build a sustainable future with reliable and affordable clean energy solutions. Join us in creating carbon-neutral communities powered by renewable energy.',
  },
];

function Home() {
  const [story, setStory] = useState(0);
  const storyTitleRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const storyDescriptionRef = useRef<HTMLParagraphElement | null>(null);
  const hasPositionedStories = useRef(false);
  useEffect(() => { const timer = setInterval(() => setStory((i) => (i + 1) % homeStories.length), 5000); return () => clearInterval(timer); }, []);
  const current = homeStories[story];
  useEffect(() => {
    const titleElements = storyTitleRefs.current.filter((element): element is HTMLButtonElement => element !== null);
    const description = storyDescriptionRef.current;
    const positionStories = () => {
      const step = Math.min(250, Math.max(168, window.innerHeight * 0.21));
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const compactLandscape = window.matchMedia('(min-width: 600px) and (max-width: 900px) and (max-height: 600px)').matches;
      const activeOffset = window.matchMedia('(max-width: 900px)').matches ? -36 : 0;

      titleElements.forEach((element, index) => {
        let offset = (index - story + homeStories.length) % homeStories.length;
        if (offset > homeStories.length / 2) offset -= homeStories.length;

        const distance = Math.abs(offset);
        const target = {
          yPercent: -50,
          y: compactLandscape
            ? offset === 0 ? -61 : offset === -1 ? -168 : offset === 1 ? 108 : offset * step
            : offset * step + (offset === 0 ? activeOffset : 0),
          scale: distance === 0 ? 1 : distance === 1 ? 0.58 : 0.38,
          autoAlpha: distance === 0 ? 1 : distance === 1 ? 0.5 : 0,
          duration: reducedMotion ? 0 : 0.85,
          ease: 'power3.inOut',
          overwrite: 'auto' as const,
        };

        if (hasPositionedStories.current) {
          gsap.to(element, target);
        } else {
          gsap.set(element, target);
        }
      });

      if (description) {
        if (reducedMotion) {
          gsap.set(description, { autoAlpha: 1, y: 0 });
        } else {
          gsap.fromTo(description, { autoAlpha: 0, y: 18 }, {
            autoAlpha: 1,
            y: 0,
            duration: 0.6,
            delay: hasPositionedStories.current ? 0.12 : 0,
            ease: 'power2.out',
            overwrite: 'auto',
          });
        }
      }

      hasPositionedStories.current = true;
    };

    positionStories();
    window.addEventListener('resize', positionStories);
    return () => {
      window.removeEventListener('resize', positionStories);
      gsap.killTweensOf(titleElements);
      if (description) gsap.killTweensOf(description);
    };
  }, [story]);
  return (
    <main>
      <section className="hero">
        <div className="hero-glow" />
        <div className="hero-copy">
          <h1>CREATING A BETTER WORLD<br />WITH RENEWABLE ENERGY</h1>
          <Link className="light-cta" href="/en/about-us">Learn more</Link>
        </div>
        <span className="slot-label">Authorized hero video slot</span>
      </section>
      <section className="story narrative">
        <div className="story-background forest" aria-hidden="true" />
        <div className="story-copy story-carousel">
          <div className="story-carousel-track" aria-label="Energy stories">
            {homeStories.map((item, index) => {
              let offset = (index - story + homeStories.length) % homeStories.length;
              if (offset > homeStories.length / 2) offset -= homeStories.length;
              const distance = Math.abs(offset);
              const position = offset === 0 ? 'active' : offset === -1 ? 'previous' : offset === 1 ? 'next' : 'hidden';

              return (
                <button
                  key={item.title}
                  ref={(element) => { storyTitleRefs.current[index] = element; }}
                  className={`story-carousel-title is-${position}`}
                  onClick={() => setStory(index)}
                  aria-label={`Show story: ${item.title.replace('<br/>', ' ')}`}
                  aria-current={index === story ? 'true' : undefined}
                  aria-hidden={distance > 1}
                  tabIndex={distance > 1 ? -1 : 0}
                >
                  {item.title.split('<br/>').map((line) => <span key={line}>{line}</span>)}
                </button>
              );
            })}
          </div>
          <p className="story-carousel-description" ref={storyDescriptionRef} aria-live="polite">{current.description}</p>
        </div>
      </section>
      <section className="story home-energy">
        <div className="house-art" aria-hidden="true">
          <video
            className="energy-flow-animation"
            src="/power2go-4k-light-sky-black-text.mp4"
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            onLoadedMetadata={(event) => {
              const video = event.currentTarget;
              video.defaultPlaybackRate = 1.5;
              const startedAt = performance.now();
              const ramp = (now: number) => {
                const progress = Math.min((now - startedAt) / 700, 1);
                const eased = progress * progress * (3 - 2 * progress);
                video.playbackRate = 1 + 0.5 * eased;
                if (progress < 1) requestAnimationFrame(ramp);
              };
              requestAnimationFrame(ramp);
            }}
          />
        </div>
        <div className="center-copy">
          <h2>TAKE CONTROL OF<br />YOUR ENERGY FUTURE</h2>
          <p>Experience clean, affordable energy while reducing your impact on the environment.</p>
          <Link className="light-cta" href="/en/homeowner">Learn more</Link>
        </div>
        <div className="benefits"><span>Higher Development Efficiency</span><span>Maximum Power Generation</span><span>Competitive CAPEX</span><span>Lower OPEX</span><span>Inherent Safety</span></div>
      </section>
      <section className="story micro">
        <div className="micro-art">
          <img src="/microinverter-energy-unit.png" alt="Power2G wall-mounted energy unit" loading="lazy" decoding="async" />
        </div>
        <div className="center-copy">
          <h2>MICROINVERTER</h2>
          <p>Efficient, easy to install, versatile in every scenario, and weatherproof — backed by a 25-year guarantee.</p>
          <Link className="light-cta" href="/en/Microinverter">Learn more</Link>
        </div>
      </section>
      <section className="products-section">
        <ProductCard title="M-COMBINER" text="Reliable solar power — engineered for safety and built to last." cls="combiner" href="/en/Combiner" />
        <ProductCard title="M-GATEWAY" text="Go solar, get smart. Seamlessly manage and control your home's energy." cls="gateway" href="/en/atmozen-app" />
      </section>
      <section className="app-section">
        <span className="slot-label">Authorized app artwork slot</span>
        <div className="center-copy">
          <h2>POWER2GO-CLOUD &amp; ATMOZEN APP</h2>
          <p>Effortlessly track, analyze, and optimize your energy usage.</p>
          <Link className="light-cta" href="/en/atmozen-app">Learn more</Link>
          <div className="phone-stage"><i className="phone side" /><i className="phone main" /><i className="phone side" /></div>
        </div>
      </section>
      <section className="support-section">
        <h2>SUPPORT</h2>
        <div className="support-grid">
          <SupportCard title="HOMEOWNERS" text="Custom solutions" href="/en/homeowner-support" cls="homeowner" />
          <SupportCard title="INSTALLERS" text="Support center" href="/en/installer-support" cls="installer" />
        </div>
      </section>
    </main>
  );
}

function ProductCard({ title, text, cls, href }) { return <article className="product-card"><div className={`product-visual ${cls}`}/><h3>{title}</h3><p>{text}</p><Link href={href}>Learn more</Link></article>; }
function SupportCard({ title, text, href, cls }) { return <article className="support-card"><div className={`support-image ${cls}`}/><div><h3>{title}</h3><p>{text}</p><Link href={href}>Learn more</Link></div></article>; }

function RouteView({ path }) {
  const data = routeData[path] || ['Page not found', 'Atmoce', 'The page could not be found.', 'Return to the homepage and continue exploring our clean-energy solutions.']; const [title, kicker, tagline, copy] = data; const isCalculator = path.includes('calculate'); const isForm = path.includes('contact') || path.includes('partner'); const isListing = path.includes('news') || path.includes('case-study') || path.includes('documentation');
  return <main><section className="route-hero"><div className="route-hero-art"/><div className="route-hero-copy"><p className="eyebrow">{kicker.toUpperCase()}</p><h1>{title}</h1><p>{tagline}</p><Link className="light-cta" href="/en/contact-us">Talk to our team</Link></div></section><section className="route-content"><div className="route-intro"><p className="eyebrow">ATMOCE</p><h2>{tagline}</h2><p>{copy}</p></div>{isCalculator ? <Calculator/> : isForm ? <EnquiryForm/> : <div className="route-grid">{(isListing ? ['Plan with confidence', 'Built for real projects', 'Stay connected'] : ['Simple by design', 'Made to adapt', 'Ready for what’s next']).map((item, i) => <article key={item}><span>{String(i + 1).padStart(2, '0')}</span><h3>{item}</h3><p>Thoughtful information and practical guidance make the next clean-energy step easier to understand.</p></article>)}</div>}</section><section className="route-cta"><h2>Ready to take control of your energy future?</h2><Link className="light-cta" href="/en/contact-us">Learn more</Link></section></main>;
}
function Calculator() { const [result, setResult] = useState('Your estimate will appear here.'); return <form className="route-form" onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.currentTarget); const use = Number(f.get('use')) || 0; const sun = Number(f.get('sun')) || 1; setResult(`Estimated solar capacity: ${(use / (sun * 30 * 0.8)).toFixed(1)} kW. This is a planning estimate, not an engineering quote.`); }}><label>Monthly energy use (kWh)<input name="use" type="number" min="1" defaultValue="650" required/></label><label>Sunlight hours per day<input name="sun" type="number" min="1" max="12" defaultValue="5" required/></label><button className="form-submit">Estimate system size</button><output className="calculator-result">{result}</output></form>; }
function EnquiryForm() { const [sent, setSent] = useState(false); if (sent) return <div className="form-success">Thank you. Your enquiry has been captured for this prototype.</div>; return <form className="route-form" onSubmit={(e) => { e.preventDefault(); setSent(true); }}><label>Name<input required placeholder="Your name"/></label><label>Email<input required type="email" placeholder="you@example.com"/></label><label>How can we help?<textarea rows={4} placeholder="Tell us what you need"/></label><button className="form-submit">Submit enquiry</button></form>; }

function Footer() { return <footer><div className="footer-brand"><Image className="footer-logo" src="/power2g-logo-light.png" alt="Power2G" width={905} height={168}/><div className="socials" role="group" aria-label="Social media"><span role="img" aria-label="LinkedIn"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.6 3.2a2 2 0 1 0 0 4 2 2 0 0 0 0-4ZM3 8.7h3.2V21H3zM8.2 8.7h3.1v1.7h.1c.4-.9 1.5-2 3.4-2 3.6 0 4.3 2.4 4.3 5.5V21h-3.2v-6.3c0-1.5 0-3.3-2-3.3s-2.3 1.6-2.3 3.2V21H8.2z"/></svg></span><span role="img" aria-label="X"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18.9 2H22l-6.8 7.8L23 22h-6.1l-4.8-6.3L6.6 22H3.5l7.3-8.4L3 2h6.3l4.3 5.8L18.9 2zm-1.1 18h1.7L8.3 3.9H6.5L17.8 20z"/></svg></span><span role="img" aria-label="YouTube"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31.7 31.7 0 0 0 0 12a31.7 31.7 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31.7 31.7 0 0 0 24 12a31.7 31.7 0 0 0-.5-5.8Z"/><path className="youtube-play" d="m9.6 15.8V8.2l6.4 3.8z"/></svg></span><span role="img" aria-label="Instagram"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle className="instagram-dot" cx="17.5" cy="6.8" r="1"/></svg></span><span role="img" aria-label="Facebook"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13.5 22v-8h2.7l.4-3.1h-3.1V9c0-.9.3-1.6 1.6-1.6h1.7V4.6c-.3 0-1.4-.1-2.6-.1-2.6 0-4.3 1.6-4.3 4.5v1.9H7v3.1h2.9v8z"/></svg></span></div></div><FooterColumn title="Products" links={productLinks}/><FooterColumn title="Homeowners" links={nav.Homeowners}/><FooterColumn title="Business Owners" links={nav['Business Owners']}/><FooterColumn title="Installers" links={nav.Installers}/><div className="legal"><Link href="/en/policy/privacy-policy">Privacy Policy</Link>　|　<Link href="/en/policy/legal-disclaimer">Legal Disclaimer</Link><br/><small>Copyright © 2025 POWER2GO Holding B.V. All Rights Reserved</small></div></footer>; }
function FooterColumn({ title, links }) { return <div className="footer-col"><h3>{title}</h3>{links.map(([text, href]) => <Link key={href} href={href}>{text}</Link>)}</div>; }

type SiteShellProps = { routePath?: string };
export default function SiteShell({ routePath }: SiteShellProps) { const [mobileOpen, setMobileOpen] = useState(false); const [cookie, setCookie] = useState(false); useEffect(() => setCookie(!localStorage.getItem('atmoce-cookie-choice')), []); return <><Header mobileOpen={mobileOpen} setMobileOpen={setMobileOpen}/>{routePath ? <RouteView path={routePath}/> : <Home/>}<Footer/><button className="back-top" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>⌃</button>{cookie && <div className="cookie"><p>We use cookies to personalize and enhance your browsing experience on our websites.</p><div className="cookie-actions"><button onClick={() => { localStorage.setItem('atmoce-cookie-choice', 'accepted'); setCookie(false); }}>Accept</button><button onClick={() => { localStorage.setItem('atmoce-cookie-choice', 'rejected'); setCookie(false); }}>Reject</button></div></div>}</>; }

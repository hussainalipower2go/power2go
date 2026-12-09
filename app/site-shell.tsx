'use client';

import Link from 'next/link';
import Image from 'next/image';
import { gsap } from 'gsap';
import { Fragment, useEffect, useRef, useState } from 'react';
import { getProductImageStyle, PRODUCT_CATEGORIES, type SiteContent, type SiteProduct } from './site-content';
import ResidentialProductPage from './residential-product-page';

const productCategoryDetails: Record<(typeof PRODUCT_CATEGORIES)[number], { slug: string; eyebrow: string; description: string }> = {
  'HV Racks': {
    slug: 'hv-racks',
    eyebrow: 'HIGH-VOLTAGE STORAGE',
    description: 'Explore rack-based storage solutions for high-voltage energy systems.',
  },
  'LV Racks': {
    slug: 'lv-racks',
    eyebrow: 'LOW-VOLTAGE STORAGE',
    description: 'Browse modular rack options for low-voltage energy systems.',
  },
  'Portable Battery': {
    slug: 'portable-battery',
    eyebrow: 'POWER THAT MOVES',
    description: 'Portable battery solutions for flexible power wherever it is needed.',
  },
  Residential: {
    slug: 'residential',
    eyebrow: 'ENERGY FOR YOUR HOME',
    description: 'Discover energy products designed for residential power needs.',
  },
};

const nav: Record<string, [string, string][]> = {
  Homeowners: [['Overview', '/en/homeowner'], ['Find Solutions', '/en/calculate-tool']],
  'Business Owners': [['Overview', '/en/businessowner']],
  Installers: [['Overview', '/en/Installers'], ['Documentation', '/en/documentation'], ['System builder', '/en/calculate-tool'], ['Find a Distributor', '/en/find-a-distributor'], ['Become Our Partner', '/en/become-partner']],
  Support: [['Homeowner Support', '/en/homeowner-support'], ['Installer Support', '/en/installer-support']],
  Explore: [['About Us', '/en/about-us'], ['Case Study', '/en/case-study'], ['News', '/en/news'], ['Contact Us', '/en/contact-us']],
};

function Header({ mobileOpen, setMobileOpen, products, residentialPage }: { mobileOpen: boolean; setMobileOpen: (open: boolean) => void; products: SiteProduct[]; residentialPage: boolean }) {
  const [activeMenu, setActiveMenu] = useState(null);
  const [activeMenuLeft, setActiveMenuLeft] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => { const onScroll = () => setScrolled(window.scrollY > 80); window.addEventListener('scroll', onScroll); return () => window.removeEventListener('scroll', onScroll); }, []);
  const openMenu = (label, left) => { setActiveMenu(label); setActiveMenuLeft(left); };
  const darkHeader = residentialPage || scrolled || activeMenu;
  return <header className={`site-header ${residentialPage ? 'product-site-header' : ''} ${scrolled || activeMenu ? 'scrolled menu-open' : ''} ${mobileOpen ? 'mobile-menu-open' : ''}`} onMouseLeave={() => setActiveMenu(null)}>
    <Link className="brand" href="/" aria-label="Power2Go home"><Image className="brand-logo" src={darkHeader ? '/power2g-logo.png' : '/power2g-logo-light.png'} alt="Power2Go" width={905} height={168} priority /></Link>
    <nav className="desktop-nav" aria-label="Primary navigation"><button className={activeMenu === 'Products' ? 'active' : ''} onMouseEnter={(event) => openMenu('Products', event.currentTarget.getBoundingClientRect().left)} onClick={(event) => openMenu('Products', event.currentTarget.getBoundingClientRect().left)}>Products</button>{Object.keys(nav).map((label) => <button key={label} className={activeMenu === label ? 'active' : ''} onMouseEnter={(event) => openMenu(label, event.currentTarget.getBoundingClientRect().left)} onClick={(event) => openMenu(label, event.currentTarget.getBoundingClientRect().left)}>{label}</button>)}</nav>
    <div className="header-actions"><button className="icon-btn menu-btn" onClick={() => setMobileOpen(!mobileOpen)} aria-expanded={mobileOpen} aria-label={mobileOpen ? 'Close menu' : 'Open menu'}>{mobileOpen ? '×' : '☰'}</button></div>
    {activeMenu && <DesktopMenu label={activeMenu} close={() => setActiveMenu(null)} left={activeMenuLeft} products={products} />}
    <aside className={`mobile-menu ${mobileOpen ? 'active' : ''}`}><div className="mobile-menu-inner"><MobileGroup label="Products" openItems={products.map((product): [string, string] => [product.name, product.href])} />{Object.entries(nav).map(([label, items]) => <MobileGroup key={label} label={label} openItems={items} />)}</div></aside>
  </header>;
}

function DesktopMenu({ label, close, left, products }: { label: string; close: () => void; left: number; products: SiteProduct[] }) {
  if (label === 'Products') return <div className="desktop-mega products-mega">{products.map((product, index) => {
    const imageStyle = getProductImageStyle(product);
    return <Link className="mega-product" href={product.href} key={product.id} onClick={close}><span className={`mega-product-art art-${index % 7}`} style={imageStyle} aria-hidden="true"></span><span>{product.name}</span></Link>;
  })}</div>;
  return <div className="desktop-mega simple-mega"><div style={{ left }}>{nav[label].map(([text, href]) => <Link href={href} key={href} onClick={close}>{text}</Link>)}</div></div>;
}

function MobileGroup({ label, openItems }: { label: string; openItems: [string, string][] }) { const [open, setOpen] = useState(label === 'Products'); return <div className={`accordion ${open ? 'open' : ''}`}><button className="accordion-trigger" onClick={() => setOpen(!open)}>{label}<span>{open ? '−' : '+'}</span></button>{open && <div className="accordion-panel">{openItems.map(([text, href]) => <Link key={href} href={href}>{text}</Link>)}</div>}</div>; }

function Home({ home, products }: { home: SiteContent['home']; products: SiteProduct[] }) {
  const [story, setStory] = useState(0);
  const storyTitleRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const storyDescriptionRef = useRef<HTMLParagraphElement | null>(null);
  const hasPositionedStories = useRef(false);
  useEffect(() => { const timer = setInterval(() => setStory((i) => (i + 1) % home.stories.length), 5000); return () => clearInterval(timer); }, [home.stories.length]);
  const current = home.stories[story] || home.stories[0];
  useEffect(() => {
    const titleElements = storyTitleRefs.current.filter((element): element is HTMLButtonElement => element !== null);
    const description = storyDescriptionRef.current;
    const positionStories = () => {
      const step = Math.min(250, Math.max(168, window.innerHeight * 0.21));
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const compactLandscape = window.matchMedia('(min-width: 600px) and (max-width: 900px) and (max-height: 600px)').matches;
      const activeOffset = window.matchMedia('(max-width: 900px)').matches ? -36 : 0;

      titleElements.forEach((element, index) => {
        let offset = (index - story + home.stories.length) % home.stories.length;
        if (offset > home.stories.length / 2) offset -= home.stories.length;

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
  }, [home.stories.length, story]);
  return (
    <main>
      <section className="hero">
        <div className="hero-glow" />
        <div className="hero-copy">
          <h1>{home.heroTitle.split('\n').map((line, index) => <Fragment key={`${index}-${line}`}>{index > 0 && <br />}{line}</Fragment>)}</h1>
          <Link className="light-cta" href={home.heroLinkHref}>{home.heroLinkLabel}</Link>
        </div>
        <span className="slot-label">Authorized hero video slot</span>
      </section>
      <section className="story narrative">
        <div className="story-background forest" aria-hidden="true" />
        <div className="story-copy story-carousel">
          <div className="story-carousel-track" aria-label="Energy stories">
            {home.stories.map((item, index) => {
              let offset = (index - story + home.stories.length) % home.stories.length;
              if (offset > home.stories.length / 2) offset -= home.stories.length;
              const distance = Math.abs(offset);
              const position = offset === 0 ? 'active' : offset === -1 ? 'previous' : offset === 1 ? 'next' : 'hidden';

              return (
                <button
                  key={item.title}
                  ref={(element) => { storyTitleRefs.current[index] = element; }}
                  className={`story-carousel-title is-${position}`}
                  onClick={() => setStory(index)}
                  aria-label={`Show story: ${item.title.replaceAll('\n', ' ')}`}
                  aria-current={index === story ? 'true' : undefined}
                  aria-hidden={distance > 1}
                  tabIndex={distance > 1 ? -1 : 0}
                >
                  {item.title.split('\n').map((line, lineIndex) => <span key={`${lineIndex}-${line}`}>{line}</span>)}
                </button>
              );
            })}
          </div>
          <p className="story-carousel-description" ref={storyDescriptionRef} aria-live="polite">{current?.description}</p>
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
          <h2>{home.energyTitle.split('\n').map((line, index) => <Fragment key={`${index}-${line}`}>{index > 0 && <br />}{line}</Fragment>)}</h2>
          <p>{home.energyCopy}</p>
          <Link className="light-cta" href={home.energyLinkHref}>{home.energyLinkLabel}</Link>
        </div>
        <div className="benefits"><span>Higher Development Efficiency</span><span>Maximum Power Generation</span><span>Competitive CAPEX</span><span>Lower OPEX</span><span>Inherent Safety</span></div>
      </section>
      <section className="story micro">
        <div className="micro-art">
          <img src="/microinverter-energy-unit.png" alt="Power2G wall-mounted energy unit" loading="lazy" decoding="async" />
        </div>
        <div className="center-copy">
          <h2>{home.microTitle}</h2>
          <p>{home.microCopy}</p>
          <Link className="light-cta" href={home.microLinkHref}>{home.microLinkLabel}</Link>
        </div>
      </section>
      <ProductCatalogue home={home} products={products} />
      <section className="app-section">
        <div className="app-copy">
          <h2>{home.appTitle}</h2>
          <p>{home.appCopy}</p>
          <Link className="light-cta" href={home.appLinkHref}>{home.appLinkLabel}</Link>
        </div>
        <div className="app-devices" role="img" aria-label="Three phone previews showing the Power2Go energy monitoring app">
          <div className="app-phone app-phone-side app-phone-dashboard" aria-hidden="true">
            <div className="phone-screen">
              <div className="phone-status"><span>9:41</span><span>▮ ▮ ▰</span></div>
              <div className="phone-toolbar"><span>‹</span><strong>HOME</strong><span>•••</span></div>
              <div className="phone-tabs"><span>HOME</span><span>SOLAR</span><span>GRID</span></div>
              <div className="phone-date"><span>‹　07/04/2026　›</span><span>Day⌄</span></div>
              <small className="phone-muted">Consumed</small>
              <strong className="phone-big-number">69.55 <small>kWh</small></strong>
              <div className="phone-data-row"><span>☀ From Solar</span><strong>25.54 kWh</strong></div>
              <div className="phone-data-row"><span>⌁ From Grid</span><strong>44.01 kWh</strong></div>
              <div className="phone-chart">
                <svg viewBox="0 0 220 100" preserveAspectRatio="none" aria-hidden="true">
                  <path className="phone-chart-fill" d="M0 74 L12 61 24 68 36 42 48 52 60 39 72 45 84 26 96 53 108 57 120 33 132 46 144 18 156 39 168 48 180 29 192 44 204 37 220 48 V100 H0Z" />
                  <polyline points="0,74 12,61 24,68 36,42 48,52 60,39 72,45 84,26 96,53 108,57 120,33 132,46 144,18 156,39 168,48 180,29 192,44 204,37 220,48" />
                </svg>
              </div>
              <div className="phone-legend"><span>● Consumed</span><span>● From Solar</span></div>
            </div>
          </div>
          <div className="app-phone app-phone-main" aria-hidden="true">
            <div className="phone-notch" />
            <div className="phone-screen">
              <div className="phone-status"><span>9:41</span><span>▮ ▮ ▰</span></div>
              <div className="phone-toolbar"><span>‹</span><strong>DEMO SITE</strong><span>★　▤</span></div>
              <div className="phone-normal"><i /> Normal</div>
              <div className="phone-power-stats"><div><strong>1.34 kW</strong><small>Solar</small></div><div><strong>1.36 kW</strong><small>Home</small></div></div>
              <div className="phone-house">
                <svg viewBox="0 0 200 170" aria-hidden="true">
                  <defs><linearGradient id="house-wall" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stopColor="#727978" /><stop offset="1" stopColor="#252b2c" /></linearGradient><linearGradient id="house-roof" x1="0" x2="1"><stop offset="0" stopColor="#69778a" /><stop offset="1" stopColor="#242e3c" /></linearGradient></defs>
                  <path d="M20 70 95 27l82 29-78 48Z" fill="url(#house-roof)" stroke="#858a92" strokeWidth="2" />
                  <path d="m27 75 72 39v50l-72-38Z" fill="#343a3b" stroke="#747b7c" />
                  <path d="m99 114 71-45v53l-71 42Z" fill="url(#house-wall)" stroke="#747b7c" />
                  <path d="m46 69 51-29 53 19-52 31Z" fill="#3c4657" stroke="#abb4c1" strokeWidth="1.5" />
                  <path d="m72 54 53 28M98 40l53 28M63 74l52-30M81 85l52-30M100 96l52-30" fill="none" stroke="#8794a5" strokeWidth="1" />
                  <path d="m45 94 22 12v27l-22-12Zm72 31 16-10v27l-16 10Z" fill="#101819" stroke="#80888a" />
                  <path d="M88 128v28" stroke="#d7e1df" strokeWidth="2" />
                  <circle cx="89" cy="127" r="4" fill="#39d4ae" />
                </svg>
              </div>
              <small className="phone-muted">Today</small>
              <div className="phone-today-cards"><div><small>Produced</small><strong>16.99 <small>kWh</small></strong></div><div><small>Consumed</small><strong>6.09 <small>kWh</small></strong></div></div>
              <div className="phone-self-powered"><span>Self-Powered</span><strong>70.4%</strong><i><b /></i></div>
            </div>
          </div>
          <div className="app-phone app-phone-side app-phone-details" aria-hidden="true">
            <div className="phone-screen">
              <div className="phone-status"><span>9:41</span><span>▮ ▮ ▰</span></div>
              <div className="phone-toolbar"><span>‹</span><strong>Gateway Details</strong><span>♧</span></div>
              <div className="phone-device-map"><span>▣</span><i /><b>▤</b><i /><span>●</span></div>
              <div className="phone-section-title">Running Info</div>
              <div className="phone-detail-row"><span>Status</span><strong>Normal</strong></div>
              <div className="phone-detail-row"><span>Connected Devices</span><strong>6</strong></div>
              <div className="phone-section-title">Grid</div>
              <div className="phone-detail-row"><span>Grid Power (kW)</span><strong>-0.316</strong></div>
              <div className="phone-detail-row"><span>Grid Voltage (V)</span><strong>221.2</strong></div>
              <div className="phone-detail-row"><span>Grid Current (A)</span><strong>2.06</strong></div>
              <div className="phone-section-title">Solar</div>
              <div className="phone-detail-row"><span>Active Power</span><strong>1.694</strong></div>
              <div className="phone-detail-row"><span>Reactive Power</span><strong>-0.037</strong></div>
            </div>
          </div>
        </div>
      </section>
      <section className="support-section">
        <h2>{home.supportTitle}</h2>
        <div className="support-grid">
          <SupportCard title="HOMEOWNERS" text="Custom solutions" href="/en/homeowner-support" cls="homeowner" />
          <SupportCard title="INSTALLERS" text="Support center" href="/en/installer-support" cls="installer" />
        </div>
      </section>
    </main>
  );
}

function ProductCatalogue({ home, products }: { home: SiteContent['home']; products: SiteProduct[] }) {
  const categories = PRODUCT_CATEGORIES.map((category) => ({
    category,
    ...productCategoryDetails[category],
    products: products.filter((product) => product.category.trim().toLowerCase() === category.toLowerCase()),
  })).filter((group) => group.products.length > 0);
  const uncategorizedProducts = products.filter((product) =>
    !PRODUCT_CATEGORIES.some((category) => product.category.trim().toLowerCase() === category.toLowerCase()),
  );

  return <section className="products-section" aria-labelledby="catalogue-title">
    <div className="catalogue-heading"><h2 id="catalogue-title">{home.catalogueTitle}</h2><p>{home.catalogueCopy}</p></div>
    <nav className="product-category-nav" aria-label="Product categories">
      {categories.map((group) => <a key={group.slug} href={`#product-category-${group.slug}`}>{group.category}</a>)}
      {uncategorizedProducts.length > 0 && <a href="#product-category-other">Other products</a>}
    </nav>
    {categories.map((group) => <section className={`product-category product-category--${group.slug}`} id={`product-category-${group.slug}`} key={group.category} aria-labelledby={`product-heading-${group.slug}`}>
      <div className="product-category-heading">
        <p className="product-category-eyebrow">{group.eyebrow}</p>
        <h3 id={`product-heading-${group.slug}`}>{group.category}</h3>
        <p>{group.description}</p>
      </div>
      <div className="product-category-grid">
        {group.products.map((product, index) => <ProductCard product={product} index={index} key={product.id} />)}
      </div>
    </section>)}
    {uncategorizedProducts.length > 0 && <section className="product-category product-category--other" id="product-category-other" aria-labelledby="product-heading-other">
      <div className="product-category-heading">
        <p className="product-category-eyebrow">MORE POWER2GO SOLUTIONS</p>
        <h3 id="product-heading-other">Other products</h3>
        <p>Browse our additional energy products and services.</p>
      </div>
      <div className="product-category-grid">
        {uncategorizedProducts.map((product, index) => <ProductCard product={product} index={index} key={product.id} />)}
      </div>
    </section>}
  </section>;
}

function ProductCard({ product, index }: { product: SiteProduct; index: number }) {
  const visual = index % 2 === 0 ? 'combiner' : 'gateway';
  const imageStyle = getProductImageStyle(product);
  return <article className={`product-card product-card--${visual}`}><div className={`product-visual ${visual}`} style={imageStyle} role={product.imagePath ? 'img' : undefined} aria-label={product.imagePath ? `${product.name} product image` : undefined} aria-hidden={product.imagePath ? undefined : 'true'} /><div className="product-card-copy"><h4>{product.name}</h4><p>{product.summary}</p><small>{product.stock} · {product.quantity}</small><Link href={product.href}>Learn more <span aria-hidden="true">→</span></Link></div></article>;
}
function SupportCard({ title, text, href, cls }) { return <article className="support-card"><div className={`support-image ${cls}`}/><div><h3>{title}</h3><p>{text}</p><Link href={href}>Learn more</Link></div></article>; }

function RouteView({ path, content }: { path: string; content: SiteContent }) {
  const product = content.products.find((item) => item.href === path);
  if (product && path.startsWith('/en/products/') && !content.pages[path] && product.category.trim().toLowerCase() === 'residential') {
    return <ResidentialProductPage product={product} products={content.products} />;
  }
  const page = content.pages[path] || (product ? {
    title: product.name,
    kicker: product.category,
    tagline: product.summary,
    copy: `${product.stock} · ${product.quantity}`,
  } : {
    title: 'Page not found',
    kicker: 'Power2Go',
    tagline: 'The page could not be found.',
    copy: 'Return to the homepage and continue exploring our clean-energy solutions.',
  });
  const { title, kicker, tagline, copy } = page;
  const isCalculator = path.includes('calculate');
  const isForm = path.includes('contact') || path.includes('partner');
  const isListing = path.includes('news') || path.includes('case-study') || path.includes('documentation');
  return <main><section className="route-hero"><div className="route-hero-art" /><div className="route-hero-copy"><p className="eyebrow">{kicker.toUpperCase()}</p><h1>{title}</h1><p>{tagline}</p><Link className="light-cta" href="/en/contact-us">Talk to our team</Link></div></section><section className="route-content"><div className="route-intro"><p className="eyebrow">POWER2GO</p><h2>{tagline}</h2><p>{copy}</p></div>{isCalculator ? <Calculator /> : isForm ? <EnquiryForm /> : <div className="route-grid">{(isListing ? ['Plan with confidence', 'Built for real projects', 'Stay connected'] : ['Simple by design', 'Made to adapt', 'Ready for what’s next']).map((item, i) => <article key={item}><span>{String(i + 1).padStart(2, '0')}</span><h3>{item}</h3><p>Thoughtful information and practical guidance make the next clean-energy step easier to understand.</p></article>)}</div>}</section><section className="route-cta"><h2>Ready to take control of your energy future?</h2><Link className="light-cta" href="/en/contact-us">Learn more</Link></section></main>;
}
function Calculator() { const [result, setResult] = useState('Your estimate will appear here.'); return <form className="route-form" onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.currentTarget); const use = Number(f.get('use')) || 0; const sun = Number(f.get('sun')) || 1; setResult(`Estimated solar capacity: ${(use / (sun * 30 * 0.8)).toFixed(1)} kW. This is a planning estimate, not an engineering quote.`); }}><label>Monthly energy use (kWh)<input name="use" type="number" min="1" defaultValue="650" required/></label><label>Sunlight hours per day<input name="sun" type="number" min="1" max="12" defaultValue="5" required/></label><button className="form-submit">Estimate system size</button><output className="calculator-result">{result}</output></form>; }
function EnquiryForm() { const [sent, setSent] = useState(false); if (sent) return <div className="form-success">Thank you. Your enquiry has been captured for this prototype.</div>; return <form className="route-form" onSubmit={(e) => { e.preventDefault(); setSent(true); }}><label>Name<input required placeholder="Your name"/></label><label>Email<input required type="email" placeholder="you@example.com"/></label><label>How can we help?<textarea rows={4} placeholder="Tell us what you need"/></label><button className="form-submit">Submit enquiry</button></form>; }

function Footer({ products, compact = false }: { products: SiteProduct[]; compact?: boolean }) { return <footer className={compact ? 'residential-footer' : undefined}><div className="footer-brand"><Image className="footer-logo" src="/power2g-logo-light.png" alt="Power2G" width={905} height={168} /><div className="socials" role="group" aria-label="Social media"><span role="img" aria-label="LinkedIn"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.6 3.2a2 2 0 1 0 0 4 2 2 0 0 0 0-4ZM3 8.7h3.2V21H3zM8.2 8.7h3.1v1.7h.1c.4-.9 1.5-2 3.4-2 3.6 0 4.3 2.4 4.3 5.5V21h-3.2v-6.3c0-1.5 0-3.3-2-3.3s-2.3 1.6-2.3 3.2V21H8.2z" /></svg></span><span role="img" aria-label="X"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18.9 2H22l-6.8 7.8L23 22h-6.1l-4.8-6.3L6.6 22H3.5l7.3-8.4L3 2h6.3l4.3 5.8L18.9 2zm-1.1 18h1.7L8.3 3.9H6.5L17.8 20z" /></svg></span><span role="img" aria-label="YouTube"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31.7 31.7 0 0 0 0 12a31.7 31.7 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31.7 31.7 0 0 0 24 12a31.7 31.7 0 0 0-.5-5.8Z" /><path className="youtube-play" d="m9.6 15.8V8.2l6.4 3.8z" /></svg></span><span role="img" aria-label="Instagram"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle className="instagram-dot" cx="17.5" cy="6.8" r="1" /></svg></span><span role="img" aria-label="Facebook"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13.5 22v-8h2.7l.4-3.1h-3.1V9c0-.9.3-1.6 1.6-1.6h1.7V4.6c-.3 0-1.4-.1-2.6-.1-2.6 0-4.3 1.6-4.3 4.5v1.9H7v3.1h2.9v8z" /></svg></span></div></div><FooterColumn title="Products" links={products.map((product) => [product.name, product.href])} /><FooterColumn title="Homeowners" links={nav.Homeowners} /><FooterColumn title="Business Owners" links={nav['Business Owners']} /><FooterColumn title="Installers" links={nav.Installers} /><div className="legal"><Link href="/en/policy/privacy-policy">Privacy Policy</Link>　|　<Link href="/en/policy/legal-disclaimer">{compact ? 'Terms and Conditions' : 'Legal Disclaimer'}</Link><br /><small>Copyright © 2025 POWER2GO Holding B.V. All Rights Reserved</small></div></footer>; }
function FooterColumn({ title, links }) { return <div className="footer-col"><h3>{title}</h3>{links.map(([text, href]) => <Link key={href} href={href}>{text}</Link>)}</div>; }

type SiteShellProps = { routePath?: string; content: SiteContent };
export default function SiteShell({ routePath, content }: SiteShellProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [cookie, setCookie] = useState(false);
  const currentProduct = routePath ? content.products.find((product) => product.href === routePath) : undefined;
  const isResidentialProduct = currentProduct?.category.trim().toLowerCase() === 'residential';
  useEffect(() => setCookie(!localStorage.getItem('atmoce-cookie-choice')), []);
  return <>
    <Header mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} products={content.products} residentialPage={Boolean(isResidentialProduct)} />
    {routePath ? <RouteView path={routePath} content={content} /> : <Home home={content.home} products={content.products} />}
    <Footer products={content.products} />
    <button className="back-top" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>⌃</button>
    {cookie && <div className="cookie"><p>We use cookies to personalize and enhance your browsing experience on our websites.</p><div className="cookie-actions"><button onClick={() => { localStorage.setItem('atmoce-cookie-choice', 'accepted'); setCookie(false); }}>Accept</button><button onClick={() => { localStorage.setItem('atmoce-cookie-choice', 'rejected'); setCookie(false); }}>Reject</button></div></div>}
  </>;
}

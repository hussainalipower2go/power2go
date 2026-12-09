import type { CSSProperties } from 'react';
import Link from 'next/link';
import { getProductImageStyle, type SiteProduct } from './site-content';
import styles from './residential-product-page.module.css';

type ResidentialProductPageProps = {
  product: SiteProduct;
  products: SiteProduct[];
};

export default function ResidentialProductPage({ product, products }: ResidentialProductPageProps) {
  if (product.id === 'wall-mount') {
    return <WallMountLandingPage product={product} />;
  }

  return <ResidentialProductDetails product={product} products={products} />;
}

function getHeroProductNameLines(name: string) {
  const words = name.trim().split(/\s+/).filter(Boolean);
  const midpoint = words.length <= 2 ? words.length : Math.ceil(words.length / 2);

  return [words.slice(0, midpoint), words.slice(midpoint)]
    .filter((line) => line.length > 0)
    .map((line) => line.map((word) => {
      const capacity = /^(\d+(?:\.\d+)?)(kwh)$/i.exec(word);
      return capacity ? `${capacity[1]}kWh` : word.toUpperCase();
    }).join(' '));
}

function WallMountLandingPage({ product }: { product: SiteProduct }) {
  const productNameLines = getHeroProductNameLines(product.name);
  const heroCopyStyle: CSSProperties & { '--hero-title-size-adjustment': string; '--hero-title-line-height': string } = {
    '--hero-title-size-adjustment': `${(product.heroTitleFontSize ?? 64) - 64}px`,
    '--hero-title-line-height': `${product.heroTitleLineHeight ?? 1.05}`,
  };

  return <main className={`${styles.page} product-detail-page product-detail-page--residential ${styles.landingPage}`}>
    <section className={styles.hero} aria-labelledby="product-page-title">
      <div className={styles.heroInner}>
        <div className={styles.heroCopy} style={heroCopyStyle}>
          <p className={styles.heroEyebrow}>POWER2GO RESIDENTIAL</p>
          <h1 id="product-page-title">
            {productNameLines.map((line, index) => <span key={index}>{line}</span>)}
          </h1>
          <p className={styles.heroSummary}>Reliable energy storage.<br />Designed for modern living.</p>
          <Link className={styles.primaryCta} href="#product-highlights">
            Explore Product <span aria-hidden="true">→</span>
          </Link>
        </div>
        <img
          className={styles.heroProduct}
          src="/wall-mount-perspective.png"
          alt={`Power2GO ${product.name}`}
        />
      </div>
      <a className={styles.scrollCue} href="#product-information">
        <span>SCROLL TO EXPLORE</span><span aria-hidden="true">↓</span>
      </a>
    </section>

    <section className={styles.informationBar} id="product-information" aria-label="Product information">
      <strong className={styles.informationTitle}>Power2GO {product.name}</strong>
      <div className={styles.informationActions}>
        <Link href="#downloads-title">Datasheet</Link>
        <Link className={styles.orderLink} href="/en/contact-us">Order Now <span aria-hidden="true">→</span></Link>
      </div>
    </section>

    <section className={styles.highlightsSection} id="product-highlights" aria-labelledby="highlights-title">
      <div className={styles.sectionHeading}>
        <p className={styles.sectionEyebrow}>BUILT AROUND YOUR LIFE</p>
        <h2 id="highlights-title">Thoughtful energy.<br />Made for modern living.</h2>
      </div>
      <div className={styles.bentoGrid}>
        <article className={`${styles.bentoCard} ${styles.capacityCard}`}>
          <strong className={styles.capacityNumber}>5<span>kWh</span></strong>
          <h3>Energy Storage Capacity</h3>
        </article>
        <article className={`${styles.bentoCard} ${styles.bmsCard}`}>
          <h3>Intelligent BMS</h3>
          <p>Smart battery management for everyday energy storage.</p>
        </article>
        <article className={`${styles.bentoCard} ${styles.protectionCard}`}>
          <h3>Smart Protection</h3>
          <p>Protection designed into every charge and discharge.</p>
        </article>
        <article className={`${styles.bentoCard} ${styles.monitoringCard}`}>
          <h3>Real-Time Monitoring</h3>
          <p>Keep an eye on your stored energy and system status.</p>
        </article>
        <article className={`${styles.bentoCard} ${styles.compactCard}`}>
          <h3>Compact wall-mounted design</h3>
          <p>A considered footprint for contemporary homes.</p>
          <img className={styles.compactBattery} src="/wall-mount-front.png" alt="Front view of the Power2GO Wall Mount battery" loading="lazy" />
        </article>
        <article className={`${styles.bentoCard} ${styles.homeCard}`}>
          <h3>Designed for modern homes</h3>
        </article>
        <article className={`${styles.bentoCard} ${styles.reliabilityCard}`}>
          <div className={styles.cardPhotoCopy}>
            <h3>Ready for everyday energy.</h3>
            <p>Intelligent energy storage made for modern homes.</p>
          </div>
          <img className={styles.cardBattery} src="/wall-mount-perspective.png" alt="Perspective view of the Power2GO Wall Mount battery" loading="lazy" />
        </article>
        <article className={`${styles.bentoCard} ${styles.ratingCard}`}>
          <strong>IP21</strong>
          <h3>Indoor installation</h3>
          <p>Designed for a suitable indoor installation location.</p>
        </article>
      </div>
    </section>

    <section className={styles.capacitySection} aria-labelledby="capacity-title">
      <div className={styles.sectionHeading}>
        <p className={styles.sectionEyebrow}>ENERGY THAT FITS YOUR LIFE</p>
        <h2 id="capacity-title">More energy.<br />More possibilities.</h2>
        <p>Intelligent energy storage designed around everyday living.</p>
      </div>
      <div className={styles.capacityGallery}>
        <img className={styles.capacityHome} src="/wall-mount-hero.svg" alt="Contemporary home with a Power2GO battery installation" loading="lazy" />
        <img className={styles.capacitySolar} src="/twilight-home-power2go-battery.png" alt="Modern home with rooftop solar and a wall-mounted battery" loading="lazy" />
        <strong className={styles.galleryCapacity}>5kWh</strong>
        <img className={styles.galleryBattery} src="/wall-mount-perspective.png" alt="Power2GO Wall Mount 5kWh Battery" loading="lazy" />
      </div>
    </section>

    <section className={styles.safetySection} aria-labelledby="safety-title">
      <img src="/wall-mount-hero.svg" alt="" className={styles.safetyImage} loading="lazy" />
      <div className={styles.safetyOverlay} />
      <h2 id="safety-title"><span>Designed for</span><span>peace of mind.</span></h2>
      <div className={styles.safetyCopy}>
        <p className={styles.sectionEyebrow}>SAFETY IN EVERY DETAIL</p>
        <p>Intelligent battery management and protective features designed to support dependable energy storage.</p>
      </div>
    </section>

    <section className={styles.monitoringSection} aria-labelledby="monitoring-title">
      <div className={styles.sectionHeading}>
        <p className={styles.sectionEyebrow}>CONNECTED ENERGY</p>
        <h2 id="monitoring-title">Your energy.<br />Your control.</h2>
        <p>Stay informed about battery performance with intelligent energy monitoring.</p>
      </div>
      <div className={styles.monitoringVisuals}>
        <img src="/twilight-home-power2go-battery.png" alt="Solar-powered home with a Power2GO battery" loading="lazy" />
        <div className={styles.appPreviewPlaceholder} aria-hidden="true">
          <img className={styles.appPreviewDashboard} src="/power2go-cloud-dashboard.png" alt="" loading="lazy" />
        </div>
      </div>
    </section>

    <section className={styles.cloudBar} aria-label="Power2GO Cloud">
      <strong>Power2GO Cloud</strong>
      <span>Intelligent Energy Monitoring</span>
    </section>

    <section className={styles.reliabilitySection} aria-labelledby="reliability-title">
      <div className={styles.sectionHeading}>
        <p className={styles.sectionEyebrow}>BUILT FOR CONFIDENCE</p>
        <h2 id="reliability-title">Engineered for reliability.</h2>
      </div>
      <div className={styles.reliabilityGrid}>
        <article className={`${styles.reliabilityTile} ${styles.protectionTile}`}>
          <img src="/wall-mount-perspective.png" alt="Perspective view of the Power2GO battery and display" loading="lazy" />
          <div>
            <h3>Intelligent protection</h3>
            <p>Smart battery management supports reliable home energy storage.</p>
          </div>
        </article>
        <article className={`${styles.reliabilityTile} ${styles.homeTile}`}>
          <img src="/wall-mount-hero.svg" alt="Power2GO battery installed in a contemporary residence" loading="lazy" />
          <div>
            <h3>Built for everyday energy</h3>
            <p>A clean, considered fit for your home energy system.</p>
          </div>
        </article>
      </div>
    </section>

    <section className={styles.lifestyleSection} aria-labelledby="lifestyle-title">
      <img src="/twilight-home-power2go-battery.png" alt="" className={styles.lifestyleImage} loading="lazy" />
      <div className={styles.lifestyleOverlay} />
      <div className={styles.lifestyleCopy}>
        <p className={styles.sectionEyebrow}>POWER2GO RESIDENTIAL</p>
        <h2 id="lifestyle-title">Powering<br />modern living.</h2>
        <strong>5kWh</strong>
      </div>
    </section>

    <section className={styles.specificationsSection} id="technical-specifications" aria-labelledby="specifications-title">
      <div className={styles.sectionHeading}>
        <p className={styles.sectionEyebrow}>PRODUCT DETAILS</p>
        <h2 id="specifications-title">Technical specifications</h2>
      </div>
      <div className={styles.specificationsLayout}>
        <img className={styles.specificationProduct} src="/wall-mount-front.png" alt="Front-facing Power2GO Wall Mount 5kWh Battery" loading="lazy" />
        <table className={styles.specificationTable}>
          <tbody>
            <tr><th scope="row">Product</th><td>Wall Mount Battery</td></tr>
            <tr><th scope="row">Energy capacity</th><td>5kWh</td></tr>
            <tr><th scope="row">Installation type</th><td>Wall mounted</td></tr>
            <tr><th scope="row">Protection rating</th><td>IP21</td></tr>
            <tr><th scope="row">Height</th><td>401 mm</td></tr>
            <tr><th scope="row">Width</th><td>665 mm</td></tr>
            <tr><th scope="row">Depth</th><td>150 mm</td></tr>
            <tr><th scope="row">Battery management</th><td>BMS</td></tr>
            <tr><th scope="row">Application</th><td>Residential energy storage</td></tr>
          </tbody>
        </table>
      </div>
    </section>

    <section className={styles.downloadsSection} aria-labelledby="downloads-title">
      <p className={styles.sectionEyebrow}>TAKE THE NEXT STEP</p>
      <h2 id="downloads-title">Explore the Wall Mount battery.</h2>
      <div className={styles.downloadLinks}>
        <Link href="/en/contact-us">Request Datasheet <span aria-hidden="true">→</span></Link>
        <Link href="/en/contact-us">Request User Manual <span aria-hidden="true">→</span></Link>
        <Link href="/en/contact-us">Contact Sales <span aria-hidden="true">→</span></Link>
        <Link className={styles.orderLink} href="/en/contact-us">Order Now <span aria-hidden="true">→</span></Link>
      </div>
    </section>
  </main>;
}

function ResidentialProductDetails({ product, products }: ResidentialProductPageProps) {
  const relatedProducts = products.filter(
    (item) => item.id !== product.id && item.category.trim().toLowerCase() === 'residential',
  );
  const productImageStyle = getProductImageStyle(product);

  return <main className={`${styles.page} product-detail-page product-detail-page--residential`}>
    <section className={`product-detail-hero ${styles.hero} ${styles.heroWithBackground}`} aria-labelledby="product-page-title">
      <div className="product-detail-copy">
        <Link className={`product-detail-back ${styles.backLink}`} href="/#product-category-residential">
          ← Back to Residential products
        </Link>
        <p className="product-detail-kicker">{product.category} <span>·</span> POWER2GO</p>
        <h1 id="product-page-title">{product.name}</h1>
        <p className="product-detail-summary">{product.summary}</p>
        <div className="product-detail-status">
          <span><i aria-hidden="true" />{product.stock}</span>
          <span>{product.quantity}</span>
        </div>
        <Link className="product-detail-cta" href="/en/contact-us">
          Talk to our team <span aria-hidden="true">→</span>
        </Link>
      </div>
      {productImageStyle && <div
        className={`product-detail-art ${styles.productImage}`}
        style={productImageStyle}
        role={product.imagePath ? 'img' : undefined}
        aria-label={product.imagePath ? `${product.name} product image` : undefined}
        aria-hidden={product.imagePath ? undefined : 'true'}
      />}
    </section>
    <section className="product-detail-overview" aria-label={`${product.name} details`}>
      <div>
        <p className="product-detail-kicker">PRODUCT OVERVIEW</p>
        <h2>{product.name}</h2>
        <p>{product.summary}</p>
      </div>
      <dl className="product-detail-facts">
        <div><dt>Category</dt><dd>{product.category}</dd></div>
        <div><dt>Availability</dt><dd>{product.stock}</dd></div>
        <div><dt>Quantity</dt><dd>{product.quantity}</dd></div>
      </dl>
    </section>
    {relatedProducts.length > 0 && <section className={`product-detail-related ${styles.related}`} aria-labelledby="related-products-title">
      <div className="product-detail-related-heading">
        <p className="product-detail-kicker">EXPLORE MORE</p>
        <h2 id="related-products-title">More residential products</h2>
      </div>
      <div className={styles.relatedGrid}>
        {relatedProducts.map((item) => {
          const imageStyle = getProductImageStyle(item);
          return <Link className={styles.relatedCard} href={item.href} key={item.id}>
            {imageStyle && <span
              className={styles.relatedImage}
              style={imageStyle}
              role={item.imagePath ? 'img' : undefined}
              aria-label={item.imagePath ? `${item.name} product image` : undefined}
              aria-hidden={item.imagePath ? undefined : 'true'}
            />}
            <span className={styles.relatedCopy}>
              <strong>{item.name}</strong>
              <span>{item.summary}</span>
              <span className={styles.relatedLink}>View product <span aria-hidden="true">→</span></span>
            </span>
          </Link>;
        })}
      </div>
    </section>}
  </main>;
}

import type { CSSProperties } from 'react';
import { routeData } from './route-data';

export type RouteContent = {
  title: string;
  kicker: string;
  tagline: string;
  copy: string;
};

export const PRODUCT_CATEGORIES = ['HV Racks', 'LV Racks', 'Portable Battery', 'Residential'] as const;

export type SiteProduct = {
  id: string;
  name: string;
  category: string;
  stock: string;
  quantity: string;
  href: string;
  summary: string;
  initials: string;
  tone: string;
  imagePath?: string;
  imageGradient?: { start: string; end: string };
  imageFit?: 'cover' | 'contain';
  imagePositionX?: number;
  imagePositionY?: number;
  imageFrameCustomized?: boolean;
  heroTitleFontSize?: number;
  heroTitleLineHeight?: number;
};

export type SiteContent = {
  home: {
    heroTitle: string;
    heroLinkLabel: string;
    heroLinkHref: string;
    stories: { title: string; description: string }[];
    energyTitle: string;
    energyCopy: string;
    energyLinkLabel: string;
    energyLinkHref: string;
    microTitle: string;
    microCopy: string;
    microLinkLabel: string;
    microLinkHref: string;
    catalogueTitle: string;
    catalogueCopy: string;
    appTitle: string;
    appCopy: string;
    appLinkLabel: string;
    appLinkHref: string;
    supportTitle: string;
  };
  pages: Record<string, RouteContent>;
  products: SiteProduct[];
};

const pageContent: Record<string, RouteContent> = Object.fromEntries(
  Object.entries(routeData).map(([path, [title, kicker, tagline, copy]]) => [
    path,
    { title, kicker, tagline, copy },
  ]),
);

export const defaultSiteContent: SiteContent = {
  home: {
    heroTitle: 'CREATING A BETTER WORLD\nWITH RENEWABLE ENERGY',
    heroLinkLabel: 'Learn more',
    heroLinkHref: '/en/about-us',
    stories: [
      {
        title: 'YOUR OWN MINI\nPOWER PLANT',
        description: 'Step into the future where every home becomes a mini energy center, generating its own clean energy, reducing grid dependence and leading a more sustainable lifestyle.',
      },
      {
        title: 'ENERGY SUSTAINABLE\nAND ECO-FRIENDLY',
        description: 'Imagine a world where you live sustainably fulfilling all your energy needs, paving the way to an era of zero-energy and eco-friendly living.',
      },
      {
        title: 'INTELLIGENT ENERGY.\nEFFORTLESS CONTROL.',
        description: 'Manage all your smart home devices with ease using AI-powered platform. Enjoy real-time control, privacy and security, transforming your home into an intelligent energy hub.',
      },
      {
        title: 'SUSTAINABLE COMMUNITIES,\nPOWERED BY US',
        description: 'Help you build a sustainable future with reliable and affordable clean energy solutions. Join us in creating carbon-neutral communities powered by renewable energy.',
      },
    ],
    energyTitle: 'TAKE CONTROL OF\nYOUR ENERGY FUTURE',
    energyCopy: 'Experience clean, affordable energy while reducing your impact on the environment.',
    energyLinkLabel: 'Learn more',
    energyLinkHref: '/en/homeowner',
    microTitle: 'MICROINVERTER',
    microCopy: 'Efficient, easy to install, versatile in every scenario, and weatherproof — backed by a 25-year guarantee.',
    microLinkLabel: 'Learn more',
    microLinkHref: '/en/Microinverter',
    catalogueTitle: 'PRODUCT CATALOGUE',
    catalogueCopy: 'Explore our Power2Go energy products.',
    appTitle: 'POWER2GO-CLOUD & ATMOZEN APP',
    appCopy: 'Effortlessly track, analyze, and optimize your energy usage.',
    appLinkLabel: 'Learn more',
    appLinkHref: '/en/atmozen-app',
    supportTitle: 'SUPPORT',
  },
  pages: pageContent,
  products: [
    {
      id: 'microinverter',
      name: 'Microinverter',
      category: 'Energy systems',
      stock: 'In stock',
      quantity: '248 units',
      href: '/en/Microinverter',
      summary: 'Efficient power at panel level.',
      initials: 'MI',
      tone: 'mint',
    },
    {
      id: 'm-combiner',
      name: 'M-Combiner',
      category: 'System components',
      stock: 'In stock',
      quantity: '86 units',
      href: '/en/Combiner',
      summary: 'Reliable solar power, engineered for safety.',
      initials: 'MC',
      tone: 'blue',
    },
    {
      id: 'm-gateway',
      name: 'M-Gateway',
      category: 'System components',
      stock: 'Low stock',
      quantity: '12 units',
      href: '/en/atmozen-app',
      summary: 'Manage and monitor your home energy system.',
      initials: 'MG',
      tone: 'peach',
    },
    {
      id: 'power2go-cloud',
      name: 'Power2Go Cloud',
      category: 'Energy platform',
      stock: 'Available',
      quantity: '—',
      href: '/en/atmozen-app',
      summary: 'Track, analyze, and optimize energy usage.',
      initials: 'PC',
      tone: 'lilac',
    },
  ],
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value && typeof value === 'object' && !Array.isArray(value));
}

function hasStringFields(value: unknown, fields: string[]) {
  return isRecord(value) && fields.every((field) => typeof value[field] === 'string');
}

function isInternalHref(value: unknown): value is string {
  return typeof value === 'string' && value.startsWith('/') && !value.startsWith('//');
}

function isProductImagePath(value: unknown) {
  return value === undefined ||
    (typeof value === 'string' && /^[a-z0-9][a-z0-9-]*\/[a-f0-9-]+\.(jpg|png|webp|avif)$/i.test(value));
}

function isProductImageGradient(value: unknown): value is NonNullable<SiteProduct['imageGradient']> {
  return isRecord(value) &&
    typeof value.start === 'string' && /^#[0-9a-f]{6}$/i.test(value.start) &&
    typeof value.end === 'string' && /^#[0-9a-f]{6}$/i.test(value.end);
}

function isSiteProduct(value: unknown): value is SiteProduct {
  return isRecord(value) &&
    hasStringFields(value, ['id', 'name', 'category', 'stock', 'quantity', 'href', 'summary', 'initials', 'tone']) &&
    isInternalHref(value.href) &&
    isProductImagePath(value.imagePath) &&
    (value.imageGradient === undefined || isProductImageGradient(value.imageGradient)) &&
    (value.imageFit === undefined || value.imageFit === 'cover' || value.imageFit === 'contain') &&
    (value.imagePositionX === undefined || (typeof value.imagePositionX === 'number' && Number.isInteger(value.imagePositionX) && value.imagePositionX >= 0 && value.imagePositionX <= 100)) &&
    (value.imagePositionY === undefined || (typeof value.imagePositionY === 'number' && Number.isInteger(value.imagePositionY) && value.imagePositionY >= 0 && value.imagePositionY <= 100)) &&
    (value.imageFrameCustomized === undefined || typeof value.imageFrameCustomized === 'boolean') &&
    (value.heroTitleFontSize === undefined || (typeof value.heroTitleFontSize === 'number' && Number.isInteger(value.heroTitleFontSize) && value.heroTitleFontSize >= 48 && value.heroTitleFontSize <= 96)) &&
    (value.heroTitleLineHeight === undefined || (typeof value.heroTitleLineHeight === 'number' && Number.isFinite(value.heroTitleLineHeight) && value.heroTitleLineHeight >= 0.9 && value.heroTitleLineHeight <= 1.4));
}

export function getProductImageUrl(imagePath?: string) {
  const projectUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!projectUrl || !imagePath) return undefined;
  const encodedPath = imagePath.split('/').map(encodeURIComponent).join('/');
  return `${projectUrl.replace(/\/$/, '')}/storage/v1/object/public/product-images/${encodedPath}`;
}

export function getProductFrameStyle(
  imageUrl?: string,
  imageGradient?: SiteProduct['imageGradient'],
  imageFit: NonNullable<SiteProduct['imageFit']> = 'contain',
  imagePositionX = 50,
  imagePositionY = 50,
): CSSProperties | undefined {
  if (!imageUrl && !imageGradient) return undefined;

  const backgrounds = [
    imageUrl ? `url("${imageUrl}")` : undefined,
    imageGradient ? `linear-gradient(135deg, ${imageGradient.start}, ${imageGradient.end})` : undefined,
  ].filter((background): background is string => Boolean(background));

  return {
    backgroundImage: backgrounds.join(', '),
    backgroundPosition: imageUrl && imageGradient ? `${imagePositionX}% ${imagePositionY}%, center` : `${imagePositionX}% ${imagePositionY}%`,
    backgroundSize: imageUrl && imageGradient ? `${imageFit}, cover` : imageFit,
    backgroundRepeat: imageUrl && imageGradient ? 'no-repeat, no-repeat' : 'no-repeat',
  };
}

export function getProductImageStyle(product: Pick<SiteProduct, 'imagePath' | 'imageGradient' | 'imageFit' | 'imagePositionX' | 'imagePositionY' | 'imageFrameCustomized'>): CSSProperties | undefined {
  return getProductFrameStyle(
    getProductImageUrl(product.imagePath),
    product.imageGradient,
    product.imageFrameCustomized ? product.imageFit : 'contain',
    product.imageFrameCustomized ? product.imagePositionX : 50,
    product.imageFrameCustomized ? product.imagePositionY : 50,
  );
}

function replaceBranding(value: unknown, key?: string): unknown {
  if (typeof value === 'string') {
    if (key === 'id' || key === 'href' || key === 'imagePath') return value;
    return value.replace(/atmoce/gi, (brand) => {
      if (brand === brand.toUpperCase()) return 'POWER2GO';
      if (brand === brand.toLowerCase()) return 'power2go';
      return 'Power2Go';
    });
  }
  if (Array.isArray(value)) return value.map((item) => replaceBranding(item));
  if (isRecord(value)) {
    return Object.fromEntries(
      Object.entries(value).map(([field, fieldValue]) => [field, replaceBranding(fieldValue, field)]),
    );
  }
  return value;
}

export function rebrandSiteContent(content: SiteContent): SiteContent {
  const rebranded = replaceBranding(content);
  if (!isSiteContent(rebranded)) throw new Error('Could not apply Power2Go branding to website content.');
  return rebranded;
}

export function isSiteContent(value: unknown): value is SiteContent {
  if (!isRecord(value) || !isRecord(value.home) || !isRecord(value.pages)) return false;

  const homeFields = [
    'heroTitle', 'heroLinkLabel', 'heroLinkHref', 'energyTitle', 'energyCopy', 'energyLinkLabel',
    'energyLinkHref', 'microTitle', 'microCopy', 'microLinkLabel', 'microLinkHref', 'catalogueTitle',
    'catalogueCopy', 'appTitle', 'appCopy', 'appLinkLabel', 'appLinkHref', 'supportTitle',
  ];
  const stories = value.home.stories;
  const products = value.products;
  const productIds = new Set<string>();

  return hasStringFields(value.home, homeFields) &&
    ['heroLinkHref', 'energyLinkHref', 'microLinkHref', 'appLinkHref'].every((field) => isInternalHref(value.home[field])) &&
    Array.isArray(stories) &&
    stories.length > 0 &&
    stories.every((story) => hasStringFields(story, ['title', 'description'])) &&
    Object.values(value.pages).every((page) => hasStringFields(page, ['title', 'kicker', 'tagline', 'copy'])) &&
    Array.isArray(products) &&
    products.every((product) => {
      if (!isSiteProduct(product) || productIds.has(product.id)) return false;
      productIds.add(product.id);
      return true;
    });
}

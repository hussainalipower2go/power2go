'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { defaultSiteContent, getProductFrameStyle, getProductImageUrl, PRODUCT_CATEGORIES, type SiteContent } from '../site-content';
import { createSupabaseBrowserClient } from '../../lib/supabase/browser';
import styles from './admin.module.css';

type Section = 'Overview' | 'Projects' | 'Enquiries' | 'Products' | 'Activity' | 'Website Content';
type Detail = { title: string; subtitle: string; fields: { label: string; value: string }[] };

const projects = [
  { name: 'Riverside Community Solar', customer: 'Riverside Homes', status: 'In progress', progress: 68, date: '18 Dec 2026', initials: 'RH', tone: 'mint' },
  { name: 'Northfield Business Park', customer: 'Northfield Group', status: 'Planning', progress: 32, date: '22 Dec 2026', initials: 'NG', tone: 'blue' },
  { name: 'Meadow Lane Residence', customer: 'Jordan Ellis', status: 'Awaiting review', progress: 84, date: '27 Dec 2026', initials: 'JE', tone: 'peach' },
  { name: 'Harbour View Apartments', customer: 'Harbour Living', status: 'In progress', progress: 51, date: '04 Jan 2027', initials: 'HL', tone: 'lilac' },
];

const enquiries = [
  { name: 'Olivia Bennett', organization: 'Bennett Residential', type: 'Homeowner', date: 'Today, 10:42 am', status: 'New', initials: 'OB', tone: 'mint' },
  { name: 'Marcus Chen', organization: 'Sunrise Installations', type: 'Installer', date: 'Today, 9:18 am', status: 'In review', initials: 'MC', tone: 'blue' },
  { name: 'Amelia Clarke', organization: 'Clarke Property Group', type: 'Business', date: 'Yesterday', status: 'In review', initials: 'AC', tone: 'peach' },
  { name: 'Noah Williams', organization: 'Independent', type: 'Homeowner', date: 'Yesterday', status: 'In review', initials: 'NW', tone: 'lilac' },
];

const navigation: { label: Section; icon: string }[] = [
  { label: 'Overview', icon: 'grid' },
  { label: 'Projects', icon: 'layers' },
  { label: 'Enquiries', icon: 'inbox' },
  { label: 'Products', icon: 'box' },
  { label: 'Activity', icon: 'activity' },
  { label: 'Website Content', icon: 'edit' },
];

const activityItems = [
  { initials: 'MC', tone: 'blue', actor: 'Marcus Chen', action: 'added a project note to', subject: 'Riverside Community Solar', time: '10 minutes ago', icon: '' },
  { initials: '', tone: '', actor: '', action: 'New enquiry received from', subject: 'Olivia Bennett', time: '1 hour ago', icon: 'inbox' },
  { initials: 'SK', tone: 'peach', actor: 'Sophie Kim', action: 'moved', subject: 'Northfield Business Park to Planning', time: '3 hours ago', icon: '' },
  { initials: '', tone: '', actor: '', action: 'Product stock updated for', subject: 'M-Gateway', time: 'Yesterday, 4:32 pm', icon: 'box' },
];

const chartPeriods = {
  '6 months': {
    labels: ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    total: '842',
    change: '+16.8%',
    line: 'M0 156 C55 146 65 127 113 137 S170 116 226 119 S279 87 340 103 S396 76 453 88 S511 55 566 68 S620 39 680 30',
  },
  '12 months': {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    total: '1,284',
    change: '+22.4%',
    line: 'M0 163 C42 157 47 143 82 150 S125 130 164 138 S204 113 246 125 S286 104 329 111 S371 90 411 100 S452 78 493 87 S533 64 574 73 S620 44 680 30',
  },
} as const;

const productImageExtensions: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/avif': 'avif',
};

async function uploadProductImage(file: File, productId: string) {
  if (!productImageExtensions[file.type]) throw new Error('Choose a JPG, PNG, WebP, or AVIF image.');
  if (file.size > 5 * 1024 * 1024) throw new Error('Product images must be 5 MB or smaller.');

  const supabase = createSupabaseBrowserClient();
  if (!supabase) throw new Error('Supabase is not configured.');

  const imagePath = `${productId}/${crypto.randomUUID()}.${productImageExtensions[file.type]}`;
  const { error } = await supabase.storage
    .from('product-images')
    .upload(imagePath, file, { cacheControl: '31536000', contentType: file.type, upsert: false });
  if (error) throw new Error(`Could not upload product image: ${error.message}`);
  return imagePath;
}

async function removeProductImage(imagePath: string) {
  const supabase = createSupabaseBrowserClient();
  if (!supabase) throw new Error('Supabase is not configured.');
  const { error } = await supabase.storage.from('product-images').remove([imagePath]);
  if (error) throw new Error(`Could not remove product image: ${error.message}`);
}

function readProductImageFrame(form: FormData): { imageFit: 'cover' | 'contain'; imagePositionX: number; imagePositionY: number; imageFrameCustomized: true } | null {
  const imageFitValue = form.get('imageFit');
  const rawPositionX = form.get('imagePositionX');
  const rawPositionY = form.get('imagePositionY');
  const imageFit = imageFitValue === 'cover' ? 'cover' : imageFitValue === 'contain' ? 'contain' : null;
  if (!imageFit || typeof rawPositionX !== 'string' || typeof rawPositionY !== 'string') return null;

  const imagePositionX = Number(rawPositionX);
  const imagePositionY = Number(rawPositionY);
  if (![imagePositionX, imagePositionY].every((position) => Number.isInteger(position) && position >= 0 && position <= 100)) return null;
  return { imageFit, imagePositionX, imagePositionY, imageFrameCustomized: true };
}

function ProductImageEditor({ product }: { product?: SiteContent['products'][number] }) {
  const [previewUrl, setPreviewUrl] = useState(() => getProductImageUrl(product?.imagePath));
  const [imageFit, setImageFit] = useState<'cover' | 'contain'>(product?.imageFrameCustomized ? product.imageFit ?? 'contain' : 'contain');
  const [imagePositionX, setImagePositionX] = useState(product?.imageFrameCustomized ? product.imagePositionX ?? 50 : 50);
  const [imagePositionY, setImagePositionY] = useState(product?.imageFrameCustomized ? product.imagePositionY ?? 50 : 50);
  const [useImageGradient, setUseImageGradient] = useState(Boolean(product?.imageGradient));
  const [gradientStart, setGradientStart] = useState(product?.imageGradient?.start ?? '#e8f4ec');
  const [gradientEnd, setGradientEnd] = useState(product?.imageGradient?.end ?? '#cde8d7');
  const previewObjectUrl = useRef<string | null>(null);

  useEffect(() => () => {
    if (previewObjectUrl.current) URL.revokeObjectURL(previewObjectUrl.current);
  }, []);

  function handleImageChange(file?: File) {
    if (previewObjectUrl.current) URL.revokeObjectURL(previewObjectUrl.current);
    previewObjectUrl.current = file ? URL.createObjectURL(file) : null;
    setPreviewUrl(previewObjectUrl.current ?? getProductImageUrl(product?.imagePath));
  }

  const imageGradient = useImageGradient ? { start: gradientStart, end: gradientEnd } : undefined;

  return <>
    <label className={styles.imageUpload}>Product picture (optional)
      <input name="image" type="file" accept="image/jpeg,image/png,image/webp,image/avif" onChange={(event) => handleImageChange(event.currentTarget.files?.[0])} />
      <small>JPG, PNG, WebP, or AVIF · Maximum 5 MB</small>
      {(previewUrl || imageGradient) && <span className={styles.imagePreview} role="img" aria-label="Product image frame preview" style={getProductFrameStyle(previewUrl, imageGradient, imageFit, imagePositionX, imagePositionY)} />}
    </label>
    <div className={styles.imageFrameControls}>
      <label>Image fit<select name="imageFit" value={imageFit} onChange={(event) => {
        if (event.currentTarget.value === 'cover' || event.currentTarget.value === 'contain') setImageFit(event.currentTarget.value);
      }}><option value="cover">Fill frame</option><option value="contain">Show full image</option></select></label>
      <label>Horizontal position · {imagePositionX}%<input type="range" name="imagePositionX" min="0" max="100" value={imagePositionX} onChange={(event) => setImagePositionX(Number(event.currentTarget.value))} /></label>
      <label>Vertical position · {imagePositionY}%<input type="range" name="imagePositionY" min="0" max="100" value={imagePositionY} onChange={(event) => setImagePositionY(Number(event.currentTarget.value))} /></label>
    </div>
    <small className={styles.gradientHint}>Adjust the preview to frame the image. Transparent images can show the gradient behind them.</small>
    <label className={styles.gradientToggle}><input type="checkbox" name="useImageGradient" checked={useImageGradient} onChange={(event) => setUseImageGradient(event.currentTarget.checked)} /><span>Use gradient background behind the product picture</span></label>
    <div className={styles.gradientFields}>
      <label>Gradient start<input type="color" name="gradientStart" value={gradientStart} onChange={(event) => setGradientStart(event.currentTarget.value)} /></label>
      <label>Gradient end<input type="color" name="gradientEnd" value={gradientEnd} onChange={(event) => setGradientEnd(event.currentTarget.value)} /></label>
    </div>
  </>;
}

function downloadCsv(filename: string, rows: string[][]) {
  const contents = rows.map((row) => row.map((value) => `"${value.replaceAll('"', '""')}"`).join(',')).join('\r\n');
  const blob = new Blob([`\uFEFF${contents}`], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
}

function Modal({ title, description, onClose, children }: { title: string; description: string; onClose: () => void; children: ReactNode }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className={styles.modal}
      aria-labelledby="admin-dialog-title"
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onClick={(event) => {
        const bounds = event.currentTarget.getBoundingClientRect();
        if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) onClose();
      }}
    >
      <div className={styles.modalHeading}>
        <div><h2 id="admin-dialog-title">{title}</h2><p>{description}</p></div>
        <button type="button" className={styles.modalClose} onClick={onClose} aria-label="Close dialog">×</button>
      </div>
      {children}
    </dialog>
  );
}

function Icon({ name, size = 18 }: { name: string; size?: number }) {
  const paths: Record<string, ReactNode> = {
    grid: <><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></>,
    layers: <><path d="m12 3 9 5-9 5-9-5 9-5Z" /><path d="m3 12 9 5 9-5M3 16l9 5 9-5" /></>,
    inbox: <><path d="M4 4h16l2 10v5H2v-5L4 4Z" /><path d="M2 14h5l2 3h6l2-3h5" /></>,
    box: <><path d="m12 3 9 5v8l-9 5-9-5V8l9-5Z" /><path d="m3.3 7.7 8.7 5 8.7-5M12 13v8" /></>,
    search: <><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 5 5" /></>,
    bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" /><path d="M10 21h4" /></>,
    arrow: <><path d="M7 17 17 7M7 7h10v10" /></>,
    plus: <><path d="M12 5v14M5 12h14" /></>,
    chevron: <path d="m9 18 6-6-6-6" />,
    menu: <><path d="M4 6h16M4 12h16M4 18h16" /></>,
    download: <><path d="M12 3v12m-5-5 5 5 5-5" /><path d="M5 17v4h14v-4" /></>,
    activity: <><path d="M3 12h4l3-8 4 16 3-8h4" /></>,
    trash: <><path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6" /><path d="M10 11v5m4-5v5" /></>,
    edit: <><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z" /></>,
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name] || null}</svg>;
}

function Status({ children }: { children: string }) {
  const statusClass = children.toLowerCase().replaceAll(' ', '-');
  return <span className={`${styles.status} ${styles[statusClass] || ''}`}><i />{children}</span>;
}

function Avatar({ initials, tone }: { initials: string; tone: string }) {
  return <span className={`${styles.avatar} ${styles[tone]}`}>{initials}</span>;
}

export default function AdminPage() {
  const [section, setSection] = useState<Section>('Overview');
  const [query, setQuery] = useState('');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [newProjectOpen, setNewProjectOpen] = useState(false);
  const [newProductOpen, setNewProductOpen] = useState(false);
  const [formError, setFormError] = useState('');
  const [selectedDetail, setSelectedDetail] = useState<Detail | null>(null);
  const [projectToDelete, setProjectToDelete] = useState<string | null>(null);
  const [productToDelete, setProductToDelete] = useState<string | null>(null);
  const [productToEdit, setProductToEdit] = useState<SiteContent['products'][number] | null>(null);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [hasUnreadNotifications, setHasUnreadNotifications] = useState(true);
  const [chartRange, setChartRange] = useState<keyof typeof chartPeriods>('6 months');
  const [siteContent, setSiteContent] = useState<SiteContent>(defaultSiteContent);
  const [productRows, setProductRows] = useState(defaultSiteContent.products);
  const [syncError, setSyncError] = useState('');
  const [syncState, setSyncState] = useState<'loading' | 'ready' | 'saving' | 'error'>('loading');
  const [projectRows, setProjectRows] = useState(projects);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const notificationRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    fetch('/api/site-content')
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || 'Could not load website content.');
        return result.content as SiteContent;
      })
      .then((content) => {
        if (!active) return;
        setSiteContent(content);
        setProductRows(content.products);
        setSyncState('ready');
      })
      .catch((error: unknown) => {
        if (!active) return;
        setSyncError(error instanceof Error ? error.message : 'Could not load website content.');
        setSyncState('error');
      });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleShortcut);
    return () => window.removeEventListener('keydown', handleShortcut);
  }, []);

  useEffect(() => {
    if (!notificationsOpen) return;
    const dismissOutside = (event: PointerEvent) => {
      if (event.target instanceof Node && !notificationRef.current?.contains(event.target)) setNotificationsOpen(false);
    };
    document.addEventListener('pointerdown', dismissOutside);
    return () => document.removeEventListener('pointerdown', dismissOutside);
  }, [notificationsOpen]);

  const chartData = chartPeriods[chartRange];
  const filteredProjects = useMemo(() => projectRows.filter((item) => `${item.name} ${item.customer} ${item.status}`.toLowerCase().includes(query.toLowerCase())), [projectRows, query]);
  const filteredEnquiries = useMemo(() => enquiries.filter((item) => `${item.name} ${item.organization} ${item.type}`.toLowerCase().includes(query.toLowerCase())), [query]);
  const filteredProducts = useMemo(() => productRows.filter((item) => `${item.name} ${item.category} ${item.stock}`.toLowerCase().includes(query.toLowerCase())), [productRows, query]);

  async function saveSiteContent(nextContent: SiteContent) {
    if (syncState !== 'ready') return false;
    setSyncState('saving');
    setSyncError('');
    try {
      const response = await fetch('/api/site-content', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(nextContent),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Could not publish website changes.');
      setSiteContent(nextContent);
      setProductRows(nextContent.products);
      setSyncState('ready');
      return true;
    } catch (error) {
      setSyncError(error instanceof Error ? error.message : 'Could not publish website changes.');
      setSyncState('ready');
      return false;
    }
  }

  async function confirmProductDelete() {
    if (!productToDelete) return;
    const removedProduct = siteContent.products.find((product) => product.name === productToDelete);
    if (!removedProduct) return;
    const remainingProducts = siteContent.products.filter((product) => product.id !== removedProduct.id);
    if (!await saveSiteContent({ ...siteContent, products: remainingProducts })) return;
    setProductToDelete(null);
    if (removedProduct.imagePath) {
      try {
        await removeProductImage(removedProduct.imagePath);
      } catch (error) {
        setSyncError(`Product deleted, but its image could not be removed from storage: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    }
  }

  async function cleanUpUnusedImage(imagePath: string) {
    try {
      await removeProductImage(imagePath);
    } catch (error) {
      setSyncError(`Could not clean up the unused uploaded image: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  function confirmProjectDelete() {
    if (!projectToDelete) return;
    setProjectRows((current) => current.filter((project) => project.name !== projectToDelete));
    setProjectToDelete(null);
  }

  async function signOut() {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setSyncError('Supabase is not configured; sign-out is unavailable.');
      return;
    }
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      window.location.assign('/admin/login');
    } catch (error) {
      setSyncError(`Could not sign out: ${error instanceof Error ? error.message : 'Unknown error'}`);
      return;
    }
  }

  const heading = section === 'Overview' ? 'Good morning, Alex' : section;
  const description = section === 'Overview'
    ? 'Here’s what’s happening across your energy projects today.'
    : `Manage your ${section.toLowerCase()} and keep everything moving.`;

  return (
    <div className={styles.portal}>
      <aside className={`${styles.sidebar} ${mobileNavOpen ? styles.sidebarOpen : ''}`}>
        <Link className={styles.brand} href="/" aria-label="Power2Go home">
          <Image src="/power2g-logo.png" alt="Power2Go" width={905} height={168} priority />
          <span>ADMIN PORTAL</span>
        </Link>

        <div className={styles.workspace} role="group" aria-label="Demo workspace">
          <span className={styles.workspaceMark}>P</span>
          <span className={styles.workspaceCopy}><strong>Power2Go</strong><small>Website workspace</small></span>
          <span className={styles.workspaceChevron}>⌄</span>
        </div>

        <p className={styles.navCaption}>WORKSPACE</p>
        <nav id="admin-navigation" className={styles.navigation} aria-label="Admin navigation">
          {navigation.map((item) => (
            <button key={item.label} className={section === item.label ? styles.navActive : ''} aria-current={section === item.label ? 'page' : undefined} onClick={() => { setSection(item.label); setMobileNavOpen(false); setQuery(''); }}>
              <Icon name={item.icon} /><span>{item.label}</span>
              {item.label === 'Enquiries' && <b aria-label={`${enquiries.filter((enquiry) => enquiry.status === 'New').length} new enquiries`}>{enquiries.filter((enquiry) => enquiry.status === 'New').length}</b>}
            </button>
          ))}
        </nav>

        <div className={styles.sidebarBottom}>
          <div className={styles.helpCard}>
            <span className={styles.helpIcon}>?</span>
            <strong>Need a hand?</strong>
            <p>Visit the admin help center for tips and support.</p>
            <a href="mailto:support@power2go.com">Get support <Icon name="arrow" size={14} /></a>
          </div>
          <div className={styles.profile}>
            <Avatar initials="AD" tone="blue" />
            <span><strong>Alex Morgan</strong><small>Administrator</small></span>
            <span className={styles.profileMenu}>···</span>
          </div>
        </div>
      </aside>

      <main className={styles.main}>
        <header className={styles.topbar}>
          <button className={styles.mobileMenu} onClick={() => setMobileNavOpen(!mobileNavOpen)} aria-label="Toggle navigation" aria-expanded={mobileNavOpen} aria-controls="admin-navigation"><Icon name="menu" /></button>
          <div className={styles.breadcrumb}><span>Power2Go</span><Icon name="chevron" size={14} /><strong>{section}</strong></div>
          <div className={styles.topbarActions}>
            <label className={styles.search}>
              <Icon name="search" size={17} />
              <input ref={searchInputRef} type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search anything..." aria-label="Search dashboard" />
              <kbd>Ctrl K</kbd>
            </label>
            <div className={styles.notificationWrap} ref={notificationRef}>
              <button className={styles.notification} aria-label="Notifications" aria-expanded={notificationsOpen} aria-controls="notification-panel" aria-haspopup="dialog" onClick={() => setNotificationsOpen((open) => !open)}><Icon name="bell" size={19} />{hasUnreadNotifications && <i />}</button>
              {notificationsOpen && <section id="notification-panel" className={styles.notificationPanel} role="dialog" aria-label="Notifications">
                <div className={styles.notificationHeading}><strong>Notifications</strong><button onClick={() => setHasUnreadNotifications(false)}>Mark all read</button></div>
                <p><strong>New enquiry</strong><span>Olivia Bennett sent a project enquiry.</span><small>1 hour ago</small></p>
                <p><strong>Project update</strong><span>Riverside Community Solar has a new note.</span><small>10 minutes ago</small></p>
              </section>}
            </div>
            <span className={styles.topAvatar}>AM</span>
            <button type="button" className={styles.signOut} onClick={signOut}>Sign out</button>
          </div>
        </header>

        <div className={styles.content}>
          <section className={styles.pageHeading}>
            <div>
              <p className={styles.eyebrow}>SATURDAY, DECEMBER 5, 2026</p>
              <h1>{heading}<span className={styles.wave}>✳</span></h1>
              <p className={styles.subheading}>{description}</p>
              <p className={styles.syncNote}>Website copy and product catalogue sync to the public site. Project and enquiry data in this dashboard is sample data.</p>
            </div>
            <div className={styles.headingActions}>
              <button className={styles.secondaryButton} onClick={() => window.print()}><Icon name="download" size={16} /> Export report</button>
              <button className={styles.primaryButton} onClick={() => { setFormError(''); setNewProjectOpen(true); }}><Icon name="plus" size={17} /> New project</button>
            </div>
          </section>

          {syncError && <p className={styles.formError} role="alert">Website sync error: {syncError}</p>}
          {syncState === 'loading' && <p className={styles.tableMeta} role="status">Connecting to website content…</p>}

          {section === 'Overview' ? (
            <>
              <section className={styles.metrics} aria-label="Business summary">
                <article className={styles.metricCard}>
                  <div className={styles.metricLabel}>Active projects <span className={styles.metricIcon}><Icon name="layers" size={17} /></span></div>
                  <div className={styles.metricValue}>24 <span className={styles.metricChange}>+12.5%</span></div>
                  <p>Compared to last month</p>
                  <div className={styles.miniBars} aria-hidden="true">{[26, 42, 34, 55, 39, 68, 51, 79, 58, 88, 65, 100].map((height, index) => <i key={index} style={{ height: `${height}%` }} />)}</div>
                </article>
                <article className={styles.metricCard}>
                  <div className={styles.metricLabel}>New enquiries <span className={styles.metricIcon}><Icon name="inbox" size={17} /></span></div>
                  <div className={styles.metricValue}>18 <span className={styles.metricChange}>+8.2%</span></div>
                  <p>Compared to last month</p>
                  <div className={`${styles.miniBars} ${styles.barBlue}`} aria-hidden="true">{[34, 53, 38, 63, 46, 75, 58, 69, 50, 84, 72, 100].map((height, index) => <i key={index} style={{ height: `${height}%` }} />)}</div>
                </article>
                <article className={styles.metricCard}>
                  <div className={styles.metricLabel}>Energy capacity <span className={styles.metricIcon}><span className={styles.sunIcon}>☼</span></span></div>
                  <div className={styles.metricValue}>1.28 <small>MW</small><span className={styles.metricChange}>+18.4%</span></div>
                  <p>Across active installations</p>
                  <div className={`${styles.miniBars} ${styles.barDark}`} aria-hidden="true">{[40, 35, 57, 48, 65, 53, 75, 60, 83, 73, 91, 100].map((height, index) => <i key={index} style={{ height: `${height}%` }} />)}</div>
                </article>
                <article className={styles.metricCard}>
                  <div className={styles.metricLabel}>Needs attention <span className={`${styles.metricIcon} ${styles.alertIcon}`}>!</span></div>
                  <div className={styles.metricValue}>3 <span className={styles.metricAlert}>2 due soon</span></div>
                  <p>Items requiring your review</p>
                  <div className={styles.attentionDots} aria-hidden="true"><i /><i /><i /><span>+2</span></div>
                </article>
              </section>

              <section className={styles.middleGrid}>
                <article className={styles.panel}>
                  <div className={styles.panelHeading}>
                    <div><h2>Project performance</h2><p>Energy capacity installed over time</p></div>
                    <select aria-label="Chart time range" value={chartRange} onChange={(event) => setChartRange(event.target.value as keyof typeof chartPeriods)}><option>6 months</option><option>12 months</option></select>
                  </div>
                  <div className={styles.chartSummary}><strong>{chartData.total} <small>kW</small></strong><span>{chartData.change} <small>vs. last period</small></span></div>
                  <div className={styles.chartWrap}>
                    <div className={styles.chartLabels}><span>1,000</span><span>750</span><span>500</span><span>250</span><span>0</span></div>
                    <svg className={styles.chart} viewBox="0 0 680 190" preserveAspectRatio="none" role="img" aria-label={`Energy capacity increased steadily from ${chartData.labels[0]} through ${chartData.labels[chartData.labels.length - 1]}`}>
                      <defs><linearGradient id="chartFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#31c66b" stopOpacity=".2" /><stop offset="100%" stopColor="#31c66b" stopOpacity="0" /></linearGradient></defs>
                      {[20, 58, 96, 134, 172].map((y) => <line key={y} x1="0" x2="680" y1={y} y2={y} className={styles.gridLine} />)}
                      <path d={`${chartData.line} L680 172 L0 172Z`} fill="url(#chartFill)" />
                      <path d={chartData.line} className={styles.chartLine} />
                      <circle cx="680" cy="30" r="5" className={styles.chartDot} />
                    </svg>
                  </div>
                  <div className={styles.chartMonths}>{chartData.labels.map((month) => <span key={month}>{month}</span>)}</div>
                </article>

                <article className={styles.panel}>
                  <div className={styles.panelHeading}>
                    <div><h2>Recent activity</h2><p>Latest updates from your team</p></div>
                    <span className={styles.activityBadge}>Live</span>
                  </div>
                  <div className={styles.activityList}>
                    {activityItems.map((item) => <div className={styles.activityItem} key={`${item.subject}-${item.time}`}>
                      {item.icon ? <span className={`${styles.activitySymbol} ${item.icon === 'box' ? styles.activityGreen : ''}`}><Icon name={item.icon} size={15} /></span> : <Avatar initials={item.initials} tone={item.tone} />}
                      <p>{item.actor && <><strong>{item.actor}</strong> </>}{item.action} <b>{item.subject}</b><small>{item.time}</small></p>
                    </div>)}
                  </div>
                  <button className={styles.viewAll} onClick={() => setSection('Activity')}>View all activity <Icon name="chevron" size={14} /></button>
                </article>
              </section>
            </>
          ) : null}

          {section === 'Overview' || section === 'Projects' ? (
            <section className={styles.panel}>
              <div className={styles.panelHeading}>
                <div><h2>{section === 'Overview' ? 'Recent projects' : 'All projects'}</h2><p>{section === 'Overview' ? 'Track progress across your latest installations' : 'An overview of your current installations'}</p></div>
                {section === 'Overview' ? <button className={styles.textButton} onClick={() => setSection('Projects')}>View all projects <Icon name="chevron" size={14} /></button> : <span className={styles.tableMeta}>{filteredProjects.length} projects</span>}
              </div>
              <div className={styles.tableScroll}>
                <table className={styles.dataTable}>
                  <caption className={styles.srOnly}>Project list</caption>
                  <thead><tr><th scope="col">PROJECT</th><th scope="col">STATUS</th><th scope="col">PROGRESS</th><th scope="col">EXPECTED COMPLETION</th><th scope="col">ACTIONS</th></tr></thead>
                  <tbody>{filteredProjects.map((project) => <tr key={project.name}>
                    <td><div className={styles.projectCell}><Avatar initials={project.initials} tone={project.tone} /><span><strong>{project.name}</strong><small>{project.customer}</small></span></div></td>
                    <td><Status>{project.status}</Status></td>
                    <td><div className={styles.progressCell}><div className={styles.progressTrack}><i style={{ width: `${project.progress}%` }} /></div><span>{project.progress}%</span></div></td>
                    <td className={styles.dateCell}>{project.date}</td>
                    <td><div className={styles.rowActions}><button type="button" className={styles.rowAction} aria-label={`View ${project.name}`} onClick={() => setSelectedDetail({ title: project.name, subtitle: project.customer, fields: [{ label: 'Status', value: project.status }, { label: 'Progress', value: `${project.progress}%` }, { label: 'Expected completion', value: project.date }] })}><Icon name="chevron" size={16} /></button><button type="button" className={styles.deleteAction} aria-label={`Delete ${project.name}`} onClick={() => setProjectToDelete(project.name)}><Icon name="trash" size={16} /></button></div></td>
                  </tr>)}</tbody>
                </table>
                {filteredProjects.length === 0 && <p className={styles.emptyState}>No projects match “{query}”.</p>}
              </div>
            </section>
          ) : null}

          {section === 'Enquiries' && (
            <section className={styles.panel}>
              <div className={styles.panelHeading}><div><h2>Recent enquiries</h2><p>Follow up with homeowners, installers, and businesses</p></div><button className={styles.secondaryButton} onClick={() => downloadCsv('power2go-enquiries.csv', [['Contact', 'Organization', 'Type', 'Received'], ...filteredEnquiries.map((item) => [item.name, item.organization, item.type, item.date])])}><Icon name="download" size={16} /> Export list</button></div>
              <div className={styles.tableScroll}><table className={styles.dataTable}><caption className={styles.srOnly}>Enquiry list</caption><thead><tr><th scope="col">CONTACT</th><th scope="col">TYPE</th><th scope="col">RECEIVED</th><th scope="col">STATUS</th><th scope="col">ACTIONS</th></tr></thead><tbody>
                {filteredEnquiries.map((item) => <tr key={item.name}><td><div className={styles.projectCell}><Avatar initials={item.initials} tone={item.tone} /><span><strong>{item.name}</strong><small>{item.organization}</small></span></div></td><td>{item.type}</td><td className={styles.dateCell}>{item.date}</td><td><Status>{item.status}</Status></td><td><button className={styles.rowAction} aria-label={`View enquiry from ${item.name}`} onClick={() => setSelectedDetail({ title: item.name, subtitle: item.organization, fields: [{ label: 'Enquiry type', value: item.type }, { label: 'Received', value: item.date }, { label: 'Status', value: item.status }] })}><Icon name="chevron" size={16} /></button></td></tr>)}
              </tbody></table>{filteredEnquiries.length === 0 && <p className={styles.emptyState}>No enquiries match “{query}”.</p>}</div>
            </section>
          )}

          {section === 'Products' && (
            <section className={styles.panel}>
              <div className={styles.panelHeading}><div><h2>Product catalogue</h2><p>Changes here are published to the public website catalogue.</p></div><button className={styles.primaryButton} disabled={syncState !== 'ready'} onClick={() => { setFormError(''); setNewProductOpen(true); }}><Icon name="plus" size={17} /> Add product</button></div>
              <div className={styles.tableScroll}><table className={styles.dataTable}><caption className={styles.srOnly}>Product catalogue</caption><thead><tr><th scope="col">PRODUCT</th><th scope="col">CATEGORY</th><th scope="col">AVAILABILITY</th><th scope="col">QUANTITY</th><th scope="col">ACTIONS</th></tr></thead><tbody>
                {filteredProducts.map((item) => <tr key={item.id}><td><div className={styles.projectCell}><Avatar initials={item.initials} tone={item.tone} /><span><strong>{item.name}</strong></span></div></td><td>{item.category}</td><td><Status>{item.stock}</Status></td><td className={styles.dateCell}>{item.quantity}</td><td><div className={styles.rowActions}><button type="button" className={styles.rowAction} aria-label={`View ${item.name}`} onClick={() => setSelectedDetail({ title: item.name, subtitle: item.category, fields: [{ label: 'Availability', value: item.stock }, { label: 'Quantity', value: item.quantity }, { label: 'Website summary', value: item.summary }, { label: 'Website URL', value: item.href }] })}><Icon name="chevron" size={16} /></button><button type="button" className={styles.rowAction} aria-label={`Edit ${item.name}`} disabled={syncState !== 'ready'} onClick={() => { setFormError(''); setProductToEdit(item); }}><Icon name="edit" size={15} /></button><button type="button" className={styles.deleteAction} aria-label={`Delete ${item.name}`} disabled={syncState !== 'ready'} onClick={() => setProductToDelete(item.name)}><Icon name="trash" size={16} /></button></div></td></tr>)}
              </tbody></table>{filteredProducts.length === 0 && <p className={styles.emptyState}>No products match “{query}”.</p>}</div>
            </section>
          )}

          {section === 'Activity' && <section className={styles.panel}>
            <div className={styles.panelHeading}><div><h2>All activity</h2><p>Recent changes and updates in your workspace</p></div><span className={styles.activityBadge}>Latest first</span></div>
            <div className={styles.activityList}>{activityItems.map((item) => <div className={styles.activityItem} key={`${item.subject}-${item.time}`}>
              {item.icon ? <span className={`${styles.activitySymbol} ${item.icon === 'box' ? styles.activityGreen : ''}`}><Icon name={item.icon} size={15} /></span> : <Avatar initials={item.initials} tone={item.tone} />}
              <p>{item.actor && <><strong>{item.actor}</strong> </>}{item.action} <b>{item.subject}</b><small>{item.time}</small></p>
            </div>)}</div>
          </section>}

          {section === 'Website Content' && <section className={styles.panel}>
            <div className={styles.panelHeading}><div><h2>Edit public pages</h2><p>Update homepage and page copy, then publish it to the shared website database.</p></div><Link className={styles.primaryButton} href="/admin/content">Open content editor <Icon name="chevron" size={14} /></Link></div>
          </section>}

          <footer className={styles.footer}><span>© 2026 Power2Go</span><span><i /> All systems operational</span><a href="mailto:support@power2go.com">Help &amp; support</a></footer>
        </div>
      </main>
      {newProjectOpen && <Modal title="Create a project" description="Add an installation to your demo workspace." onClose={() => setNewProjectOpen(false)}>
        <form onSubmit={(event) => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          const name = String(form.get('name')).trim();
          const customer = String(form.get('customer')).trim();
          const date = String(form.get('date'));
          if (!name || !customer || !date) { setFormError('Complete each field before creating the project.'); return; }
          if (projectRows.some((project) => project.name.toLowerCase() === name.toLowerCase())) { setFormError('A project with that name already exists.'); return; }
          const initials = customer.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase();
          const formattedDate = new Date(`${date}T00:00:00`).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
          setProjectRows((current) => [{ name, customer, date: formattedDate, initials, tone: 'mint', status: 'Planning', progress: 0 }, ...current]);
          setSection('Projects');
          setQuery('');
          setNewProjectOpen(false);
        }}>
          <label>Project name<input name="name" required placeholder="e.g. Oakwood Solar Residence" autoFocus /></label>
          <label>Customer or organization<input name="customer" required placeholder="Customer name" /></label>
          <label>Expected completion<input name="date" type="date" required /></label>
          {formError && <p className={styles.formError} role="alert">{formError}</p>}
          <div className={styles.modalActions}><button type="button" className={styles.secondaryButton} onClick={() => setNewProjectOpen(false)}>Cancel</button><button type="submit" className={styles.primaryButton}><Icon name="plus" size={16} /> Create project</button></div>
        </form>
      </Modal>}
      {projectToDelete && <Modal title="Delete project?" description={`Remove ${projectToDelete} from this workspace?`} onClose={() => setProjectToDelete(null)}>
        <p className={styles.deletePrompt}>This removes the sample project from the dashboard. Project records are demo-only and aren’t saved to the website.</p>
        <div className={styles.modalActions}><button type="button" className={styles.secondaryButton} onClick={() => setProjectToDelete(null)}>Cancel</button><button type="button" className={styles.dangerButton} onClick={confirmProjectDelete}><Icon name="trash" size={15} /> Delete project</button></div>
      </Modal>}
      {productToDelete && <Modal title="Delete product?" description={`Remove ${productToDelete} from the website catalogue?`} onClose={() => setProductToDelete(null)}>
        <p className={styles.deletePrompt}>This removes the product from the public website catalogue and cannot be undone.</p>
        <div className={styles.modalActions}><button type="button" className={styles.secondaryButton} onClick={() => setProductToDelete(null)}>Cancel</button><button type="button" className={styles.dangerButton} disabled={syncState === 'saving'} onClick={confirmProductDelete}><Icon name="trash" size={15} /> {syncState === 'saving' ? 'Publishing…' : 'Delete product'}</button></div>
      </Modal>}
      {productToEdit && <Modal title="Edit product" description="Changes are published to the public website catalogue." onClose={() => setProductToEdit(null)}>
        <form onSubmit={async (event) => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          const name = String(form.get('name')).trim();
          const category = String(form.get('category')).trim();
          const quantity = String(form.get('quantity')).trim();
          const stock = String(form.get('stock'));
          const summary = String(form.get('summary')).trim();
          const heroTitleFontSize = Number(form.get('heroTitleFontSize'));
          const heroTitleLineHeight = Number(form.get('heroTitleLineHeight'));
          const useImageGradient = form.get('useImageGradient') === 'on';
          const gradientStart = String(form.get('gradientStart') ?? '');
          const gradientEnd = String(form.get('gradientEnd') ?? '');
          const imageFrame = readProductImageFrame(form);
          if (!name || !category || !quantity || !summary) { setFormError('Complete each field before saving the product.'); return; }
          if (productToEdit.id === 'wall-mount' && (!Number.isInteger(heroTitleFontSize) || heroTitleFontSize < 48 || heroTitleFontSize > 96)) { setFormError('Set the hero title font size between 48 and 96 pixels.'); return; }
          if (productToEdit.id === 'wall-mount' && (!Number.isFinite(heroTitleLineHeight) || heroTitleLineHeight < 0.9 || heroTitleLineHeight > 1.4)) { setFormError('Set the hero title line height between 0.90 and 1.40.'); return; }
          if (!imageFrame) { setFormError('Choose valid image framing settings before saving.'); return; }
          if (useImageGradient && (!/^#[0-9a-f]{6}$/i.test(gradientStart) || !/^#[0-9a-f]{6}$/i.test(gradientEnd))) { setFormError('Choose both gradient colors before saving.'); return; }
          if (productRows.some((product) => product.id !== productToEdit.id && product.name.toLowerCase() === name.toLowerCase())) { setFormError('A product with that name already exists.'); return; }
          const selectedImage = form.get('image');
          const imageFile = selectedImage instanceof File && selectedImage.size > 0 ? selectedImage : null;
          let uploadedImagePath: string | undefined;
          if (imageFile) {
            try {
              uploadedImagePath = await uploadProductImage(imageFile, productToEdit.id);
            } catch (error) {
              setFormError(error instanceof Error ? error.message : 'Could not upload product image.');
              return;
            }
          }
          const updatedProducts = productRows.map((product) => product.id === productToEdit.id
            ? {
              ...product,
              name,
              category,
              quantity,
              stock,
              summary,
              ...(productToEdit.id === 'wall-mount' ? { heroTitleFontSize, heroTitleLineHeight } : {}),
              ...imageFrame,
              imageGradient: useImageGradient ? { start: gradientStart, end: gradientEnd } : undefined,
              initials: name.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase(),
              ...(uploadedImagePath ? { imagePath: uploadedImagePath } : {}),
            }
            : product);
          if (!await saveSiteContent({ ...siteContent, products: updatedProducts })) {
            if (uploadedImagePath) await cleanUpUnusedImage(uploadedImagePath);
            setFormError('Could not publish this product. Close the dialog to review the website sync error.');
            return;
          }
          setProductToEdit(null);
          if (uploadedImagePath && productToEdit.imagePath) {
            try {
              await removeProductImage(productToEdit.imagePath);
            } catch (error) {
              setSyncError(`Product updated, but its previous image could not be removed from storage: ${error instanceof Error ? error.message : 'Unknown error'}`);
            }
          }
        }}>
          <label>Product name<input name="name" required defaultValue={productToEdit.name} autoFocus /></label>
          {productToEdit.id === 'wall-mount' && <label>Hero title font size (px)<input name="heroTitleFontSize" type="number" min={48} max={96} step={1} required defaultValue={productToEdit.heroTitleFontSize ?? 64} /></label>}
          {productToEdit.id === 'wall-mount' && <label>Hero title line height (ratio)<input name="heroTitleLineHeight" type="number" min={0.9} max={1.4} step={0.01} required defaultValue={productToEdit.heroTitleLineHeight ?? 1.05} /></label>}
          <label>Category<select name="category" required defaultValue={productToEdit.category}>
            {PRODUCT_CATEGORIES.map((category) => <option key={category}>{category}</option>)}
            {!PRODUCT_CATEGORIES.some((category) => category.toLowerCase() === productToEdit.category.toLowerCase()) && <option value={productToEdit.category}>{productToEdit.category} (current category)</option>}
          </select></label>
          <label>Website summary<input name="summary" required defaultValue={productToEdit.summary} /></label>
          <ProductImageEditor product={productToEdit} />
          <label>Availability<select name="stock" defaultValue={productToEdit.stock}><option>In stock</option><option>Low stock</option><option>Available</option></select></label>
          <label>Quantity<input name="quantity" required defaultValue={productToEdit.quantity} /></label>
          {formError && <p className={styles.formError} role="alert">{formError}</p>}
          <div className={styles.modalActions}><button type="button" className={styles.secondaryButton} onClick={() => setProductToEdit(null)}>Cancel</button><button type="submit" className={styles.primaryButton} disabled={syncState === 'saving'}>{syncState === 'saving' ? 'Publishing…' : 'Save and publish'}</button></div>
        </form>
      </Modal>}
      {newProductOpen && <Modal title="Add a product" description="Add a product to the public website catalogue." onClose={() => setNewProductOpen(false)}>
        <form onSubmit={async (event) => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          const name = String(form.get('name')).trim();
          const category = String(form.get('category')).trim();
          const quantity = String(form.get('quantity')).trim();
          const stock = String(form.get('stock'));
          const summary = String(form.get('summary')).trim();
          const useImageGradient = form.get('useImageGradient') === 'on';
          const gradientStart = String(form.get('gradientStart') ?? '');
          const gradientEnd = String(form.get('gradientEnd') ?? '');
          const imageFrame = readProductImageFrame(form);
          if (!name || !category || !quantity || !summary) { setFormError('Complete each field before adding the product.'); return; }
          if (!imageFrame) { setFormError('Choose valid image framing settings before adding the product.'); return; }
          if (useImageGradient && (!/^#[0-9a-f]{6}$/i.test(gradientStart) || !/^#[0-9a-f]{6}$/i.test(gradientEnd))) { setFormError('Choose both gradient colors before adding the product.'); return; }
          if (productRows.some((product) => product.name.toLowerCase() === name.toLowerCase())) { setFormError('A product with that name already exists.'); return; }
          const id = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
          const href = `/en/products/${id}`;
          if (!id || productRows.some((product) => product.id === id || product.href === href) || siteContent.pages[href]) { setFormError('This product name creates a duplicate or invalid website URL.'); return; }
          const initials = name.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase();
          const selectedImage = form.get('image');
          const imageFile = selectedImage instanceof File && selectedImage.size > 0 ? selectedImage : null;
          let imagePath: string | undefined;
          if (imageFile) {
            try {
              imagePath = await uploadProductImage(imageFile, id);
            } catch (error) {
              setFormError(error instanceof Error ? error.message : 'Could not upload product image.');
              return;
            }
          }
          const newProduct = { id, name, category, stock, quantity, href, summary, initials, tone: 'mint', ...imageFrame, ...(imagePath ? { imagePath } : {}), ...(useImageGradient ? { imageGradient: { start: gradientStart, end: gradientEnd } } : {}) };
          if (!await saveSiteContent({ ...siteContent, products: [newProduct, ...productRows] })) {
            if (imagePath) await cleanUpUnusedImage(imagePath);
            setFormError('Could not publish this product. Close the dialog to review the website sync error.');
            return;
          }
          setQuery('');
          setNewProductOpen(false);
        }}>
          <label>Product name<input name="name" required placeholder="Product name" autoFocus /></label>
          <label>Category<select name="category" required defaultValue="">
            <option value="" disabled>Choose a product category</option>
            {PRODUCT_CATEGORIES.map((category) => <option key={category}>{category}</option>)}
          </select></label>
          <label>Website summary<input name="summary" required placeholder="Short product description" /></label>
          <ProductImageEditor />
          <label>Availability<select name="stock" defaultValue="In stock"><option>In stock</option><option>Low stock</option><option>Available</option></select></label>
          <label>Quantity<input name="quantity" required placeholder="e.g. 24 units" /></label>
          {formError && <p className={styles.formError} role="alert">{formError}</p>}
          <div className={styles.modalActions}><button type="button" className={styles.secondaryButton} onClick={() => setNewProductOpen(false)}>Cancel</button><button type="submit" className={styles.primaryButton} disabled={syncState === 'saving'}><Icon name="plus" size={16} /> {syncState === 'saving' ? 'Publishing…' : 'Add product'}</button></div>
        </form>
      </Modal>}
      {selectedDetail && <Modal title={selectedDetail.title} description={selectedDetail.subtitle} onClose={() => setSelectedDetail(null)}>
        <dl className={styles.detailList}>{selectedDetail.fields.map((field) => <div key={field.label}><dt>{field.label}</dt><dd>{field.value}</dd></div>)}</dl>
        <div className={styles.modalActions}><button className={styles.primaryButton} onClick={() => setSelectedDetail(null)}>Done</button></div>
      </Modal>}
      {mobileNavOpen && <button className={styles.mobileScrim} aria-label="Close navigation" onClick={() => setMobileNavOpen(false)} />}
    </div>
  );
}

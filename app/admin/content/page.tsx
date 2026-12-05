'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { defaultSiteContent, isSiteContent, type RouteContent, type SiteContent } from '../../site-content';
import styles from './content.module.css';

type RouteField = keyof RouteContent;
type HomeField = Exclude<keyof SiteContent['home'], 'stories'>;

function ContentField({ label, value, onChange, multiline = false }: { label: string; value: string; onChange: (value: string) => void; multiline?: boolean }) {
  return (
    <label className={styles.field}>
      <span>{label}</span>
      {multiline
        ? <textarea value={value} onChange={(event) => onChange(event.target.value)} rows={4} />
        : <input value={value} onChange={(event) => onChange(event.target.value)} />}
    </label>
  );
}

export default function WebsiteContentPage() {
  const [content, setContent] = useState<SiteContent>(defaultSiteContent);
  const [selectedPage, setSelectedPage] = useState('home');
  const [loading, setLoading] = useState(true);
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    fetch('/api/site-content')
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || 'Could not load website content.');
        if (!isSiteContent(result.content)) throw new Error('The saved website content has an invalid format.');
        return result.content;
      })
      .then((loadedContent) => {
        if (active) {
          setContent(loadedContent);
          setLoaded(true);
        }
      })
      .catch((loadError: unknown) => {
        if (active) setError(loadError instanceof Error ? loadError.message : 'Could not load website content.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  function updateHome(field: HomeField, value: string) {
    setContent((current) => ({ ...current, home: { ...current.home, [field]: value } }));
    setMessage('');
  }

  function updatePage(field: RouteField, value: string) {
    setContent((current) => ({
      ...current,
      pages: { ...current.pages, [selectedPage]: { ...current.pages[selectedPage], [field]: value } },
    }));
    setMessage('');
  }

  function updateStory(index: number, field: 'title' | 'description', value: string) {
    setContent((current) => ({
      ...current,
      home: {
        ...current.home,
        stories: current.home.stories.map((story, storyIndex) => storyIndex === index ? { ...story, [field]: value } : story),
      },
    }));
    setMessage('');
  }

  async function saveContent(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setMessage('');
    setError('');

    try {
      const response = await fetch('/api/site-content', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(content),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Could not publish website content.');
      setMessage('Changes saved and published to the website.');
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Could not publish website content.');
    } finally {
      setSaving(false);
    }
  }

  const home = content.home;
  const page = content.pages[selectedPage];

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <div>
          <Link className={styles.backLink} href="/admin">← Admin portal</Link>
          <h1>Website content</h1>
          <p>Edit public page copy here. Saving publishes changes from the shared Supabase content store.</p>
        </div>
        <label className={styles.pagePicker}>
          <span>Page to edit</span>
          <select value={selectedPage} onChange={(event) => { setSelectedPage(event.target.value); setError(''); setMessage(''); }}>
            <option value="home">Home page</option>
            {Object.entries(content.pages).map(([path, pageContent]) => <option value={path} key={path}>{pageContent.title} ({path})</option>)}
          </select>
        </label>
      </header>

      {error && <p className={styles.error} role="alert">{error}</p>}
      {message && <p className={styles.success} role="status">{message}</p>}

      {loading ? <p className={styles.notice}>Loading saved website content…</p> : !loaded ? (
        <div className={styles.error} role="alert">
          Website content could not be loaded, so editing is disabled to prevent overwriting saved content.
          <button type="button" onClick={() => window.location.reload()}>Try again</button>
        </div>
      ) : (
        <form className={styles.form} onSubmit={saveContent}>
          {selectedPage === 'home' ? <>
            <section className={styles.section}>
              <h2>Hero</h2>
              <ContentField label="Headline (use a new line for line breaks)" value={home.heroTitle} multiline onChange={(value) => updateHome('heroTitle', value)} />
              <div className={styles.twoColumns}>
                <ContentField label="Button label" value={home.heroLinkLabel} onChange={(value) => updateHome('heroLinkLabel', value)} />
                <ContentField label="Button URL" value={home.heroLinkHref} onChange={(value) => updateHome('heroLinkHref', value)} />
              </div>
            </section>

            <section className={styles.section}>
              <h2>Energy stories</h2>
              <div className={styles.storyGrid}>
                {home.stories.map((story, index) => <article className={styles.story} key={index}>
                  <h3>Story {index + 1}</h3>
                  <ContentField label="Headline" value={story.title} multiline onChange={(value) => updateStory(index, 'title', value)} />
                  <ContentField label="Description" value={story.description} multiline onChange={(value) => updateStory(index, 'description', value)} />
                </article>)}
              </div>
            </section>

            <section className={styles.section}>
              <h2>Home energy section</h2>
              <ContentField label="Headline" value={home.energyTitle} multiline onChange={(value) => updateHome('energyTitle', value)} />
              <ContentField label="Description" value={home.energyCopy} multiline onChange={(value) => updateHome('energyCopy', value)} />
              <div className={styles.twoColumns}>
                <ContentField label="Button label" value={home.energyLinkLabel} onChange={(value) => updateHome('energyLinkLabel', value)} />
                <ContentField label="Button URL" value={home.energyLinkHref} onChange={(value) => updateHome('energyLinkHref', value)} />
              </div>
            </section>

            <section className={styles.section}>
              <h2>Featured product section</h2>
              <ContentField label="Headline" value={home.microTitle} onChange={(value) => updateHome('microTitle', value)} />
              <ContentField label="Description" value={home.microCopy} multiline onChange={(value) => updateHome('microCopy', value)} />
              <div className={styles.twoColumns}>
                <ContentField label="Button label" value={home.microLinkLabel} onChange={(value) => updateHome('microLinkLabel', value)} />
                <ContentField label="Button URL" value={home.microLinkHref} onChange={(value) => updateHome('microLinkHref', value)} />
              </div>
              <ContentField label="Catalogue heading" value={home.catalogueTitle} onChange={(value) => updateHome('catalogueTitle', value)} />
              <ContentField label="Catalogue description" value={home.catalogueCopy} onChange={(value) => updateHome('catalogueCopy', value)} />
            </section>

            <section className={styles.section}>
              <h2>App and support sections</h2>
              <ContentField label="App section heading" value={home.appTitle} onChange={(value) => updateHome('appTitle', value)} />
              <ContentField label="App section description" value={home.appCopy} multiline onChange={(value) => updateHome('appCopy', value)} />
              <div className={styles.twoColumns}>
                <ContentField label="App button label" value={home.appLinkLabel} onChange={(value) => updateHome('appLinkLabel', value)} />
                <ContentField label="App button URL" value={home.appLinkHref} onChange={(value) => updateHome('appLinkHref', value)} />
              </div>
              <ContentField label="Support section heading" value={home.supportTitle} onChange={(value) => updateHome('supportTitle', value)} />
            </section>
          </> : page ? (
            <section className={styles.section}>
              <h2>Page content</h2>
              <p className={styles.path}>{selectedPage}</p>
              <ContentField label="Page title" value={page.title} onChange={(value) => updatePage('title', value)} />
              <ContentField label="Section label" value={page.kicker} onChange={(value) => updatePage('kicker', value)} />
              <ContentField label="Headline" value={page.tagline} multiline onChange={(value) => updatePage('tagline', value)} />
              <ContentField label="Description" value={page.copy} multiline onChange={(value) => updatePage('copy', value)} />
            </section>
          ) : <p className={styles.error} role="alert">This page does not have editable content.</p>}

          <div className={styles.actions}>
            <button type="submit" disabled={saving}>{saving ? 'Publishing…' : 'Save and publish'}</button>
          </div>
        </form>
      )}
    </main>
  );
}

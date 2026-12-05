import SiteShell from './site-shell';
import { getSiteContent } from '../lib/site-content';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const content = await getSiteContent();
  return <SiteShell content={content} />;
}

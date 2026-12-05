import SiteShell from '../site-shell';
import { getSiteContent } from '../../lib/site-content';

export const dynamic = 'force-dynamic';

export default async function RoutePage({ params }: { params: { slug: string[] } }) {
  const path = `/${params.slug.join('/')}`;
  const content = await getSiteContent();
  return <SiteShell routePath={path} content={content} />;
}

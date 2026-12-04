import SiteShell from '../site-shell';
import { routeData } from '../route-data';

export function generateStaticParams() {
  return Object.keys(routeData).map((path) => ({ slug: path.replace(/^\//, '').split('/') }));
}

export default function RoutePage({ params }) {
  const path = `/${params.slug.join('/')}`;
  return <SiteShell routePath={path} />;
}

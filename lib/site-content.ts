import { defaultSiteContent, isSiteContent, rebrandSiteContent, type SiteContent } from '../app/site-content';
import { isSupabaseConfigured } from './supabase/config';
import { createSupabaseServerClient } from './supabase/server';

export async function getSiteContent(): Promise<SiteContent> {
  if (!isSupabaseConfigured()) return rebrandSiteContent(defaultSiteContent);

  const supabase = await createSupabaseServerClient();
  if (!supabase) throw new Error('Supabase is configured but the server client could not be created.');

  const { data, error } = await supabase
    .from('site_content')
    .select('document')
    .eq('id', 'main')
    .maybeSingle();

  if (error) throw new Error(`Could not load website content: ${error.message}`);
  if (!data) return rebrandSiteContent(defaultSiteContent);
  if (!isSiteContent(data.document)) throw new Error('The saved website content has an invalid format.');

  return rebrandSiteContent(data.document);
}

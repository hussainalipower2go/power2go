import { NextResponse } from 'next/server';
import { isSiteContent } from '../../site-content';
import { getSiteContent } from '../../../lib/site-content';
import { createSupabaseServerClient } from '../../../lib/supabase/server';

export const dynamic = 'force-dynamic';

async function getAdminClient() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { error: NextResponse.json({ error: 'Supabase is not configured.' }, { status: 503 }) };

  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) return { error: NextResponse.json({ error: 'Please sign in to continue.' }, { status: 401 }) };

  const { data: isAdmin, error: roleError } = await supabase.rpc('is_site_admin');
  if (roleError || !isAdmin) return { error: NextResponse.json({ error: 'Your account does not have website admin access.' }, { status: 403 }) };

  return { supabase, user };
}

export async function GET() {
  const access = await getAdminClient();
  if ('error' in access) return access.error;

  try {
    return NextResponse.json({ content: await getSiteContent() });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Could not load website content.';
    return NextResponse.json({ error: message }, { status: 503 });
  }
}

export async function PUT(request: Request) {
  const access = await getAdminClient();
  if ('error' in access) return access.error;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Request body must be valid JSON.' }, { status: 400 });
  }

  if (!isSiteContent(body)) {
    return NextResponse.json({ error: 'Website content is incomplete or has an invalid format.' }, { status: 422 });
  }

  const { error } = await access.supabase
    .from('site_content')
    .upsert(
      { id: 'main', document: body, updated_by: access.user.id, updated_at: new Date().toISOString() },
      { onConflict: 'id' },
    );

  if (error) return NextResponse.json({ error: `Could not save website content: ${error.message}` }, { status: 500 });
  return NextResponse.json({ ok: true });
}

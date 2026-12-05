import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

const loginPath = '/admin/login';

export async function middleware(request: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const isLoginPage = request.nextUrl.pathname.replace(/\/+$/, '') === loginPath;

  if (!url || !anonKey) {
    if (isLoginPage) return NextResponse.next();
    return NextResponse.redirect(new URL(`${loginPath}/?setup=required`, request.url));
  }

  let response = NextResponse.next({ request });
  const supabase = createServerClient(url, anonKey, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) {
    if (isLoginPage) return response;
    return NextResponse.redirect(new URL(loginPath, request.url));
  }

  const { data: isAdmin, error: roleError } = await supabase.rpc('is_site_admin');
  if (roleError || !isAdmin) {
    if (isLoginPage) return response;
    return NextResponse.redirect(new URL(`${loginPath}?error=not-admin`, request.url));
  }

  if (isLoginPage) return NextResponse.redirect(new URL('/admin/', request.url));
  return response;
}

export const config = {
  matcher: ['/admin/:path*'],
};

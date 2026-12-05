'use client';

import Link from 'next/link';
import { useState } from 'react';
import { createSupabaseBrowserClient } from '../../../lib/supabase/browser';
import { isSupabaseConfigured } from '../../../lib/supabase/config';

export default function AdminLoginPage() {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function signIn(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setError('Supabase is not configured. Add the public project URL and anon key to your environment.');
      return;
    }

    const form = new FormData(event.currentTarget);
    setBusy(true);
    setError('');

    try {
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: String(form.get('email')).trim(),
        password: String(form.get('password')),
      });

      if (signInError) {
        setError(signInError.message);
        return;
      }

      const { data: isAdmin, error: roleError } = await supabase.rpc('is_site_admin');
      if (roleError || !isAdmin) {
        const { error: signOutError } = await supabase.auth.signOut();
        setError(roleError?.message || signOutError?.message || 'This account has not been granted website admin access.');
        return;
      }

      window.location.assign('/admin');
    } catch (signInError) {
      setError(signInError instanceof Error ? signInError.message : 'Could not sign in. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  if (!isSupabaseConfigured()) {
    return (
      <main className="admin-login">
        <section className="admin-login-card">
          <h1>Connect the website</h1>
          <p>Admin sign-in is disabled until Supabase is configured. This keeps the management portal closed until its secure data source is ready.</p>
          <ol>
            <li>Create a Supabase project.</li>
            <li>Run <code>supabase/migrations/202612050001_site_content.sql</code> in its SQL editor.</li>
            <li>Set <code>NEXT_PUBLIC_SUPABASE_URL</code> and <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> locally and in the live deployment environment.</li>
            <li>Create an Auth user, then add that user to <code>public.admin_users</code> using the setup SQL in the README.</li>
          </ol>
          <p className="admin-login-note">Do not use a service-role key in the browser or commit credentials to source control.</p>
          <Link href="/">Return to website</Link>
        </section>
      </main>
    );
  }

  return (
    <main className="admin-login">
      <section className="admin-login-card">
        <Link href="/" className="admin-login-brand">Power2Go</Link>
        <h1>Admin sign in</h1>
        <p>Sign in with an account that has website admin access.</p>
        <form onSubmit={signIn}>
          <label>Email<input name="email" type="email" autoComplete="username" required /></label>
          <label>Password<input name="password" type="password" autoComplete="current-password" required /></label>
          {error && <p className="admin-login-error" role="alert">{error}</p>}
          <button type="submit" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
        </form>
        <Link href="/">Return to website</Link>
      </section>
    </main>
  );
}

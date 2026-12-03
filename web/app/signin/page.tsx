'use client';
import { useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';

export default function SignIn() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [err, setErr] = useState('');

  async function go(e: React.FormEvent) {
    e.preventDefault();
    setErr('');
    const sb = supabase();
    if (!sb) { setErr('Sign-in is not connected yet.'); return; }
    const { error } = await sb.auth.signInWithOtp({ email: email.trim(), options: { emailRedirectTo: `${location.origin}/welcome` } });
    if (error) setErr(error.message); else setSent(true);
  }

  return (
    <main className="wrap">
      <div className="eyebrow"><Link href="/" style={{ textDecoration: 'none' }}>In My Life</Link></div>
      <h1 style={{ margin: '.8rem 0' }}>Open your book</h1>
      {sent ? (
        <p>We have emailed you a link. Open it on this device and you will be taken straight to your book. There is no password to remember.</p>
      ) : (
        <form onSubmit={go}>
          <label className="muted" htmlFor="email">Your email address</label>
          <input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email"
            style={{ display: 'block', width: '100%', margin: '.4rem 0 1rem', padding: '.7rem', font: 'inherit', border: '1px solid var(--line)', borderRadius: '.4rem' }} />
          <button className="btn" type="submit">Email me a link</button>
          {err && <p style={{ color: 'var(--terra)' }}>{err}</p>}
        </form>
      )}
    </main>
  );
}

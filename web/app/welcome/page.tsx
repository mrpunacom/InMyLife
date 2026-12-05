'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { useBook } from '@/lib/useBook';

export default function Welcome() {
  const router = useRouter();
  const { loading, signedIn, bookId } = useBook();
  const [code, setCode] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (loading) return;
    if (!signedIn) router.replace('/signin');
    else if (bookId) router.replace('/book');
  }, [loading, signedIn, bookId, router]);

  async function redeem(e: React.FormEvent) {
    e.preventDefault();
    setErr(''); setBusy(true);
    const { error } = await supabase()!.rpc('redeem_gift_code', { p_code: code });
    setBusy(false);
    if (error) setErr(error.message); else router.replace('/book/for');
  }

  if (loading || !signedIn || bookId) return <main className="wrap"><div className="card"><p className="muted">One moment…</p></div></main>;
  return (
    <main className="wrap">
      <div className="card">
        <div className="eyebrow">Welcome</div>
        <h1 style={{ margin: '.8rem 0' }}>Your gift code</h1>
        <p>Your code is printed inside the front cover of your book. You only need it once.</p>
        <form onSubmit={redeem}>
          <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="e.g. MUM-ABCD-1234" required className="field" style={{ textTransform: 'uppercase' }} />
          <button className="btn" type="submit" disabled={busy}>Open my book</button>
          {err && <p style={{ color: 'var(--terra)' }}>{err}</p>}
        </form>
      </div>
    </main>
  );
}

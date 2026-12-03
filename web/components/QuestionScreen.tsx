'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { typeLabel, type Question } from '@/lib/book';

type Ref = { n: number; id: string } | undefined;
const href = (r: Ref, fallback: string) => (r ? `/book/${r.n}/${r.id}` : fallback);

/** One question per screen. Autosaves to this device for now; Supabase persistence comes next. */
export function QuestionScreen(p: { chapterNo: number; chapterTitle: string; question: Question; index: number; total: number; prev: Ref; next: Ref }) {
  const key = `iml:${p.question.id}`;
  const [text, setText] = useState('');
  const [passed, setPassed] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    try {
      const v = JSON.parse(localStorage.getItem(key) || 'null');
      if (v) { setText(v.text || ''); setPassed(!!v.passed); }
    } catch {}
  }, [key]);

  useEffect(() => {
    const t = setTimeout(() => {
      try { localStorage.setItem(key, JSON.stringify({ text, passed })); setSaved(true); } catch {}
    }, 500);
    setSaved(false);
    return () => clearTimeout(t);
  }, [text, passed, key]);

  return (
    <main className="wrap">
      <div className="eyebrow"><Link href={`/book/${p.chapterNo}`} style={{ textDecoration: 'none' }}>Chapter {p.chapterNo} · {p.chapterTitle}</Link></div>
      <div className="bar"><i style={{ width: `${((p.index + 1) / p.total) * 100}%` }} /></div>
      <div className="eyebrow" style={{ color: 'var(--grey)' }}>{typeLabel[p.question.type] ?? p.question.type}</div>
      <h1 className="qtext">{p.question.text}</h1>
      <textarea value={text} onChange={(e) => setText(e.target.value)} placeholder="Write here, in your own words…" aria-label="Your answer" disabled={passed} />
      <p className="muted">{saved ? 'Saved on this device' : 'Saving…'}</p>
      <label className="muted"><input type="checkbox" checked={passed} onChange={(e) => setPassed(e.target.checked)} /> Pass on this one</label>
      <div className="nav">
        <Link className="btn ghost" href={href(p.prev, `/book/${p.chapterNo}`)}>Back</Link>
        <Link className="btn" href={href(p.next, '/book')}>{p.next ? 'Next' : 'Finish'}</Link>
      </div>
    </main>
  );
}

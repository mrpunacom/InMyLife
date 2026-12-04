'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { typeLabel, type Question } from '@/lib/book';
import { supabase } from '@/lib/supabase';
import { chapterTheme } from '@/lib/theme';
import { useBook } from '@/lib/useBook';
import { Recorder } from './Recorder';

type Ref = { n: number; id: string } | undefined;
const href = (r: Ref, fallback: string) => (r ? `/book/${r.n}/${r.id}` : fallback);

/** One question per screen. Autosaves to this device for now; Supabase persistence comes next. */
export function QuestionScreen(p: { chapterNo: number; chapterTitle: string; question: Question; index: number; total: number; prev: Ref; next: Ref }) {
  const key = `iml:${p.question.id}`;
  const { loading, bookId } = useBook();
  const [text, setText] = useState('');
  const [passed, setPassed] = useState(false);
  const [saved, setSaved] = useState(false);
  const [ready, setReady] = useState(false);

  // Load: from the account when signed in with a book, otherwise from this device.
  useEffect(() => {
    if (loading) return;
    let alive = true;
    (async () => {
      let v: { text?: string; passed?: boolean } | null = null;
      const sb = supabase();
      if (sb && bookId) {
        const { data } = await sb.from('answers').select('body,passed').eq('book_id', bookId).eq('question_id', p.question.id).maybeSingle();
        if (data) v = { text: data.body, passed: data.passed };
      } else {
        try { v = JSON.parse(localStorage.getItem(key) || 'null'); } catch {}
      }
      if (!alive) return;
      setText(v?.text || ''); setPassed(!!v?.passed); setReady(true);
    })();
    return () => { alive = false; };
  }, [loading, bookId, key, p.question.id]);

  // Autosave, half a second after the last keystroke.
  useEffect(() => {
    if (!ready) return;
    setSaved(false);
    const t = setTimeout(async () => {
      const sb = supabase();
      if (sb && bookId) {
        const { error } = await sb.from('answers').upsert({ book_id: bookId, question_id: p.question.id, body: text, passed, updated_at: new Date().toISOString() });
        if (!error) setSaved(true);
      } else {
        try { localStorage.setItem(key, JSON.stringify({ text, passed })); setSaved(true); } catch {}
      }
    }, 500);
    return () => clearTimeout(t);
  }, [text, passed, ready, bookId, key, p.question.id]);


  return (
    <main className="wrap" style={chapterTheme(p.chapterNo)}>
      <div className="card top">
        <div className="eyebrow"><Link href={`/book/${p.chapterNo}`} style={{ textDecoration: 'none' }}>Chapter {p.chapterNo} · {p.chapterTitle}</Link></div>
        <div className="bar"><i style={{ width: `${((p.index + 1) / p.total) * 100}%` }} /></div>
        <div className="eyebrow" style={{ color: 'var(--grey)' }}>{typeLabel[p.question.type] ?? p.question.type}</div>
        <h1 className="qtext">{p.question.text}</h1>
        <textarea value={text} onChange={(e) => setText(e.target.value)} placeholder="Write here, in your own words…" aria-label="Your answer" disabled={passed} />
        {bookId && <Recorder bookId={bookId} questionId={p.question.id} onUseText={(t) => setText((cur) => (cur ? cur.trimEnd() + '\n\n' : '') + t)} />}
        <p className="muted">{saved ? (bookId ? 'Saved to your book' : 'Saved on this device') : 'Saving…'}</p>
        <label className="muted"><input type="checkbox" checked={passed} onChange={(e) => setPassed(e.target.checked)} /> Pass on this one</label>
        <div className="nav">
          <Link className="btn ghost" href={href(p.prev, `/book/${p.chapterNo}`)}>Back</Link>
          <Link className="btn" href={href(p.next, '/book')}>{p.next ? 'Next' : 'Finish'}</Link>
        </div>
      </div>
    </main>
  );
}

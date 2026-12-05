'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { typeLabel, type Question } from '@/lib/book';
import type { Range } from '@/lib/spoken';
import { supabase } from '@/lib/supabase';
import { chapterTheme } from '@/lib/theme';
import { useBook } from '@/lib/useBook';
import { AnswerBox, type AnswerHandle } from './AnswerBox';
import { LockedExtras } from './LockedExtras';
import { Photos } from './Photos';
import { Recorder } from './Recorder';

type Ref = { n: number; id: string } | undefined;
const href = (r: Ref, fallback: string) => (r ? `/book/${r.n}/${r.id}` : fallback);

/** One question per screen. Autosaves to the book when signed in, otherwise to this device. */
export function QuestionScreen(p: { chapterNo: number; chapterTitle: string; question: Question; index: number; total: number; prev: Ref; next: Ref }) {
  const key = `iml:${p.question.id}`;
  const { loading, signedIn, bookId } = useBook();
  const [text, setText] = useState('');
  const [spoken, setSpoken] = useState<Range[]>([]);
  const answer = useRef<AnswerHandle>(null);
  const [passed, setPassed] = useState(false);
  const [saved, setSaved] = useState(false);
  const [ready, setReady] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);
  const pending = useRef<(() => void) | null>(null);

  // Load: from the account when signed in with a book, otherwise from this device.
  useEffect(() => {
    if (loading) return;
    let alive = true;
    setReady(false); setLoadFailed(false);
    (async () => {
      let v: { text?: string; spoken?: Range[]; passed?: boolean } | null = null;
      const sb = supabase();
      if (sb && bookId) {
        const { data, error } = await sb.from('answers').select('body,spoken,passed').eq('book_id', bookId).eq('question_id', p.question.id).maybeSingle();
        // Never show an empty box after a failed load: autosave would write it over the saved answer.
        if (error) { if (alive) setLoadFailed(true); return; }
        if (data) v = { text: data.body, spoken: data.spoken, passed: data.passed };
      } else {
        try { v = JSON.parse(localStorage.getItem(key) || 'null'); } catch {}
      }
      if (!alive) return;
      setText(v?.text || ''); setSpoken(v?.spoken ?? []); setPassed(!!v?.passed); setReady(true);
    })();
    return () => { alive = false; };
  }, [loading, bookId, key, p.question.id]);

  // Autosave, half a second after the last keystroke.
  useEffect(() => {
    if (!ready) return;
    setSaved(false);
    const save = async () => {
      pending.current = null;
      const sb = supabase();
      if (sb && bookId) {
        const { error } = await sb.from('answers').upsert({ book_id: bookId, question_id: p.question.id, body: text, spoken, passed, updated_at: new Date().toISOString() });
        if (!error) setSaved(true);
      } else {
        try { localStorage.setItem(key, JSON.stringify({ text, spoken, passed })); setSaved(true); } catch {}
      }
    };
    pending.current = save;
    const t = setTimeout(save, 500);
    return () => clearTimeout(t);
  }, [text, spoken, passed, ready, bookId, key, p.question.id]);

  // Leaving the screen within that half second must not lose the last words.
  useEffect(() => () => { pending.current?.(); }, []);

  return (
    <main className="wrap" style={chapterTheme(p.chapterNo)}>
      <img className="watermark" src={`/art/ch${p.chapterNo}.jpg`} alt="" />
      <div className="card top">
        <div className="eyebrow"><Link href={`/book/${p.chapterNo}`} style={{ textDecoration: 'none' }}>Chapter {p.chapterNo} · {p.chapterTitle}</Link></div>
        <div className="bar"><i style={{ width: `${((p.index + 1) / p.total) * 100}%` }} /></div>
        <div className="eyebrow" style={{ color: 'var(--grey)' }}>{typeLabel[p.question.type] ?? p.question.type}</div>
        <h1 className="qtext">{p.question.text}</h1>
        {ready ? (
          <AnswerBox key={`${key}:${bookId}`} ref={answer} text={text} spoken={spoken} disabled={passed} onChange={(t, s) => { setText(t); setSpoken(s); }} />
        ) : (
          <div className="answer off" aria-hidden />
        )}
        <p className="muted">{loadFailed ? 'We could not open your saved answer. Check your connection and reload the page.' : !ready ? 'One moment…' : saved ? (bookId ? 'Saved to your book' : 'Saved on this device') : 'Saving…'}</p>
        {bookId && (
          <>
            <Recorder bookId={bookId} questionId={p.question.id} onUseText={(t) => answer.current?.addSpoken(t)} />
            <Photos bookId={bookId} questionId={p.question.id} />
          </>
        )}
        {!loading && !bookId && supabase() && <LockedExtras signedIn={signedIn} />}
        <label className="muted"><input type="checkbox" checked={passed} onChange={(e) => setPassed(e.target.checked)} /> Pass on this one</label>
        <div className="nav">
          <Link className="btn ghost" href={href(p.prev, `/book/${p.chapterNo}`)}>Back</Link>
          <Link className="btn" href={href(p.next, '/book')}>{p.next ? 'Next' : 'Finish'}</Link>
        </div>
      </div>
    </main>
  );
}

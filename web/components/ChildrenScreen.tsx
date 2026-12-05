'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { MouseEvent } from 'react';
import { childQuestion, firstName, MAX_CHILDREN } from '@/lib/book';
import { chapterTheme } from '@/lib/theme';
import { highestNamed, useChildBoxes } from '@/lib/useChildBoxes';
import { useChildProgress } from '@/lib/useChildProgress';
import { useFields } from '@/lib/useFields';
import { Field } from './Field';

type Props = { chapterNo: number; chapterTitle: string; index: number; total: number; prevHref: string; nextHref: string; nextLabel: string };

/** One card per child on the family tree. The names are the same boxes as on the tree. */
export function ChildrenScreen(p: Props) {
  const router = useRouter();
  const { values: v, set, flush, ready, note } = useFields();
  const { pages, failed } = useChildProgress();
  const parts = childQuestion.question.perChild!;

  // A child with a story stays listed even if the name is removed.
  const born = Object.keys(v).filter((k) => /^child\d+\.born$/.test(k) && v[k].trim()).map((k) => parseInt(k.slice(5), 10));
  const [count, addChild] = useChildBoxes(Math.max(highestNamed(v), 0, ...born, ...Object.keys(pages).map(Number)), 1);

  // A name just typed must be saved before the next screen asks for it.
  const go = (to: string) => async (e: MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    if (await flush()) router.push(to);
  };

  return (
    <main className="wrap" style={chapterTheme(p.chapterNo)}>
      <img className="watermark" src={`/art/ch${p.chapterNo}.jpg`} alt="" />
      <div className="card top">
        <div className="eyebrow"><Link href={`/book/${p.chapterNo}`} style={{ textDecoration: 'none' }}>Chapter {p.chapterNo} · {p.chapterTitle}</Link></div>
        <div className="bar"><i style={{ width: `${((p.index + 1) / p.total) * 100}%` }} /></div>
        <div className="eyebrow" style={{ color: 'var(--grey)' }}>The people</div>
        <h1 className="qtext">Your children</h1>
        <p>Each child has three short pages: their birth, growing up, and who you see in them today. Do them in any order.</p>
        <p className="muted">These are the names on your family tree. You can correct a spelling, but please do not swap names between boxes: each child’s stories stay with their box.</p>

        {Array.from({ length: count }, (_, i) => i + 1).map((n) => {
          const name = v[`tree.child${n}`] ?? '';
          const done = pages[n] ?? 0;
          const open = name.trim() || done > 0 || v[`child${n}.born`]?.trim();
          const to = `/book/child/${n}/${parts[0].id}`;
          return (
            <section key={n} className="voice child">
              <Field id={`f-tree-child${n}`} label={`Child ${n}’s name`} value={name} onChange={(x) => set(`tree.child${n}`, x)} disabled={!ready} />
              {open ? (
                <div className="childrow">
                  <Link className="btn" href={to} onClick={go(to)}>{firstName(name) ? `${firstName(name)}’s pages` : `Child ${n}’s pages`}</Link>
                  {!failed && <span className="muted">{done ? `${done} of ${parts.length} pages started` : 'Not started yet'}</span>}
                </div>
              ) : (
                <p className="muted" style={{ margin: 0 }}>Type a name to open their pages.</p>
              )}
            </section>
          );
        })}
        <button className="btn ghost" onClick={addChild} disabled={!ready || count >= MAX_CHILDREN}>＋ Add another child</button>
        <p className="muted" role="status">{note}</p>

        <div className="nav">
          <Link className="btn ghost" href={p.prevHref} onClick={go(p.prevHref)}>Back</Link>
          <Link className="btn" href={p.nextHref} onClick={go(p.nextHref)}>{p.nextLabel}</Link>
        </div>
      </div>
    </main>
  );
}

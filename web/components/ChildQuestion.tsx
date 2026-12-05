'use client';
import Link from 'next/link';
import { childQid, childQuestion, firstName } from '@/lib/book';
import { useFields } from '@/lib/useFields';
import { Field } from './Field';
import { QuestionScreen } from './QuestionScreen';

/** One of a child's pages: an ordinary question screen with the child's name filled in. */
export function ChildQuestion({ child, part }: { child: number; part: string }) {
  const { c, question } = childQuestion;
  const parts = question.perChild!;
  const i = parts.findIndex((x) => x.id === part);
  const { values: v, set, ready, loadFailed, note } = useFields();
  const name = firstName(v[`tree.child${child}`]);
  const hub = `/book/${c.n}/${question.id}`;
  const page = (k: number) => `/book/child/${child}/${parts[k].id}`;
  const text = ready || loadFailed ? parts[i].text.replace('{name}', name || 'this child') : 'One moment…';

  return (
    <QuestionScreen
      key={childQid(child, part)}
      chapterNo={c.n} chapterTitle={c.shortTitle} index={c.questions.indexOf(question)} total={c.questions.length}
      question={{ id: childQid(child, part), type: question.type, text }}
      label={<><Link href={hub}>Your children</Link> · {name || `Child ${child}`} · page {i + 1} of {parts.length}</>}
      extra={i === 0 ? (
        <>
          <Field id="f-born" label="Born (date and place)" value={v[`child${child}.born`] ?? ''} onChange={(x) => set(`child${child}.born`, x)} disabled={!ready} />
          {/* The line under the answer already says when things are saved; speak up here only if this box has trouble. */}
          {(loadFailed || note.startsWith('Sorry')) && <p className="muted" role="status" style={{ marginTop: '-.6rem' }}>{note}</p>}
        </>
      ) : undefined}
      prevHref={i === 0 ? hub : page(i - 1)}
      nextHref={i === parts.length - 1 ? hub : page(i + 1)}
      nextLabel={i === parts.length - 1 ? 'Done' : 'Next'}
    />
  );
}

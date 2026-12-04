import type { Chapter } from '@/lib/book';

/** Chapter 10's title carries a handwritten, angled insert ("great-") with a caret, as a late addition. */
export function ChapterTitle({ c }: { c: Chapter }) {
  if (!c.titleInsert) return <>{c.title}</>;
  const [a, b] = c.title.split(' grandchild');
  return (
    <>
      {a}{' '}
      <span style={{ position: 'relative', display: 'inline-block', width: '.5em' }}>
        <span className="hand" style={{ position: 'absolute', left: '-.1em', bottom: '.55em', fontSize: '.95em', transform: 'rotate(-12deg)', whiteSpace: 'nowrap' }}>{c.titleInsert}</span>
        <svg viewBox="0 0 12 10" style={{ position: 'absolute', left: '.05em', bottom: '-.12em', width: '.42em', height: '.36em' }}>
          <polyline points="1.5,9 6,1.5 10.5,9" fill="none" stroke="var(--accent)" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      {' '}grandchild{b}
    </>
  );
}

import Link from 'next/link';
import { notFound } from 'next/navigation';
import { book, chapter } from '@/lib/book';
import { ChapterTitle } from '@/components/Title';

export function generateStaticParams() { return book.chapters.map((c) => ({ n: String(c.n) })); }

export default async function ChapterPage({ params }: { params: Promise<{ n: string }> }) {
  const { n } = await params;
  const c = chapter(Number(n));
  if (!c) notFound();
  return (
    <main className="wrap">
      <div className="eyebrow"><Link href="/book" style={{ textDecoration: 'none' }}>All chapters</Link> · Chapter {c.n}</div>
      <img src={`/art/ch${c.n}.jpg`} alt="" style={{ float: 'right', width: '38%', margin: '0 0 1rem 1rem', mixBlendMode: 'multiply' }} />
      <h1 style={{ marginTop: '1.6rem' }}><ChapterTitle c={c} /></h1>
      <div className="rule" />
      <p className="sub">{c.subtitle}</p>
      {c.openerQuote && <p className="quote">“{c.openerQuote.text}”<br /><span className="muted">{c.openerQuote.source}</span></p>}
      <div style={{ clear: 'both', marginTop: '2rem' }}>
        <Link className="btn" href={`/book/${c.n}/${c.questions[0].id}`}>Begin this chapter</Link>
      </div>
    </main>
  );
}

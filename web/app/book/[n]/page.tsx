import Link from 'next/link';
import { notFound } from 'next/navigation';
import { book, chapter } from '@/lib/book';
import { chapterTheme } from '@/lib/theme';
import { ChapterTitle } from '@/components/Title';

export function generateStaticParams() { return book.chapters.map((c) => ({ n: String(c.n) })); }

export default async function ChapterPage({ params }: { params: Promise<{ n: string }> }) {
  const { n } = await params;
  const c = chapter(Number(n));
  if (!c) notFound();
  return (
    <main className="wrap" style={chapterTheme(c.n)}>
      <div className="card top">
        <div className="eyebrow"><Link href="/book" style={{ textDecoration: 'none' }}>All chapters</Link> · Chapter {c.n}</div>
        <img className="art" src={`/art/ch${c.n}.jpg`} alt="" />
        <h1 style={{ marginTop: c.titleInsert ? '1.6rem' : '.6rem' }}><ChapterTitle c={c} /></h1>
        <div className="rule" />
        <p className="sub">{c.subtitle}</p>
        {c.openerQuote && <p className="quote">“{c.openerQuote.text}”<br /><span className="muted">{c.openerQuote.source}</span></p>}
        <div style={{ marginTop: '2rem' }}>
          <Link className="btn" href={`/book/${c.n}/${c.questions[0].id}`}>Begin this chapter</Link>
        </div>
      </div>
    </main>
  );
}

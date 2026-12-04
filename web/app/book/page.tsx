import Link from 'next/link';
import { book } from '@/lib/book';
import { chapterTheme } from '@/lib/theme';
import { ChapterTitle } from '@/components/Title';

export default function Contents() {
  return (
    <main className="wrap">
      <header className="card">
        <div className="eyebrow"><Link href="/" style={{ textDecoration: 'none' }}>{book.title}</Link></div>
        <h1 style={{ marginTop: '.8rem' }}>Chapters</h1>
      </header>
      <ul className="chlist">
        {book.chapters.map((c) => (
          <li key={c.n} style={chapterTheme(c.n)}>
            <Link href={`/book/${c.n}`}>
              <span className="eyebrow">Chapter {c.n}</span>
              <h3 style={{ fontSize: '1.4rem', margin: '.2rem 0' }}><ChapterTitle c={c} /></h3>
              <small>{c.subtitle}</small>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}

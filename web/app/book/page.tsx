import Link from 'next/link';
import { book } from '@/lib/book';
import { chapterTheme } from '@/lib/theme';
import { ChapterTitle } from '@/components/Title';

const front = [
  ['/book/for', 'This book is for', 'Your name, and a note from the person who gave it.'],
  ['/book/how', 'How this book works', 'Writing, recording and photos. Test your microphone.'],
  ['/book/about', 'About me', 'A few facts, and your family tree.'],
];

export default function Contents() {
  return (
    <main className="wrap">
      <header className="card">
        <div className="eyebrow"><Link href="/" style={{ textDecoration: 'none' }}>{book.title}</Link></div>
        <h1 style={{ marginTop: '.8rem' }}>Chapters</h1>
      </header>
      <h2 className="group">Before you begin</h2>
      <ul className="chlist">
        {front.map(([href, title, sub]) => (
          <li key={href}>
            <Link href={href}>
              <h3 style={{ fontSize: '1.4rem', margin: '.2rem 0' }}>{title}</h3>
              <small>{sub}</small>
            </Link>
          </li>
        ))}
      </ul>
      <h2 className="group">Your story</h2>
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

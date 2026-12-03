import Link from 'next/link';
import { book } from '@/lib/book';

export default function Home() {
  return (
    <main className="wrap">
      <div className="eyebrow">A life story, in your own words</div>
      <h1 style={{ marginTop: '.8rem', fontSize: '3.4rem' }}>{book.title}</h1>
      <p className="sub">{book.tagline}</p>
      <div className="rule" />
      <p>Write it, say it aloud, add your photos. Skip anything you would rather not answer, and start anywhere.</p>
      <p style={{ margin: '2rem 0' }}><Link className="btn" href="/signin">Open my book</Link></p>
      <p className="muted">Your gift code is printed inside the front cover of your book.</p>
      <p><Link href="/book">Browse the chapters</Link></p>
    </main>
  );
}

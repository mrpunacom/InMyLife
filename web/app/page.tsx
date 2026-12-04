import Link from 'next/link';
import { book } from '@/lib/book';

export default function Home() {
  return (
    <main className="land">
      <section className="side front" aria-label="A grandmother telling stories to four children on a porch at sunset">
        <div className="phonehead">
          <h1>{book.title}</h1>
          <p className="tag">{book.tagline}</p>
          <p><Link className="btn" href="/signin">Open my book</Link></p>
        </div>
      </section>
      <section className="side back">
        <div className="panel">
          <div className="eyebrow">A life story, in your own words</div>
          <h1 className="wide">{book.title}</h1>
          <p className="sub wide">{book.tagline}</p>
          <div className="rule" />
          <p>Write it, say it aloud, add your photos. Skip anything you would rather not answer, and start anywhere.</p>
          <p><Link className="btn" href="/signin">Open my book</Link></p>
          <p className="muted">Your gift code is printed inside the front cover of your book.</p>
          <p><Link href="/book">Browse the chapters</Link></p>
        </div>
      </section>
    </main>
  );
}

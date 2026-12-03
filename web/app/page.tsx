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
      <form action="/book" style={{ margin: '2rem 0' }}>
        <label className="muted" htmlFor="code">Your gift code (printed inside the front cover)</label>
        <input id="code" name="code" placeholder="e.g. MUM-2026" style={{ display: 'block', width: '100%', margin: '.4rem 0 1rem', padding: '.7rem', font: 'inherit', border: '1px solid var(--line)', borderRadius: '.4rem' }} />
        <button className="btn" type="submit">Open my book</button>
      </form>
      <p className="muted">Gift-code sign-in is a placeholder for now; saving works on this device only until accounts are connected.</p>
      <p><Link href="/book">Browse the chapters</Link></p>
    </main>
  );
}

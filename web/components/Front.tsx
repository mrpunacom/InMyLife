import Link from 'next/link';

/** Shared frame for the three "Before you begin" pages. */
export function Front({ children }: { children: React.ReactNode }) {
  return (
    <main className="wrap">
      <div className="card top">
        <div className="eyebrow"><Link href="/book" style={{ textDecoration: 'none' }}>All chapters</Link> · Before you begin</div>
        {children}
      </div>
    </main>
  );
}

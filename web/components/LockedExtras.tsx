import Link from 'next/link';

/** Voice and photos need a book. Say so, rather than leaving a gap. */
export function LockedExtras({ signedIn }: { signedIn: boolean }) {
  return (
    <section className="voice">
      <div className="eyebrow" style={{ color: 'var(--grey)' }}>Voice and photos</div>
      <p className="muted" style={{ margin: '.3rem 0 .8rem' }}>
        {signedIn ? 'Enter your gift code to record your answer or add photos.' : 'Sign in to record your answer or add photos.'} What you have typed on this device comes with you.
      </p>
      <Link className="btn" href={signedIn ? '/welcome' : '/signin'}>{signedIn ? 'Enter my gift code' : 'Sign in to record'}</Link>
    </section>
  );
}

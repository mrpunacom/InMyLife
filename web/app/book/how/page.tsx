import type { Metadata } from 'next';
import Link from 'next/link';
import { Front } from '@/components/Front';
import { MicTest } from '@/components/MicTest';

export const metadata: Metadata = { title: 'How this book works · In My Life' };

const steps = [
  'Type your answers, or record them in your own voice. There are no wrong answers.',
  'Skip any question you would rather not answer. You can start anywhere.',
  'Add photos to any question.',
  'Your words save as you go.',
  'Your book is private to you.',
];

export default function HowItWorks() {
  return (
    <Front>
      <h1 style={{ margin: '.8rem 0 1.2rem' }}>How this book works</h1>
      <ol className="steps">{steps.map((s) => <li key={s}>{s}</li>)}</ol>
      <p className="muted">Recording and adding photos work once you have signed in and entered your gift code.</p>

      <h2 style={{ margin: '2rem 0 .2rem' }}>Your microphone and camera</h2>
      <section className="voice">
        <h3>Microphone</h3>
        <p>There is nothing to plug in on an iPad or phone. The first time, you will be asked to use the microphone: choose <b>Allow</b>. Try it now. This test is not saved.</p>
        <MicTest />
        <details>
          <summary>If the microphone will not work</summary>
          <p><b>iPad or iPhone (Safari):</b> tap the <b>aA</b> or page menu button in the address bar, choose <b>Website Settings</b>, set <b>Microphone</b> to <b>Allow</b>, then reload the page.</p>
          <p><b>Computer:</b> check a microphone is built in or plugged in. Click the settings icon beside the web address, allow the microphone, then reload the page.</p>
        </details>
      </section>
      <section className="voice">
        <h3>Camera and photos</h3>
        <p>On any question, press <b>Add a photo</b>. On an iPad or phone you can then take a new photo or choose one you already have. On a computer, choose a photo file.</p>
      </section>

      <div className="nav">
        <Link className="btn ghost" href="/book/for">Back</Link>
        <Link className="btn" href="/book/about">Next: About me</Link>
      </div>
    </Front>
  );
}

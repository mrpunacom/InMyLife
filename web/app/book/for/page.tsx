'use client';
import { useRouter } from 'next/navigation';
import { Field } from '@/components/Field';
import { Front } from '@/components/Front';
import { useFields } from '@/lib/useFields';

export default function ThisBookIsFor() {
  const router = useRouter();
  const { values: v, set, flush, ready, note } = useFields();
  const gift = v['ded.gift'] === '1';

  async function open() {
    // The confirmed name also starts off "My name" on About me.
    if (v['ded.for']?.trim() && !v['me.name']?.trim()) set('me.name', v['ded.for'].trim());
    if (await flush()) router.push('/book/how');
  }

  return (
    <Front>
      <h1 style={{ margin: '.8rem 0 1.2rem' }}>This book is for</h1>
      <Field id="ded-for" label="Your name" value={v['ded.for'] ?? ''} onChange={(x) => set('ded.for', x)} disabled={!ready} />
      {gift ? (
        <div className="gift">
          {v['ded.note'] && <p className="note">{v['ded.note']}</p>}
          {v['ded.from'] && <p>Given to you by <b>{v['ded.from']}</b></p>}
          {v['ded.date'] && <p className="sub">{v['ded.date']}</p>}
        </div>
      ) : (
        <>
          <Field id="ded-from" label="Given to you by" value={v['ded.from'] ?? ''} onChange={(x) => set('ded.from', x)} disabled={!ready} />
          <Field id="ded-date" label="On" value={v['ded.date'] ?? ''} onChange={(x) => set('ded.date', x)} disabled={!ready} />
          <Field id="ded-note" label="A note from the person giving it" rows={6} value={v['ded.note'] ?? ''} onChange={(x) => set('ded.note', x)} disabled={!ready} />
        </>
      )}
      <p className="muted" role="status">{note}</p>
      <button className="btn" onClick={open} disabled={!ready}>Open my book</button>
    </Front>
  );
}

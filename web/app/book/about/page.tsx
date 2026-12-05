'use client';
import Link from 'next/link';
import { useState } from 'react';
import { FamilyTree, fieldId, treeSpots } from '@/components/FamilyTree';
import { Field } from '@/components/Field';
import { Front } from '@/components/Front';
import { useFields } from '@/lib/useFields';

const about: [string, string][] = [['me.name', 'My name'], ['me.born', 'Born'], ['me.grew', 'Where I grew up'], ['me.family', 'My family']];

const groups: [string, string[]][] = [
  ['My parents', ['tree.mother', 'tree.father']],
  ['Husband and his parents', ['tree.husband', 'tree.hmother', 'tree.hfather']],
  ['Together', ['tree.married', 'tree.met']],
];
const label = (key: string) => treeSpots.find((s) => s[0] === key)![1];

export default function AboutMe() {
  const { values: v, set, ready, note } = useFields();
  const [added, setAdded] = useState(0);
  const box = (key: string, text: string) => <Field key={key} id={fieldId(key)} label={text} value={v[key] ?? ''} onChange={(x) => set(key, x)} disabled={!ready} />;

  // Five children sit on the tree; any more are listed underneath.
  const highest = Math.max(5, ...Object.keys(v).filter((k) => /^tree\.child\d+$/.test(k) && v[k].trim()).map((k) => Number(k.slice(10))));
  const children = Array.from({ length: highest + added }, (_, i) => i + 1);
  const extras = children.slice(5).map((i) => v[`tree.child${i}`]?.trim()).filter(Boolean);

  return (
    <Front>
      <h1 style={{ margin: '.8rem 0 1.2rem' }}>About me</h1>
      {about.map(([k, t]) => box(k, t))}

      <h2 style={{ margin: '1.6rem 0 .4rem' }}>My family tree</h2>
      <p className="muted">Type in the boxes below and the names appear on the tree. Tap a spot on the tree to jump to its box.</p>
      <FamilyTree values={v} />
      {extras.length > 0 && <p className="sub" style={{ textAlign: 'center' }}>Also our children: {extras.join(', ')}</p>}

      {groups.map(([title, keys]) => (
        <section key={title} className="voice">
          <h3>{title}</h3>
          {keys.map((k) => box(k, label(k)))}
        </section>
      ))}
      <section className="voice">
        <h3>Our children</h3>
        {children.map((i) => box(`tree.child${i}`, `Child ${i}`))}
        <button className="btn ghost" onClick={() => setAdded((n) => n + 1)} disabled={!ready}>＋ Add another child</button>
      </section>

      <Field id="f-me-other" label="Other family I’d like to remember" rows={5} value={v['me.other'] ?? ''} onChange={(x) => set('me.other', x)} disabled={!ready} />
      <p className="muted" role="status">{note}</p>
      <div className="nav">
        <Link className="btn ghost" href="/book/how">Back</Link>
        <Link className="btn" href="/book/1">Next: Chapter 1</Link>
      </div>
    </Front>
  );
}

import type { JSONContent } from '@tiptap/core';

/** [start, end] character positions in the plain answer that came from a recording. */
export type Range = [number, number];

/** Plain text plus spoken ranges, as an editor document: one paragraph per line. */
export function toDoc(text: string, spoken: Range[]): JSONContent {
  let at = 0;
  const content = text.split('\n').map((line) => {
    const start = at, end = at + line.length;
    at = end + 1;
    const cuts = new Set([start, end]);
    for (const [a, b] of spoken) for (const c of [a, b]) if (c > start && c < end) cuts.add(c);
    const points = [...cuts].sort((x, y) => x - y);
    const parts: JSONContent[] = [];
    for (let i = 0; i + 1 < points.length; i++) {
      const from = points[i], to = points[i + 1];
      const isSpoken = spoken.some(([a, b]) => a <= from && b >= to);
      parts.push({ type: 'text', text: text.slice(from, to), ...(isSpoken ? { marks: [{ type: 'spoken' }] } : {}) });
    }
    return { type: 'paragraph', content: parts };
  });
  return { type: 'doc', content };
}

/** The reverse: what gets saved. */
export function fromDoc(doc: JSONContent): { text: string; spoken: Range[] } {
  let text = '';
  const spoken: Range[] = [];
  (doc.content ?? []).forEach((p, i) => {
    if (i) text += '\n';
    for (const n of p.content ?? []) {
      const start = text.length;
      text += n.text ?? '';
      if (!n.marks?.some((m) => m.type === 'spoken')) continue;
      const last = spoken[spoken.length - 1];
      // Join neighbours, including across a line break.
      if (last && (last[1] === start || (last[1] === start - 1 && text[last[1]] === '\n'))) last[1] = text.length;
      else spoken.push([start, text.length]);
    }
  });
  return { text, spoken };
}

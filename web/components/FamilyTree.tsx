'use client';

/** Positions match the printed tree (print/gen.py), on the 1536 x 1024 art: [key, label, x1, x2, y]. */
export const treeSpots: [string, string, number, number, number][] = [
  ['tree.mother', 'My mother', 166, 419, 238],
  ['tree.father', 'My father', 486, 736, 238],
  ['tree.hmother', 'Husband’s mother', 796, 1050, 237],
  ['tree.hfather', 'Husband’s father', 1112, 1363, 237],
  ['me.name', 'Me', 345, 606, 420],
  ['tree.husband', 'Husband', 927, 1188, 420],
  ['tree.married', 'We married', 663, 857, 531],
  ['tree.met', 'Where we met', 663, 856, 633],
  ['tree.child1', 'Child', 144, 362, 767],
  ['tree.child2', 'Child', 393, 627, 767],
  ['tree.child3', 'Child', 646, 883, 767],
  ['tree.child4', 'Child', 905, 1138, 766],
  ['tree.child5', 'Child', 1172, 1406, 766],
];

const CHAR = 19; // rough width of one letter of a name, in art units

/** A long name goes on two lines, broken at the space nearest its middle. The rows in the trunk have no room for that. */
function nameLines(name: string, width: number, key: string) {
  if (name.length * CHAR <= width || key === 'tree.married' || key === 'tree.met') return [name];
  const spaces = [...name.matchAll(/ /g)].map((m) => m.index);
  if (!spaces.length) return [name];
  const at = spaces.reduce((a, b) => (Math.abs(b - name.length / 2) < Math.abs(a - name.length / 2) ? b : a));
  return [name.slice(0, at), name.slice(at + 1)];
}

export const fieldId = (key: string) => `f-${key.replace('.', '-')}`;

/** The tree fills in as she types below. Tapping a spot jumps to its box. */
export function FamilyTree({ values }: { values: Record<string, string> }) {
  const jump = (key: string) => {
    const el = document.getElementById(fieldId(key));
    el?.focus({ preventScroll: true });
    el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };
  return (
    <svg className="tree" viewBox="0 0 1536 1024" role="img" aria-label="My family tree">
      <image href="/art/tree.jpg" width="1536" height="1024" />
      {treeSpots.map(([key, label, x1, x2, y]) => {
        const name = (values[key] ?? '').trim();
        const width = x2 - x1, mid = (x1 + x2) / 2;
        const lines = nameLines(name, width, key);
        return (
          <g key={key} onClick={() => jump(key)} style={{ cursor: 'pointer' }}>
            <rect x={x1} y={y - 55} width={width} height={100} fill="transparent" />
            <line x1={x1} x2={x2} y1={y} y2={y} stroke="var(--accent)" strokeWidth="3.4" />
            {lines.map((t, i) => (
              <text key={i} x={mid} y={y - 12 - (lines.length - 1 - i) * 38} className="tname" textLength={t.length * CHAR > width ? width : undefined} lengthAdjust="spacingAndGlyphs">{t}</text>
            ))}
            <text x={mid} y={y + 36} className="tlabel">{label}</text>
          </g>
        );
      })}
    </svg>
  );
}

import type { CSSProperties } from 'react';

/** One accent per chapter (website only). Each is dark enough for text on cream and for white button text. */
const accents: Record<number, string> = {
  1: '#5A6526', // acorn leaf
  2: '#84500F', // teddy honey
  3: '#A03529', // red shoes
  4: '#1D605D', // travel teal
  5: '#9C3558', // teacup rose
  6: '#3D567F', // nursery dusk blue
  7: '#9C4122', // kitchen terracotta
  8: '#753C69', // wool plum
  9: '#2E5A43', // lantern-book green
  10: '#8A2C3C', // wax seal wine
};

export const chapterTheme = (n: number) => ({ '--accent': accents[n] ?? '#9C4122' }) as CSSProperties;

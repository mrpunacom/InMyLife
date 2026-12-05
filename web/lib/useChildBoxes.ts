import { useEffect, useState } from 'react';
import { MAX_CHILDREN } from './book';

export const highestNamed = (v: Record<string, string>) =>
  Math.max(0, ...Object.keys(v).filter((k) => /^tree\.child\d+$/.test(k) && v[k].trim()).map((k) => Number(k.slice(10))));

/** How many child boxes to show. It only ever grows while the page is open. */
export function useChildBoxes(needed: number, atLeast: number) {
  const [shown, setShown] = useState(atLeast);
  const count = Math.min(MAX_CHILDREN, Math.max(shown, needed, atLeast));
  useEffect(() => { setShown((s) => Math.max(s, count)); }, [count]);
  return [count, () => setShown(Math.min(MAX_CHILDREN, count + 1))] as const;
}

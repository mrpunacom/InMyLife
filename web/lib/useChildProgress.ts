'use client';
import { useEffect, useState } from 'react';
import { childQuestion } from './book';
import { supabase } from './supabase';
import { useBook } from './useBook';

const PAGE = new RegExp(`^${childQuestion.question.id.replace('.', '\\.')}\\.(\\d+)\\.(\\w+)$`);

/** For each child number, which of their pages hold something: words, a pass, a recording or a photo. */
export function useChildProgress() {
  const { loading, bookId } = useBook();
  const [pages, setPages] = useState<Record<number, number>>({});
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (loading) return;
    let alive = true;
    (async () => {
      const ids: string[] = [];
      const sb = supabase();
      if (sb && bookId) {
        const like = `${childQuestion.question.id}.%`;
        const [a, m] = await Promise.all([
          sb.from('answers').select('question_id,body,passed').eq('book_id', bookId).like('question_id', like),
          sb.from('media').select('question_id').eq('book_id', bookId).like('question_id', like),
        ]);
        if (a.error || m.error) { if (alive) setFailed(true); return; }
        for (const r of a.data ?? []) if (r.body.trim() || r.passed) ids.push(r.question_id);
        for (const r of m.data ?? []) ids.push(r.question_id);
      } else {
        try {
          for (const k of Object.keys(localStorage).filter((k) => k.startsWith('iml:'))) {
            const v = JSON.parse(localStorage.getItem(k) || 'null');
            if (v?.text?.trim() || v?.passed) ids.push(k.slice(4));
          }
        } catch {}
      }
      const seen: Record<number, Set<string>> = {};
      for (const id of ids) {
        const hit = PAGE.exec(id);
        if (hit) (seen[Number(hit[1])] ??= new Set()).add(hit[2]);
      }
      if (alive) { setFailed(false); setPages(Object.fromEntries(Object.entries(seen).map(([n, s]) => [n, s.size]))); }
    })();
    return () => { alive = false; };
  }, [loading, bookId]);

  return { pages, failed };
}

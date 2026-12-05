'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { DEVICE_FIELD } from './deviceKeys';
import { supabase } from './supabase';
import { useBook } from './useBook';

/** The "Before you begin" boxes. Saved to the book when there is one, otherwise to this device. Only changed boxes are written. */
export function useFields() {
  const { loading, signedIn, bookId } = useBook();
  const [values, setValues] = useState<Record<string, string>>({});
  const [ready, setReady] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);
  const [status, setStatus] = useState<'' | 'saving' | 'saved' | 'failed'>('');
  const dirty = useRef(new Map<string, string>());
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const book = useRef<string | null>(null);
  const last = useRef<Promise<boolean>>(Promise.resolve(true));

  useEffect(() => {
    if (loading) return;
    let alive = true;
    book.current = bookId;
    setReady(false); setLoadFailed(false);
    (async () => {
      const v: Record<string, string> = {};
      const sb = supabase();
      if (sb && bookId) {
        const { data, error } = await sb.from('profile_fields').select('key,value').eq('book_id', bookId);
        // Never show empty boxes after a failed load: typing into them would overwrite what is saved.
        if (error) { if (alive) setLoadFailed(true); return; }
        for (const r of data ?? []) v[r.key] = r.value;
      } else {
        try {
          for (const k of Object.keys(localStorage)) if (k.startsWith(DEVICE_FIELD)) v[k.slice(DEVICE_FIELD.length)] = localStorage.getItem(k) ?? '';
        } catch {}
      }
      if (!alive) return;
      setValues(v); setReady(true);
    })();
    return () => { alive = false; };
  }, [loading, bookId]);

  const write = useCallback(async () => {
    if (timer.current) clearTimeout(timer.current);
    if (!dirty.current.size) return true;
    const rows = [...dirty.current];
    dirty.current.clear();
    const sb = supabase();
    let ok = true;
    if (sb && book.current) {
      const { error } = await sb.from('profile_fields').upsert(rows.map(([key, value]) => ({ book_id: book.current, key, value })));
      ok = !error;
    } else {
      try { for (const [k, v] of rows) localStorage.setItem(DEVICE_FIELD + k, v); } catch { ok = false; }
    }
    // Keep what failed, unless it has been typed over since, so the next save tries again.
    if (!ok) for (const [k, v] of rows) if (!dirty.current.has(k)) dirty.current.set(k, v);
    setStatus(ok ? (dirty.current.size ? 'saving' : 'saved') : 'failed');
    return ok;
  }, []);

  // One save at a time, so that awaiting flush() also waits for a save already on its way.
  const flush = useCallback(() => (last.current = last.current.then(write, write)), [write]);

  const set = useCallback((key: string, value: string) => {
    setValues((all) => ({ ...all, [key]: value }));
    dirty.current.set(key, value);
    setStatus('saving');
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(flush, 500);
  }, [flush]);

  // Leaving the screen within that half second must not lose the last words.
  useEffect(() => () => { flush(); }, [flush]);

  const note = loadFailed ? 'We could not open what you saved. Check your connection and reload the page.'
    : !ready ? 'One moment…'
    : status === 'saving' ? 'Saving…'
    : status === 'failed' ? 'Sorry, that could not be saved. Check your connection.'
    : status === 'saved' ? (bookId ? 'Saved to your book' : 'Saved on this device')
    : '';

  return { values, set, flush, ready, loadFailed, note, signedIn, bookId };
}

'use client';
import { useEffect, useState } from 'react';
import { supabase } from './supabase';

export type BookState = { loading: boolean; signedIn: boolean; bookId: string | null };

/** Who is here, and which book is theirs. bookId is null until a gift code has been redeemed. */
export function useBook(): BookState {
  const [s, setS] = useState<BookState>({ loading: true, signedIn: false, bookId: null });
  useEffect(() => {
    const sb = supabase();
    if (!sb) { setS({ loading: false, signedIn: false, bookId: null }); return; }
    let alive = true;
    const load = async () => {
      const { data: { session } } = await sb.auth.getSession();
      if (!session) { alive && setS({ loading: false, signedIn: false, bookId: null }); return; }
      const { data } = await sb.from('books').select('id').order('created_at').limit(1);
      alive && setS({ loading: false, signedIn: true, bookId: data?.[0]?.id ?? null });
    };
    load();
    const { data: sub } = sb.auth.onAuthStateChange(() => { load(); });
    return () => { alive = false; sub.subscription.unsubscribe(); };
  }, []);
  return s;
}

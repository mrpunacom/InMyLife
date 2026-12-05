import type { SupabaseClient } from '@supabase/supabase-js';
import { DEVICE_FIELD } from './deviceKeys';

const running = new Map<string, Promise<void>>();

/** Moves answers typed before sign-in from this device into the book. Never overwrites what the book already holds. */
export function carryDeviceAnswers(sb: SupabaseClient, bookId: string) {
  let p = running.get(bookId);
  if (!p) {
    p = Promise.all([carry(sb, bookId), carryFields(sb, bookId)]).then(() => {}).catch(() => {}).finally(() => running.delete(bookId));
    running.set(bookId, p);
  }
  return p;
}

async function carry(sb: SupabaseClient, bookId: string) {
  const found: { key: string; id: string; text: string; passed: boolean }[] = [];
  for (const key of Object.keys(localStorage).filter((k) => k.startsWith('iml:'))) {
    try {
      const v = JSON.parse(localStorage.getItem(key) || 'null');
      const text: string = v?.text || '';
      if (text.trim() || v?.passed) found.push({ key, id: key.slice(4), text, passed: !!v?.passed });
      else localStorage.removeItem(key);
    } catch {}
  }
  if (!found.length) return;

  const { data, error } = await sb.from('answers').select('question_id,body,passed').eq('book_id', bookId).in('question_id', found.map((f) => f.id));
  if (error) return; // try again next time; the device copy stays

  for (const f of found) {
    const cur = data?.find((a) => a.question_id === f.id);
    let body = f.text;
    if (cur?.body.trim()) {
      // Both have words: keep the book's, and add the device's underneath unless it is already there.
      body = !f.text.trim() || cur.body.includes(f.text.trim()) ? cur.body : `${cur.body.trimEnd()}\n\n${f.text}`;
    }
    const passed = cur ? cur.passed : f.passed;
    if (!cur || body !== cur.body) {
      const { error: e } = await sb.from('answers').upsert({ book_id: bookId, question_id: f.id, body, passed, updated_at: new Date().toISOString() });
      if (e) continue;
    }
    localStorage.removeItem(f.key);
  }
}

const longFields = ['ded.note', 'me.other'];

/** The same for the "Before you begin" boxes. Where a short box differs, the book wins and the device copy is left alone. */
async function carryFields(sb: SupabaseClient, bookId: string) {
  const found = Object.keys(localStorage).filter((k) => k.startsWith(DEVICE_FIELD))
    .map((k) => ({ k, key: k.slice(DEVICE_FIELD.length), value: localStorage.getItem(k) ?? '' }));
  if (!found.length) return;
  const { data, error } = await sb.from('profile_fields').select('key,value').eq('book_id', bookId);
  if (error) return;
  for (const f of found) {
    const cur: string = data?.find((r) => r.key === f.key)?.value ?? '';
    const mine = f.value.trim();
    let value = f.value;
    if (cur.trim() && mine && !cur.includes(mine)) {
      if (!longFields.includes(f.key)) continue;
      value = `${cur.trimEnd()}\n\n${f.value}`;
    }
    if (mine && !(cur.trim() && cur.includes(mine))) {
      const { error: e } = await sb.from('profile_fields').upsert({ book_id: bookId, key: f.key, value });
      if (e) continue;
    }
    localStorage.removeItem(f.k);
  }
}

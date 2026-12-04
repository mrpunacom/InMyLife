'use client';
import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

type Photo = { id: string; path: string; caption: string | null; url?: string };

const LIMIT = 25 * 1024 * 1024;
const TYPES: Record<string, string> = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', heic: 'image/heic', heif: 'image/heif' };

/** Photos for one question. The original file is kept, so it is good enough to print later. */
export function Photos({ bookId, questionId }: { bookId: string; questionId: string }) {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [removing, setRemoving] = useState('');

  const load = useCallback(async () => {
    const sb = supabase()!;
    const { data, error } = await sb.from('media').select('id,path,caption').eq('book_id', bookId).eq('question_id', questionId).eq('kind', 'photo').order('created_at');
    if (error) { setMsg('We could not load your photos. Check your connection and reload the page.'); return; }
    const list: Photo[] = [];
    for (const r of data ?? []) {
      const { data: s } = await sb.storage.from('media').createSignedUrl(r.path, 3600);
      list.push({ ...r, url: s?.signedUrl });
    }
    setPhotos(list);
  }, [bookId, questionId]);

  useEffect(() => { load(); }, [load]);

  async function add(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    e.target.value = '';
    if (!files.length) return;
    const sb = supabase()!;
    setBusy(true); setMsg('Adding…');
    let problem = '';
    for (const f of files) {
      const ext = f.name.split('.').pop()?.toLowerCase() ?? '';
      const type = Object.values(TYPES).includes(f.type) ? f.type : TYPES[ext];
      if (!type) { problem = 'That kind of file cannot be added. Please choose a photo.'; continue; }
      if (f.size > LIMIT) { problem = 'That photo is too large (over 25 MB). Please choose a smaller copy.'; continue; }
      const path = `${bookId}/${questionId}/${crypto.randomUUID()}.${type.split('/')[1].replace('jpeg', 'jpg')}`;
      const up = await sb.storage.from('media').upload(path, f, { contentType: type });
      if (up.error) { problem = 'Sorry, a photo could not be saved. Please try again.'; continue; }
      const { error } = await sb.from('media').insert({ book_id: bookId, question_id: questionId, kind: 'photo', path });
      if (error) { await sb.storage.from('media').remove([path]); problem = 'Sorry, a photo could not be saved. Please try again.'; }
    }
    await load();
    setMsg(problem); setBusy(false);
  }

  async function caption(p: Photo, value: string) {
    const v = value.trim();
    if (v === (p.caption ?? '')) return;
    const { error } = await supabase()!.from('media').update({ caption: v || null }).eq('id', p.id);
    setMsg(error ? 'Sorry, the caption could not be saved.' : 'Caption saved.');
    if (!error) setPhotos((all) => all.map((x) => (x.id === p.id ? { ...x, caption: v } : x)));
  }

  async function remove(p: Photo) {
    const sb = supabase()!;
    const { error: se } = await sb.storage.from('media').remove([p.path]);
    const { error } = se ? { error: se } : await sb.from('media').delete().eq('id', p.id);
    setRemoving('');
    setMsg(error ? 'Sorry, the photo could not be removed. Please try again.' : '');
    await load();
  }

  return (
    <section className="voice">
      <div className="eyebrow" style={{ color: 'var(--grey)' }}>Add a photo</div>
      <p className="muted" style={{ margin: '.3rem 0 .8rem' }}>Take one now or choose one you already have. Your photos stay private to your book.</p>
      <label>
        <input className="file" type="file" accept="image/jpeg,image/png,image/webp,image/heic,image/heif" multiple onChange={add} disabled={busy} />
        <span className="btn">{busy ? 'Adding…' : '＋ Add a photo'}</span>
      </label>
      {msg && <p className="muted" role="status">{msg}</p>}
      {photos.map((p) => (
        <figure key={p.id} className="photo" style={{ marginInline: 0 }}>
          {p.url && <img src={p.url} alt={p.caption || 'Your photo'} />}
          <input className="field" defaultValue={p.caption ?? ''} placeholder="Who is this, and when?" aria-label="Photo caption" onBlur={(e) => caption(p, e.target.value)} />
          {removing === p.id ? (
            <>
              <button className="link" onClick={() => remove(p)}>Yes, remove this photo</button>
              <button className="link" onClick={() => setRemoving('')}>Keep it</button>
            </>
          ) : (
            <button className="link" onClick={() => setRemoving(p.id)}>Remove</button>
          )}
        </figure>
      ))}
    </section>
  );
}

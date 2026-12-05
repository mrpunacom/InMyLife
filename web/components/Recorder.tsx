'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { supabase } from '@/lib/supabase';

type Rec = { id: string; path: string; transcript: string | null; url?: string };

function pickMime() {
  const opts = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4'];
  return opts.find((t) => typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(t)) ?? '';
}

/** Record an answer by voice. Saves privately, transcribes, and lets her add the words to her written answer. */
export function Recorder({ bookId, questionId, onUseText }: { bookId: string; questionId: string; onUseText: (t: string) => void }) {
  const [recs, setRecs] = useState<Rec[]>([]);
  const [state, setState] = useState<'idle' | 'recording' | 'saving'>('idle');
  const [secs, setSecs] = useState(0);
  const [msg, setMsg] = useState('');
  const mr = useRef<MediaRecorder | null>(null);
  const chunks = useRef<Blob[]>([]);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  const load = useCallback(async () => {
    const sb = supabase()!;
    const { data } = await sb.from('media').select('id,path,transcript').eq('book_id', bookId).eq('question_id', questionId).eq('kind', 'audio').order('created_at');
    const list: Rec[] = [];
    for (const r of data ?? []) {
      const { data: s } = await sb.storage.from('media').createSignedUrl(r.path, 3600);
      list.push({ ...r, url: s?.signedUrl });
    }
    setRecs(list);
  }, [bookId, questionId]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => () => { if (timer.current) clearInterval(timer.current); }, []);

  async function start() {
    setMsg('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mime = pickMime();
      // A modest bitrate keeps long stories under the 25 MB upload limit.
      const rec = new MediaRecorder(stream, { audioBitsPerSecond: 64000, ...(mime ? { mimeType: mime } : {}) });
      chunks.current = [];
      rec.ondataavailable = (e) => e.data.size && chunks.current.push(e.data);
      rec.onstop = () => { stream.getTracks().forEach((t) => t.stop()); save(rec.mimeType || mime || 'audio/webm'); };
      rec.start();
      mr.current = rec;
      setSecs(0);
      timer.current = setInterval(() => setSecs((s) => s + 1), 1000);
      setState('recording');
    } catch {
      setMsg('We could not use the microphone. Please allow microphone access and try again.');
    }
  }

  function stop() {
    if (timer.current) clearInterval(timer.current);
    setState('saving');
    mr.current?.stop();
  }

  async function save(mime: string) {
    const sb = supabase()!;
    const ext = mime.includes('mp4') ? 'm4a' : 'webm';
    const path = `${bookId}/${questionId}/${crypto.randomUUID()}.${ext}`;
    const blob = new Blob(chunks.current, { type: mime });
    if (blob.size > 25 * 1024 * 1024) { setMsg('Sorry, that recording is too long to save. Please record it in shorter parts.'); setState('idle'); return; }
    const up = await sb.storage.from('media').upload(path, blob, { contentType: mime });
    if (up.error) { setMsg('Sorry, the recording could not be saved. Please try again.'); setState('idle'); return; }
    const { data: row, error } = await sb.from('media').insert({ book_id: bookId, question_id: questionId, kind: 'audio', path }).select('id').single();
    if (error || !row) { setMsg('Sorry, the recording could not be saved. Please try again.'); setState('idle'); return; }
    setMsg('Saved. Turning your words into text…');
    await load();
    const { error: te } = await sb.functions.invoke('transcribe', { body: { mediaId: row.id } });
    setMsg(te ? 'Your recording is saved. The written version is not ready yet.' : '');
    await load();
    setState('idle');
  }

  const mmss = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;
  return (
    <section className="voice">
      <div className="eyebrow" style={{ color: 'var(--grey)' }}>Or say it aloud</div>
      <p className="muted" style={{ margin: '.3rem 0 .8rem' }}>Your recording stays private to your book. We also write down what you say, so you can keep or edit it.</p>
      {state === 'recording' ? (
        <button className="btn" onClick={stop}>■ Stop ({mmss})</button>
      ) : (
        <button className="btn" onClick={start} disabled={state === 'saving'}>● Record my answer</button>
      )}
      {msg && <p className="muted">{msg}</p>}
      {recs.map((r) => (
        <div key={r.id} style={{ marginTop: '1rem' }}>
          {r.url && <audio controls src={r.url} style={{ width: '100%' }} />}
          {r.transcript && (
            <>
              <p style={{ margin: '.5rem 0' }}><span className="spoken">“{r.transcript}”</span></p>
              <button className="btn ghost" onClick={() => onUseText(r.transcript!)}>Add these words to my written answer</button>
            </>
          )}
        </div>
      ))}
    </section>
  );
}

'use client';
import { useEffect, useRef, useState } from 'react';

/** Gets the "Allow microphone" question out of the way and plays a few seconds back. Nothing is uploaded or kept. */
export function MicTest() {
  const [state, setState] = useState<'idle' | 'asking' | 'listening' | 'done'>('idle');
  const [url, setUrl] = useState('');
  const [msg, setMsg] = useState('');
  const mr = useRef<MediaRecorder | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const alive = useRef(true);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      if (timer.current) clearTimeout(timer.current);
      if (mr.current?.state === 'recording') mr.current.stop();
    };
  }, []);
  useEffect(() => () => { if (url) URL.revokeObjectURL(url); }, [url]);

  async function start() {
    setMsg(''); setUrl(''); setState('asking');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const stopAll = () => stream.getTracks().forEach((t) => t.stop());
      if (!alive.current) { stopAll(); return; }
      const rec = new MediaRecorder(stream);
      const chunks: Blob[] = [];
      rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
      rec.onstop = () => {
        stopAll();
        if (!alive.current) return;
        setUrl(URL.createObjectURL(new Blob(chunks, { type: rec.mimeType })));
        setState('done');
      };
      rec.start();
      mr.current = rec;
      setState('listening');
      timer.current = setTimeout(() => rec.state === 'recording' && rec.stop(), 5000);
    } catch {
      setState('idle');
      setMsg('We could not use the microphone. See “If the microphone will not work” below, then try again.');
    }
  }

  return (
    <>
      <button className="btn" onClick={start} disabled={state === 'asking' || state === 'listening'}>
        {state === 'listening' ? 'Listening… say hello' : state === 'done' ? 'Test again' : 'Test my microphone'}
      </button>
      {msg && <p className="muted" role="status">{msg}</p>}
      {state === 'done' && (
        <>
          <p role="status">Press play. If you can hear yourself, you are ready.</p>
          <audio controls src={url} style={{ width: '100%' }} />
        </>
      )}
    </>
  );
}

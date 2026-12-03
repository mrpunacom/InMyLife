// Transcribes one of the signed-in user's recordings and stores the text on the media row.
// Runs with the caller's JWT, so row-level security decides what it can read: nobody can transcribe another person's audio.
import { createClient } from 'npm:@supabase/supabase-js@2';

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};
const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  try {
    const auth = req.headers.get('Authorization');
    if (!auth) return json({ error: 'not signed in' }, 401);
    const key = Deno.env.get('OPENAI_API_KEY');
    if (!key) return json({ error: 'transcription is not configured' }, 503);

    const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, { global: { headers: { Authorization: auth } } });
    const { mediaId } = await req.json();
    const { data: m, error: e1 } = await sb.from('media').select('id,path,kind').eq('id', mediaId).single();
    if (e1 || !m || m.kind !== 'audio') return json({ error: 'recording not found' }, 404);

    const { data: blob, error: e2 } = await sb.storage.from('media').download(m.path);
    if (e2 || !blob) return json({ error: 'could not read the recording' }, 404);

    const ext = m.path.split('.').pop() || 'webm';
    const form = new FormData();
    form.append('file', new File([blob], `recording.${ext}`, { type: blob.type }));
    form.append('model', Deno.env.get('TRANSCRIBE_MODEL') ?? 'whisper-1');
    const r = await fetch('https://api.openai.com/v1/audio/transcriptions', { method: 'POST', headers: { Authorization: `Bearer ${key}` }, body: form });
    if (!r.ok) return json({ error: 'transcription failed', status: r.status }, 502);
    const { text } = await r.json();

    const { error: e3 } = await sb.from('media').update({ transcript: text }).eq('id', m.id);
    if (e3) return json({ error: 'could not save the transcript' }, 500);
    return json({ transcript: text });
  } catch (_e) {
    return json({ error: 'something went wrong' }, 500);
  }
});

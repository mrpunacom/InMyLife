-- Which parts of a written answer came from a recording: a list of [start, end] character positions in answers.body.
alter table public.answers add column if not exists spoken jsonb not null default '[]'::jsonb;

-- In My Life: initial schema. Private by default; every row belongs to one book owner.

create table public.gift_codes (
  code        text primary key,
  edition     text not null default 'standard',   -- e.g. 'mum', 'grandmother'
  note        text,
  created_at  timestamptz not null default now(),
  redeemed_by uuid references auth.users(id),
  redeemed_at timestamptz
);

create table public.books (
  id         uuid primary key default gen_random_uuid(),
  owner_id   uuid not null references auth.users(id) on delete cascade,
  edition    text not null default 'standard',
  title      text not null default 'In My Life',
  created_at timestamptz not null default now()
);

-- One row per question. question_id matches content/book.json ("2.5").
create table public.answers (
  book_id     uuid not null references public.books(id) on delete cascade,
  question_id text not null,
  body        text not null default '',
  passed      boolean not null default false,
  updated_at  timestamptz not null default now(),
  primary key (book_id, question_id)
);

-- Voice recordings and photos live in Storage; this row points at them.
create table public.media (
  id          uuid primary key default gen_random_uuid(),
  book_id     uuid not null references public.books(id) on delete cascade,
  question_id text,
  kind        text not null check (kind in ('audio','photo')),
  path        text not null,
  caption     text,
  transcript  text,
  created_at  timestamptz not null default now()
);

-- About-me fields, family tree positions, memento details: free-form key/value.
create table public.profile_fields (
  book_id uuid not null references public.books(id) on delete cascade,
  key     text not null,
  value   text not null default '',
  primary key (book_id, key)
);

-- Read-only family link, created only when the owner chooses to share.
create table public.shares (
  token      text primary key default replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', ''),
  book_id    uuid not null references public.books(id) on delete cascade,
  created_at timestamptz not null default now(),
  revoked_at timestamptz
);

alter table public.gift_codes     enable row level security;
alter table public.books          enable row level security;
alter table public.answers        enable row level security;
alter table public.media          enable row level security;
alter table public.profile_fields enable row level security;
alter table public.shares         enable row level security;

create policy books_owner on public.books for all using (owner_id = auth.uid()) with check (owner_id = auth.uid());
create policy answers_owner on public.answers for all
  using (exists (select 1 from public.books b where b.id = book_id and b.owner_id = auth.uid()))
  with check (exists (select 1 from public.books b where b.id = book_id and b.owner_id = auth.uid()));
create policy media_owner on public.media for all
  using (exists (select 1 from public.books b where b.id = book_id and b.owner_id = auth.uid()))
  with check (exists (select 1 from public.books b where b.id = book_id and b.owner_id = auth.uid()));
create policy fields_owner on public.profile_fields for all
  using (exists (select 1 from public.books b where b.id = book_id and b.owner_id = auth.uid()))
  with check (exists (select 1 from public.books b where b.id = book_id and b.owner_id = auth.uid()));
create policy shares_owner on public.shares for all
  using (exists (select 1 from public.books b where b.id = book_id and b.owner_id = auth.uid()))
  with check (exists (select 1 from public.books b where b.id = book_id and b.owner_id = auth.uid()));
-- gift_codes has no policy: only the service role (server-side redeem) can read or write it.

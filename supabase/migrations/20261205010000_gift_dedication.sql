-- A gift code can carry the giver's dedication: {"for": "...", "from": "...", "date": "...", "note": "..."}.
-- Redeeming the code copies it into the new book.
alter table public.gift_codes add column if not exists dedication jsonb not null default '{}'::jsonb;

create or replace function public.redeem_gift_code(p_code text)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  existing uuid;
  gc public.gift_codes%rowtype;
  new_book uuid;
begin
  if uid is null then raise exception 'not signed in'; end if;

  select id into existing from public.books where owner_id = uid order by created_at limit 1;
  if existing is not null then return existing; end if;

  select * into gc from public.gift_codes where code = upper(trim(p_code)) for update;
  if not found then raise exception 'That code was not recognised'; end if;
  if gc.redeemed_by is not null and gc.redeemed_by <> uid then raise exception 'That code has already been used'; end if;

  insert into public.books (owner_id, edition) values (uid, gc.edition) returning id into new_book;
  insert into public.profile_fields (book_id, key, value)
    select new_book, 'ded.' || d.key, d.value from jsonb_each_text(gc.dedication) d
    where d.key in ('for', 'from', 'date', 'note') and btrim(d.value) <> '';
  if found then
    insert into public.profile_fields (book_id, key, value) values (new_book, 'ded.gift', '1');
  end if;
  update public.gift_codes set redeemed_by = uid, redeemed_at = now() where code = gc.code;
  return new_book;
end $$;

revoke all on function public.redeem_gift_code(text) from public, anon;
grant execute on function public.redeem_gift_code(text) to authenticated;

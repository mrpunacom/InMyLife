-- Signed-in user turns a gift code into their book. Runs as definer so gift_codes stays closed to clients.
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
  update public.gift_codes set redeemed_by = uid, redeemed_at = now() where code = gc.code;
  return new_book;
end $$;

revoke all on function public.redeem_gift_code(text) from public, anon;
grant execute on function public.redeem_gift_code(text) to authenticated;

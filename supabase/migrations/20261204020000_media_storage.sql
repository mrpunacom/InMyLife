-- Private bucket for voice recordings and photos. Objects live under "<book_id>/...".
insert into storage.buckets (id, name, public) values ('media', 'media', false) on conflict (id) do nothing;

create policy media_objects_select on storage.objects for select to authenticated
  using (bucket_id = 'media' and (storage.foldername(name))[1] in (select id::text from public.books where owner_id = auth.uid()));
create policy media_objects_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'media' and (storage.foldername(name))[1] in (select id::text from public.books where owner_id = auth.uid()));
create policy media_objects_delete on storage.objects for delete to authenticated
  using (bucket_id = 'media' and (storage.foldername(name))[1] in (select id::text from public.books where owner_id = auth.uid()));

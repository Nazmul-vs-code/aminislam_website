grant usage on schema public to anon, authenticated;

grant select on table public.profiles to anon, authenticated;
grant update on table public.profiles to authenticated;

grant select on table public.posts to anon, authenticated;
grant insert, update, delete on table public.posts to authenticated;

grant select on table public.reactions to anon, authenticated;
grant insert, update, delete on table public.reactions to authenticated;

grant select on table public.comments to anon, authenticated;
grant insert, update, delete on table public.comments to authenticated;

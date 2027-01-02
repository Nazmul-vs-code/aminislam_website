create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles(id, email, name, picture)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data->>'name', split_part(coalesce(new.email, 'User'), '@', 1)),
    new.raw_user_meta_data->>'picture'
  )
  on conflict (id) do update set
    email = excluded.email,
    name = excluded.name,
    picture = excluded.picture;
  return new;
end;
$$;

drop policy if exists "Users can update their profile" on public.profiles;
create policy "Users can update their own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

revoke update on table public.profiles from authenticated;
grant update (email, name, picture) on table public.profiles to authenticated;

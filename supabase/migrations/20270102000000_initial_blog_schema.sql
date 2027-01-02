create extension if not exists "pgcrypto";

create type public.app_role as enum ('reader', 'admin');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  name text not null,
  picture text,
  role public.app_role not null default 'reader',
  created_at timestamptz not null default now()
);

create table public.posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 200),
  content text not null,
  featured_image text,
  status text not null default 'draft' check (status in ('draft', 'published')),
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.reactions (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  emoji text not null check (emoji in ('👍','❤️','😂','😮','😢','🙏')),
  created_at timestamptz not null default now(),
  unique(post_id, user_id)
);

create table public.comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  content text not null check (char_length(content) between 1 and 2000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index posts_status_published_idx on public.posts(status, published_at desc);
create index reactions_post_idx on public.reactions(post_id);
create index comments_post_idx on public.comments(post_id, created_at);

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
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

alter table public.profiles enable row level security;
alter table public.posts enable row level security;
alter table public.reactions enable row level security;
alter table public.comments enable row level security;

create policy "Profiles are public"
  on public.profiles for select using (true);
create policy "Users can update their profile"
  on public.profiles for update using (auth.uid() = id);

create policy "Published posts are public"
  on public.posts for select using (status = 'published' or public.is_admin());
create policy "Admins can create posts"
  on public.posts for insert with check (public.is_admin());
create policy "Admins can update posts"
  on public.posts for update using (public.is_admin());
create policy "Admins can delete posts"
  on public.posts for delete using (public.is_admin());

create policy "Reactions are public"
  on public.reactions for select using (true);
create policy "Users can add reactions"
  on public.reactions for insert with check (auth.uid() = user_id);
create policy "Users can change reactions"
  on public.reactions for update using (auth.uid() = user_id);
create policy "Users can remove reactions"
  on public.reactions for delete using (auth.uid() = user_id);

create policy "Comments are public"
  on public.comments for select using (true);
create policy "Users can add comments"
  on public.comments for insert with check (auth.uid() = user_id);
create policy "Users can change their comments"
  on public.comments for update using (auth.uid() = user_id or public.is_admin());
create policy "Users and admins can delete comments"
  on public.comments for delete using (auth.uid() = user_id or public.is_admin());

insert into storage.buckets(id, name, public)
values ('post-images', 'post-images', true)
on conflict (id) do update set public = excluded.public;

create policy "Post images are public"
  on storage.objects for select using (bucket_id = 'post-images');
create policy "Admins can upload post images"
  on storage.objects for insert with check (
    bucket_id = 'post-images' and public.is_admin()
  );
create policy "Admins can update post images"
  on storage.objects for update using (
    bucket_id = 'post-images' and public.is_admin()
  );
create policy "Admins can delete post images"
  on storage.objects for delete using (
    bucket_id = 'post-images' and public.is_admin()
  );

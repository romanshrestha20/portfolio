-- Run this once in the Supabase SQL editor.
create table if not exists public.projects (
  id text primary key, name text not null, slug text unique not null, issue text not null default '01',
  dek text not null, image text not null, tags jsonb not null default '[]'::jsonb,
  links jsonb not null default '{}'::jsonb, facts jsonb not null default '[]'::jsonb,
  case_study jsonb not null default '{}'::jsonb, featured boolean not null default false,
  status text not null default 'draft' check (status in ('draft', 'published')),
  display_order integer not null default 0, created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(), name text not null, email text not null,
  message text not null, read boolean not null default false, created_at timestamptz not null default now()
);
create table if not exists public.site_settings (
  id text primary key default 'main', content jsonb not null default '{}'::jsonb, updated_at timestamptz not null default now()
);
create table if not exists public.media_assets (
  id uuid primary key default gen_random_uuid(),
  original_name text not null,
  storage_path text unique not null,
  thumbnail_path text unique not null,
  public_url text not null,
  thumbnail_url text not null,
  mime_type text not null default 'image/webp',
  size_bytes bigint not null check (size_bytes >= 0),
  original_size_bytes bigint not null check (original_size_bytes >= 0),
  width integer not null check (width > 0),
  height integer not null check (height > 0),
  alt_text text not null default '',
  tags text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.resume_assets (
  id uuid primary key default gen_random_uuid(),
  original_name text not null,
  storage_path text unique not null,
  public_url text not null,
  size_bytes bigint not null check (size_bytes > 0 and size_bytes <= 12000000),
  created_at timestamptz not null default now()
);
create table if not exists public.personal_details_history (
  id uuid primary key default gen_random_uuid(),
  details jsonb not null,
  created_at timestamptz not null default now()
);
alter table public.projects enable row level security;
alter table public.messages enable row level security;
alter table public.site_settings enable row level security;
alter table public.media_assets enable row level security;
alter table public.resume_assets enable row level security;
alter table public.personal_details_history enable row level security;
create or replace function public.capture_personal_details_history()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if new.id = 'main' and new.content ? 'personalDetails' then
    if tg_op = 'INSERT' then
      insert into public.personal_details_history (details)
      values (new.content -> 'personalDetails');
    elsif old.content -> 'personalDetails' is distinct from new.content -> 'personalDetails' then
      insert into public.personal_details_history (details)
      values (new.content -> 'personalDetails');
    end if;
  end if;
  return new;
end;
$$;
drop trigger if exists site_settings_personal_details_history on public.site_settings;
create trigger site_settings_personal_details_history
after insert or update of content on public.site_settings
for each row execute function public.capture_personal_details_history();
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('portfolio-media', 'portfolio-media', true, 12000000, array['image/png','image/jpeg','image/webp','image/avif','application/pdf'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;
drop policy if exists "Public portfolio media" on storage.objects;
create policy "Public portfolio media" on storage.objects for select using (bucket_id = 'portfolio-media');

-- P2. Run as the schema owner after public.projects exists.
begin;

create table if not exists public.development_updates (
  id uuid primary key default gen_random_uuid(),
  project_id text not null references public.projects(id) on delete cascade,
  phase text not null check (length(btrim(phase)) between 1 and 100),
  development_status text not null check (development_status in ('Planning','In development','Testing','Maintenance','Paused')),
  summary text not null check (length(btrim(summary)) between 1 and 480),
  achievements jsonb not null default '[]' check (jsonb_typeof(achievements) = 'array' and jsonb_array_length(achievements) <= 12),
  technologies jsonb not null default '[]' check (jsonb_typeof(technologies) = 'array' and jsonb_array_length(technologies) <= 12),
  next_milestone text not null default '' check (length(next_milestone) <= 200),
  show_preview boolean not null default true,
  show_case_study boolean not null default true,
  publication_status text not null default 'draft' check (publication_status in ('draft','published','archived')),
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check ((publication_status = 'draft') = (published_at is null))
);

create index if not exists development_updates_project on public.development_updates(project_id);
create unique index if not exists development_updates_one_live
  on public.development_updates(publication_status) where publication_status = 'published';

alter table public.development_updates enable row level security;
revoke all on public.development_updates from public, anon, authenticated;
grant select, insert, update on public.development_updates to service_role;

create or replace function public.touch_development_update() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := clock_timestamp();
  return new;
end;
$$;
drop trigger if exists touch_development_update on public.development_updates;
create trigger touch_development_update before update on public.development_updates
  for each row execute function public.touch_development_update();

-- Compare both the live ID and the reviewed draft revision while holding the lock.
-- A NULL draft is an explicit unpublish request.
create or replace function public.publish_development_update(
  draft_id uuid, reviewed_at timestamptz, expected_live_id uuid
) returns void language plpgsql security invoker set search_path = '' as $$
declare
  current_id uuid;
begin
  perform pg_advisory_xact_lock(hashtextextended('portfolio.development_updates', 0));
  select id into current_id from public.development_updates
    where publication_status = 'published' for update;
  if current_id is distinct from expected_live_id then
    raise exception 'Live update changed' using errcode = 'P0001';
  end if;
  if draft_id is not null then
    perform 1 from public.development_updates d join public.projects p on p.id = d.project_id
      where d.id = draft_id and d.publication_status = 'draft' and d.updated_at = reviewed_at
        and p.status = 'published' for update of d, p;
    if not found then
      raise exception 'Draft changed or project unavailable' using errcode = 'P0001';
    end if;
  end if;
  update public.development_updates set publication_status = 'archived' where id = current_id;
  if draft_id is not null then
    update public.development_updates set publication_status = 'published', published_at = clock_timestamp()
      where id = draft_id;
  end if;
end;
$$;
revoke execute on function public.publish_development_update(uuid,timestamptz,uuid) from public, anon, authenticated;
grant execute on function public.publish_development_update(uuid,timestamptz,uuid) to service_role;
commit;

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

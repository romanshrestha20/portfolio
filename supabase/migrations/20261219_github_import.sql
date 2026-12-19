-- One portfolio entry per imported repository. Manual projects keep nulls.
alter table public.projects
  add column if not exists github_repository_id text,
  add column if not exists imported_commit_sha text;

create unique index if not exists projects_github_repository_id_unique
  on public.projects (github_repository_id) where github_repository_id is not null;

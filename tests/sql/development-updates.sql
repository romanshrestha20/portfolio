-- Run only in a disposable database after the migration, as the schema owner.
begin;
insert into public.projects (id, name, slug, issue, dek, image, status)
values ('p2-fixture','Fixture','p2-fixture','00','Fixture','/demo.webp','published');

do $$
declare
  a public.development_updates;
  b public.development_updates;
  stale timestamptz;
begin
  if has_table_privilege('anon','public.development_updates','SELECT')
    or has_table_privilege('authenticated','public.development_updates','UPDATE')
    or has_function_privilege('anon','public.publish_development_update(uuid,timestamptz,uuid)','EXECUTE') then
    raise exception 'Unexpected client access';
  end if;
  insert into public.development_updates(project_id, phase, development_status, summary)
    values ('p2-fixture','First','Testing','Original') returning * into a;
  perform public.publish_development_update(a.id, a.updated_at, null);
  insert into public.development_updates(project_id, phase, development_status, summary)
    values ('p2-fixture','Second','Planning','Draft') returning * into b;
  stale := b.updated_at;
  update public.development_updates set summary = 'Edited' where id = b.id returning * into b;
  begin
    perform public.publish_development_update(b.id, stale, a.id);
    raise exception 'Stale draft accepted' using errcode = 'P0004';
  exception when sqlstate 'P0001' then null;
  end;
  update public.projects set status = 'draft' where id = 'p2-fixture';
  begin
    perform public.publish_development_update(b.id, b.updated_at, a.id);
    raise exception 'Private project accepted' using errcode = 'P0004';
  exception when sqlstate 'P0001' then null;
  end;
  update public.projects set status = 'published' where id = 'p2-fixture';
  if not exists (select 1 from public.development_updates where id = a.id and publication_status = 'published') then
    raise exception 'Original publication lost';
  end if;
  perform public.publish_development_update(b.id, b.updated_at, a.id);
  if not exists (select 1 from public.development_updates where id = a.id and publication_status = 'archived') then
    raise exception 'Previous update not archived';
  end if;
  begin
    perform public.publish_development_update(null, null, a.id);
    raise exception 'Stale unpublish accepted' using errcode = 'P0004';
  exception when sqlstate 'P0001' then null;
  end;
  perform public.publish_development_update(null, null, b.id);
  if exists (select 1 from public.development_updates where publication_status = 'published') then
    raise exception 'Unpublish failed';
  end if;
  delete from public.projects where id = 'p2-fixture';
  if exists (select 1 from public.development_updates where project_id = 'p2-fixture') then
    raise exception 'Orphan update';
  end if;
end;
$$;
rollback;

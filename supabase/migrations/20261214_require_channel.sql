-- Steward: every new task must belong to a channel (data.cat) or a project (data.projectId).
-- Only brand-new tasks are checked; saving changes to an existing task is never blocked.
create or replace function public.qd_require_channel() returns trigger
language plpgsql set search_path = public as $$
begin
  if new.coll = 'tasks'
     and coalesce(new.data->>'status','') <> 'done'
     and coalesce(nullif(btrim(new.data->>'cat'),''), nullif(btrim(new.data->>'projectId'),'')) is null
     and not exists (select 1 from public.qd_docs d where d.user_id = new.user_id and d.coll = new.coll and d.id = new.id)
  then
    raise exception 'Every task needs a channel. Set data.cat to one of: Work, Ministry, LOGIA, SMI, Fitnext, Freelance, Finance, Personal, Ideas (or data.projectId to an existing project).'
      using errcode = '23514';
  end if;
  return new;
end $$;
drop trigger if exists qd_require_channel on public.qd_docs;
create trigger qd_require_channel before insert on public.qd_docs
  for each row execute function public.qd_require_channel();

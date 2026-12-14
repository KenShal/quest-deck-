-- Steward: allow the second-brain notes collection in qd_docs. Additive only; existing rows are untouched.
alter table public.qd_docs drop constraint if exists qd_docs_coll_check;
alter table public.qd_docs add constraint qd_docs_coll_check check (coll = any (array['projects','tasks','meta','notes']));

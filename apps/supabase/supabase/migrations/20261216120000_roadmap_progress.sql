-- ============================================================
-- Roadmap: persisted progress for the /roadmap page
-- ============================================================
-- The roadmap content (months, tasks, certifications, budget lines) lives in
-- apps/web/src/data/roadmap.ts. Only the owner's progress is stored here:
--   * kind = 'task'   -> item_id is a task id, checked = task done
--   * kind = 'budget' -> item_id is a budget line id, checked = line included
--
-- Access:
--   * Everyone (anon + authenticated) can read: /roadmap shows the progress
--     publicly, read-only.
--   * Only the portfolio owner (an account that owns a profile row, same rule
--     as site_config) can insert, update or delete.
--
-- The public page reads this table in the browser, so edits show up without a
-- rebuild: no rebuild trigger is attached.
--
-- Rollback:
--   drop table if exists public.roadmap_progress;

create table if not exists public.roadmap_progress (
  item_id text not null,
  kind text not null check (kind in ('task', 'budget')),
  checked boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (kind, item_id)
);

comment on table public.roadmap_progress is 'Owner progress on the /roadmap page (tasks done, budget lines included)';

alter table public.roadmap_progress enable row level security;

create policy roadmap_progress_public_select on public.roadmap_progress
  for select to anon, authenticated
  using (true);

create policy roadmap_progress_owner_insert on public.roadmap_progress
  for insert to authenticated
  with check (exists (select 1 from public.profiles where id = (select auth.uid())));

create policy roadmap_progress_owner_update on public.roadmap_progress
  for update to authenticated
  using (exists (select 1 from public.profiles where id = (select auth.uid())))
  with check (exists (select 1 from public.profiles where id = (select auth.uid())));

create policy roadmap_progress_owner_delete on public.roadmap_progress
  for delete to authenticated
  using (exists (select 1 from public.profiles where id = (select auth.uid())));

grant select on public.roadmap_progress to anon, authenticated;
grant insert, update, delete on public.roadmap_progress to authenticated;

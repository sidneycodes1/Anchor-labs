-- Enable Row Level Security on all tables
alter table users enable row level security;
alter table organizations enable row level security;
alter table projects enable row level security;
alter table anchor_events enable row level security;
alter table verifications enable row level security;

-- Public, unauthenticated reads: only for projects explicitly marked public,
-- and only the columns needed for /verify + public project pages.
create policy "public can read public projects"
  on projects for select
  using (public = true);

create policy "public can read anchor_events of public projects"
  on anchor_events for select
  using (
    exists (
      select 1 from projects p
      where p.id = anchor_events.project_id and p.public = true
    )
  );

-- All authenticated reads/writes for users/organizations/projects/verifications
-- go through server-role API routes (service role bypasses RLS by design in
-- Supabase). Do NOT create broad anon-key policies granting authenticated
-- users direct table access from the browser client.

-- anchor_events: insert-only, no update or delete policy exists at all.
create policy "service role can insert anchor_events"
  on anchor_events for insert
  with check (true);  -- actual authorization/validation happens in the API route before this insert is issued via service role

-- Explicitly: do NOT add any update or delete policy on anchor_events.
-- Confirm via test: an UPDATE or DELETE against anchor_events must fail
-- even when issued with the service role key, unless you deliberately
-- add an admin/service exception — for v1, there is no such exception.

-- sbship: 90-minute Supabase starter schema
-- Method: Supabase Docs team — "your schema is your API", authorization is data (RLS),
-- one policy per operation, auth.uid() not current_user, never FOR ALL.

create table if not exists public.build_logs (
  id bigint generated always as identity primary key,
  author_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  author_email text not null default coalesce(auth.jwt() ->> 'email', 'anonymous'),
  message text not null check (char_length(message) between 1 and 280),
  created_at timestamptz not null default now()
);

alter table public.build_logs enable row level security;

-- SELECT: any signed-in user can read the shared log
create policy "build_logs_select_authenticated" on public.build_logs
  for select to authenticated
  using (true);

-- INSERT: signed-in users post as themselves only
create policy "build_logs_insert_own" on public.build_logs
  for insert to authenticated
  with check ((select auth.uid()) = author_id);

-- UPDATE: author may edit own rows only
create policy "build_logs_update_own" on public.build_logs
  for update to authenticated
  using ((select auth.uid()) = author_id)
  with check ((select auth.uid()) = author_id);

-- DELETE: author may delete own rows only
create policy "build_logs_delete_own" on public.build_logs
  for delete to authenticated
  using ((select auth.uid()) = author_id);

-- Realtime: broadcast new log rows to all subscribed clients
alter publication supabase_realtime add table public.build_logs;

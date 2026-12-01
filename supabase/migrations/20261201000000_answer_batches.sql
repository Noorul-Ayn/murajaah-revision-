-- Murajaah: answers stored packed, up to 500 to a row.
--
-- A row per answer in `reviews` takes about 200 bytes with its indexes, so the
-- free plan's 500 MB holds about 2.5 million answers in all. Packed, an answer
-- is one line of about 25 characters, roughly an eighth of the space:
--
--   1
--   ayah:2:255 p lqx3k9a1
--   open:107 m lqx3kb2f
--
-- The first line is the format version; then each answer's item, grade
-- (m missed, h hesitated, p perfect) and time in milliseconds, base 36.
--
-- New versions of the app write here and still read `reviews`, so nothing
-- already stored moves. Run once in the SQL editor; running it again is
-- harmless.

create table if not exists public.answer_batches (
  id         uuid primary key,
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  data       text not null check (
    length(data) <= 60000
    and data ~ '^1(\n(ayah|open|name|link|place|meaning|pair)(:[0-9]{1,3}){1,4} [mhp] [0-9a-z]{1,11})+$'
  ),
  -- Set by the server; clients use it to pull only what is new.
  created_at timestamptz not null default now()
);

create index if not exists answer_batches_user_created_idx on public.answer_batches (user_id, created_at, id);

-- created_at comes from the server clock (the same function as for reviews).
drop trigger if exists answer_batches_set_created_at on public.answer_batches;
create trigger answer_batches_set_created_at
  before insert on public.answer_batches
  for each row execute function public.reviews_set_created_at();

alter table public.answer_batches enable row level security;

drop policy if exists "answer batches: read own" on public.answer_batches;
create policy "answer batches: read own" on public.answer_batches
  for select to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "answer batches: insert own" on public.answer_batches;
create policy "answer batches: insert own" on public.answer_batches
  for insert to authenticated with check ((select auth.uid()) = user_id);

drop policy if exists "answer batches: delete own" on public.answer_batches;
create policy "answer batches: delete own" on public.answer_batches
  for delete to authenticated using ((select auth.uid()) = user_id);

grant select, insert, delete on public.answer_batches to authenticated;

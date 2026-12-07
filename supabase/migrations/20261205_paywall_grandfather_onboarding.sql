-- Paywall launch (feature/paywall-onboarding).
--
-- 1) grandfathered_users: accounts that keep Fit Dad free forever.
--    Clients can only READ their own row; there is no insert/update/delete
--    policy, so nobody can grant themselves free access from the app.
--    Rows are added by hand (SQL editor / migration) only.
create table if not exists public.grandfathered_users (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.grandfathered_users enable row level security;
drop policy if exists "read own grandfather row" on public.grandfathered_users;
create policy "read own grandfather row" on public.grandfathered_users
  for select to authenticated using (auth.uid() = user_id);
revoke insert, update, delete, truncate on public.grandfathered_users from anon, authenticated;

-- Everyone who signed up before the paywall keeps the app free, EXCEPT the
-- App Review test account, so Apple's reviewers see the paywall and the
-- in-app purchases. Re-run this insert right before the paywall release so
-- people who sign up on the old app version in the meantime are covered too.
insert into public.grandfathered_users (user_id)
select id from auth.users
where email not like '%+applereview%'
on conflict (user_id) do nothing;

-- 2) Onboarding answers (goal, body composition, ...). Owner-writable via
--    the existing "own profile" policy on profiles.
alter table public.profiles add column if not exists onboarding jsonb;

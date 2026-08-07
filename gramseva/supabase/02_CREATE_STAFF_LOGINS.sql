-- Run this only AFTER GRAMSEVA_ALL_IN_ONE.sql succeeds.
-- It connects the users created in Authentication > Users to app roles.
-- Passwords never belong in this SQL file.

insert into public.profiles (
  id,
  role,
  full_name,
  language,
  is_active,
  department_id,
  ward_ids
)
select
  id,
  'officer',
  'Test Field Officer',
  'en',
  true,
  (
    select id
    from public.departments
    where name = 'Roads and Infrastructure'
    limit 1
  ),
  ARRAY[]::text[]
from auth.users
where email = 'officer@test.com'

union all

select
  id,
  'dispatcher',
  'Test Dispatcher',
  'en',
  true,
  null,
  ARRAY[]::text[]
from auth.users
where email = 'dispatcher@test.com'

union all

select
  id,
  'admin',
  'Test Administrator',
  'en',
  true,
  null,
  ARRAY[]::text[]
from auth.users
where email = 'admin@test.com'

on conflict (id) do update
set
  role = excluded.role,
  full_name = excluded.full_name,
  language = excluded.language,
  is_active = true,
  department_id = excluded.department_id,
  ward_ids = excluded.ward_ids;

-- Verification: the result should show each email with its role.
select
  u.email,
  p.full_name,
  p.role,
  p.is_active
from auth.users u
join public.profiles p on p.id = u.id
where u.email in ('officer@test.com', 'dispatcher@test.com', 'admin@test.com')
order by p.role;

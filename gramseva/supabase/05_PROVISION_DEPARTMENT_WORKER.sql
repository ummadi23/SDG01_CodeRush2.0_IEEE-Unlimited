-- After creating departmentworker@test.com in Authentication > Users, run this query.
-- Change the email and department name before use for real staff.
insert into public.profiles (id, role, full_name, language, is_active, department_id, ward_ids)
select u.id, 'department_worker', 'Test Department Worker', 'en', true, d.id, ARRAY[]::text[]
from auth.users u
join public.departments d on d.name = 'Sanitation and Waste'
where u.email = 'departmentworker@test.com'
on conflict (id) do update set
  role=excluded.role, full_name=excluded.full_name, language=excluded.language,
  is_active=true, department_id=excluded.department_id, ward_ids=excluded.ward_ids;

select u.email, p.full_name, p.role, d.name as department, p.is_active
from auth.users u join public.profiles p on p.id=u.id left join public.departments d on d.id=p.department_id
where u.email='departmentworker@test.com';

-- GramSeva production-pilot hardening.
-- Run once AFTER GRAMSEVA_ALL_IN_ONE.sql and 02_CREATE_STAFF_LOGINS.sql.

-- Every authenticated resident receives a safe default profile. Staff roles are
-- assigned separately by an administrator; browser metadata can never create staff.
create or replace function public.handle_new_auth_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, role, full_name, phone, language, is_active)
  values (new.id, 'resident', coalesce(new.raw_user_meta_data->>'full_name', ''), new.phone, 'en', true)
  on conflict (id) do nothing;
  return new;
end;
$$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute procedure public.handle_new_auth_user();
insert into public.profiles (id, role, full_name, phone, language, is_active)
select u.id, 'resident', coalesce(u.raw_user_meta_data->>'full_name', ''), u.phone, 'en', true
from auth.users u where not exists (select 1 from public.profiles p where p.id = u.id);

create or replace function public.current_user_role()
returns text language sql stable security definer set search_path = public as $$
  select role from public.profiles where id = auth.uid();
$$;
drop policy if exists "Users update own profile" on public.profiles;
create policy "Users update own profile" on public.profiles for update
using (id = auth.uid()) with check (id = auth.uid() and role = public.current_user_role());
grant execute on function public.current_user_role() to authenticated;

-- Evidence is private. Browsers cannot upload directly; the complaint-media
-- Edge Function checks access and uploads with a server-side secret.
create or replace function public.can_access_complaint_media(p_complaint_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.complaints c
    where c.id = p_complaint_id and (
      c.resident_id = auth.uid() or
      (public.current_user_is_staff() and (
        exists (select 1 from public.profiles p where p.id = auth.uid() and p.role in ('dispatcher', 'admin')) or c.assigned_to = auth.uid()
      ))
    )
  );
$$;
create or replace function public.can_upload_complaint_media(p_complaint_id uuid, p_access_code text default null)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.complaints c
    where c.id = p_complaint_id and (
      c.resident_id = auth.uid() or
      (c.resident_id is null and p_access_code is not null and c.tracking_code_hash = extensions.crypt(replace(upper(trim(p_access_code)), ' ', ''), c.tracking_code_hash)) or
      (public.current_user_is_staff() and (c.assigned_to = auth.uid() or exists (select 1 from public.profiles p where p.id = auth.uid() and p.role in ('dispatcher', 'admin'))))
    )
  );
$$;
drop policy if exists "Owners and staff read complaint media" on storage.objects;
drop policy if exists "Users upload private complaint media" on storage.objects;
create policy "Owners and staff read complaint media" on storage.objects for select using (
  bucket_id = 'complaint-photos' and (storage.foldername(name))[1] ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
  and public.can_access_complaint_media(((storage.foldername(name))[1])::uuid)
);
grant execute on function public.can_access_complaint_media(uuid) to authenticated;
grant execute on function public.can_upload_complaint_media(uuid, text) to anon, authenticated;

-- Enforce state transitions and prevent an officer from editing another officer's job.
drop function if exists public.transition_complaint(uuid, text, text, text, text[]);
create function public.transition_complaint(p_complaint_id uuid, p_status text, p_reason text, p_notes text default null, p_photos text[] default '{}')
returns public.complaints language plpgsql security definer set search_path = public as $$
declare item public.complaints; role_name text; allowed text[]; previous_status text;
begin
  select * into item from public.complaints where id = p_complaint_id for update;
  if item.id is null then raise exception 'Complaint not found'; end if;
  select role into role_name from public.profiles where id = auth.uid();
  if role_name not in ('officer', 'dispatcher', 'admin') then raise exception 'Staff authorization required'; end if;
  if role_name = 'officer' and item.assigned_to is distinct from auth.uid() then raise exception 'Only the assigned field officer can update this complaint'; end if;
  if length(trim(coalesce(p_reason, ''))) = 0 then raise exception 'A reason is required'; end if;
  allowed := case item.status
    when 'submitted' then array['triaged','assigned','escalated']
    when 'triaged' then array['assigned','escalated','rejected']
    when 'assigned' then array['in_progress','escalated']
    when 'in_progress' then array['resolved','escalated']
    when 'resolved' then array['closed','in_progress']
    when 'escalated' then array['triaged','assigned','in_progress']
    when 'rejected' then array['triaged'] else array[]::text[] end;
  if not (p_status = any(allowed)) then raise exception 'This status change is not allowed'; end if;
  previous_status := item.status;
  update public.complaints set status = p_status,
    resolved_at = case when p_status = 'resolved' then now() else resolved_at end,
    resolution_notes = case when p_status = 'resolved' then p_notes else resolution_notes end,
    resolution_photos = case when p_status = 'resolved' then p_photos else resolution_photos end,
    updated_at = now()
  where id = p_complaint_id returning * into item;
  insert into public.complaint_history (complaint_id, actor_id, actor_role, action, old_value, new_value, notes, photos)
  values (item.id, auth.uid(), role_name, 'status_change', previous_status, p_status, p_reason || coalesce(E'\n' || p_notes, ''), p_photos);
  return item;
end;
$$;
grant execute on function public.transition_complaint(uuid, text, text, text, text[]) to authenticated;

-- Safe, coarse duplicate lookup for the intake screen. No address, reporter, or media is returned.
create or replace function public.find_possible_duplicates(p_category text, p_latitude numeric, p_longitude numeric, p_limit integer default 3)
returns table(id uuid, category text, status text, latitude numeric, longitude numeric, area_label text, created_at timestamptz, follower_count bigint)
language sql security definer set search_path = public as $$
  select c.id, c.category, c.status, c.public_latitude, c.public_longitude, coalesce(w.ward_name, 'Nearby ward'), c.created_at, count(f.user_id)
  from public.complaints c
  left join public.wards w on w.id = c.ward_id
  left join public.complaint_followers f on f.complaint_id = c.id
  where c.category = p_category and c.status not in ('closed', 'rejected')
    and c.public_latitude is not null and c.public_longitude is not null
    and abs(c.public_latitude - round(p_latitude, 2)) <= 0.02
    and abs(c.public_longitude - round(p_longitude, 2)) <= 0.02
  group by c.id, w.ward_name order by c.created_at desc limit greatest(1, least(p_limit, 5));
$$;
grant execute on function public.find_possible_duplicates(text, numeric, numeric, integer) to anon, authenticated;

-- Admin-only aggregate metrics. No raw location or resident identity is returned.
create or replace function public.get_dashboard_stats()
returns jsonb language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from public.profiles where id = auth.uid() and role = 'admin') then raise exception 'Administrator authorization required'; end if;
  return (select jsonb_build_object(
    'total_open', count(*) filter (where status not in ('closed','rejected')),
    'sla_at_risk', count(*) filter (where status not in ('closed','rejected') and sla_deadline < now() + interval '12 hours'),
    'human_overrides', count(*) filter (where human_override),
    'duplicate_clusters', (select count(*) from public.complaint_clusters)
  ) from public.complaints);
end;
$$;
create or replace function public.get_department_performance()
returns table(department_id uuid, department_name text, total_complaints bigint, resolved bigint, resolution_rate numeric, sla_breaches bigint)
language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from public.profiles where id = auth.uid() and role = 'admin') then raise exception 'Administrator authorization required'; end if;
  return query select d.id, d.name, count(c.id), count(c.id) filter (where c.status in ('resolved','closed')),
    case when count(c.id) = 0 then 0 else round(100.0 * count(c.id) filter (where c.status in ('resolved','closed')) / count(c.id), 1) end,
    count(c.id) filter (where c.sla_deadline < now() and c.status not in ('closed','rejected'))
  from public.departments d left join public.complaints c on c.department_id = d.id
  group by d.id, d.name order by d.name;
end;
$$;
grant execute on function public.get_dashboard_stats() to authenticated;
grant execute on function public.get_department_performance() to authenticated;

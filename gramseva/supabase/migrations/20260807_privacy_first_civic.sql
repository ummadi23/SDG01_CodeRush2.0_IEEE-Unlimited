-- Privacy-first upgrade for GramSeva. Apply after supabase-schema.sql.
create extension if not exists pgcrypto;

alter table public.complaints
  add column if not exists tracking_code_hash text,
  add column if not exists public_latitude numeric(10, 2),
  add column if not exists public_longitude numeric(11, 2);

create table if not exists public.complaint_followers (
  complaint_id uuid not null references public.complaints(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (complaint_id, user_id)
);
alter table public.complaint_followers enable row level security;
create policy "Residents manage own follows" on public.complaint_followers
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Remove the former policy that exposed every anonymous complaint row.
drop policy if exists "Residents view own complaints" on public.complaints;
create policy "Residents view own complaints" on public.complaints
  for select using (resident_id = auth.uid());
drop policy if exists "Anyone can file complaints" on public.complaints;

-- Private evidence only: create buckets through the dashboard or this migration.
insert into storage.buckets (id, name, public) values ('complaint-photos', 'complaint-photos', false)
on conflict (id) do update set public = false;
create policy "Owners and staff read complaint media" on storage.objects for select using (
  bucket_id = 'complaint-photos' and auth.role() = 'authenticated'
);
-- Anyone may write an opaque object into the private bucket; it cannot become
-- attached to a complaint without its private access code (see the function below).
-- No anonymous read policy is ever created.
create policy "Users upload private complaint media" on storage.objects for insert with check (
  bucket_id = 'complaint-photos'
);

create or replace function public.create_secure_complaint(
  p_description text, p_category text, p_priority text, p_address text,
  p_latitude numeric, p_longitude numeric, p_public_latitude numeric,
  p_public_longitude numeric, p_language text, p_access_code text
) returns table(id uuid, ticket_number text, sla_deadline timestamptz)
language plpgsql security definer set search_path = public as $$
declare created public.complaints;
begin
  if length(trim(p_description)) < 10 then raise exception 'Description must contain at least 10 characters'; end if;
  if p_priority not in ('low','medium','high','critical') then raise exception 'Invalid priority'; end if;
  insert into public.complaints (
    resident_id, description, description_language, category, priority,
    location_address, location_lat, location_lng, public_latitude, public_longitude,
    is_anonymous, tracking_code_hash, channel
  ) values (
    auth.uid(), p_description, coalesce(p_language, 'en'), p_category, p_priority,
    p_address, p_latitude, p_longitude, p_public_latitude, p_public_longitude,
    auth.uid() is null, crypt(p_access_code, gen_salt('bf')), 'app'
  ) returning * into created;
  return query select created.id, created.ticket_number, created.sla_deadline;
end; $$;

create or replace function public.get_public_nearby_issues(p_limit integer default 100)
returns table(id uuid, category text, status text, latitude numeric, longitude numeric, area_label text, created_at timestamptz, follower_count bigint)
language sql security definer set search_path = public as $$
  select c.id, c.category, c.status, c.public_latitude, c.public_longitude,
    coalesce(w.ward_name, 'Nearby ward'), c.created_at, count(f.user_id)
  from complaints c left join wards w on w.id = c.ward_id
  left join complaint_followers f on f.complaint_id = c.id
  where c.public_latitude is not null and c.public_longitude is not null
  group by c.id, w.ward_name
  order by c.created_at desc limit greatest(1, least(p_limit, 200));
$$;

create or replace function public.append_complaint_media(p_complaint_id uuid, p_photo_urls text[], p_access_code text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not exists (
    select 1 from complaints where id = p_complaint_id and (
      resident_id = auth.uid() or (resident_id is null and tracking_code_hash = crypt(replace(upper(trim(p_access_code)), ' ', ''), tracking_code_hash))
    )
  ) then
    raise exception 'Not allowed to attach media to this complaint';
  end if;
  update complaints set photo_urls = coalesce(photo_urls, '{}') || p_photo_urls where id = p_complaint_id;
end; $$;

create or replace function public.track_secure_complaint(p_ticket_number text, p_access_code text)
returns table(id uuid, ticket_number text, category text, description text, status text, priority text,
  location_address text, sla_deadline timestamptz, created_at timestamptz, resolution_notes text)
language sql security definer set search_path = public as $$
  select c.id, c.ticket_number, c.category, c.description, c.status, c.priority,
    c.location_address, c.sla_deadline, c.created_at, c.resolution_notes
  from complaints c
  where c.ticket_number = upper(trim(p_ticket_number))
    and c.tracking_code_hash = crypt(replace(upper(trim(p_access_code)), ' ', ''), c.tracking_code_hash);
$$;

create or replace function public.transition_complaint(
  p_complaint_id uuid, p_status text, p_reason text, p_notes text default null, p_photos text[] default '{}'
) returns public.complaints
language plpgsql security definer set search_path = public as $$
declare item public.complaints; role_name text;
begin
  select role into role_name from profiles where id = auth.uid();
  if role_name not in ('officer','dispatcher','admin') then raise exception 'Staff authorization required'; end if;
  if length(trim(coalesce(p_reason, ''))) = 0 then raise exception 'A reason is required for every staff action'; end if;
  update complaints set status = p_status,
    resolved_at = case when p_status = 'resolved' then now() else resolved_at end,
    resolution_notes = case when p_status = 'resolved' then p_notes else resolution_notes end,
    resolution_photos = case when p_status = 'resolved' then p_photos else resolution_photos end
    where id = p_complaint_id returning * into item;
  if item.id is null then raise exception 'Complaint not found'; end if;
  insert into complaint_history (complaint_id, actor_id, actor_role, action, old_value, new_value, notes, photos)
  values (item.id, auth.uid(), role_name, 'status_change', null, p_status, p_reason || coalesce(E'\n' || p_notes, ''), p_photos);
  return item;
end; $$;

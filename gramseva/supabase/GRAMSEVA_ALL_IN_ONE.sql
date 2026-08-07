-- GramSeva complete Supabase setup
-- Run this entire file once in Supabase Dashboard > SQL Editor > New query.
-- It is safe to run again: tables, indexes, functions, and policies are created
-- only when missing or are replaced deliberately.

create extension if not exists "uuid-ossp";
create extension if not exists "pgcrypto";
create extension if not exists postgis;

create table if not exists public.departments (
  id uuid primary key default uuid_generate_v4(),
  name text not null, name_hi text, name_te text,
  category_ids text[] default '{}', sla_hours integer default 48,
  contact_email text, contact_phone text, is_active boolean default true,
  created_at timestamptz default now()
);

create table if not exists public.wards (
  id uuid primary key default uuid_generate_v4(),
  ward_number text not null unique, ward_name text not null,
  ward_name_hi text, ward_name_te text, boundary geometry(polygon, 4326),
  population integer, area_sqkm decimal, created_at timestamptz default now()
);

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('resident','officer','dispatcher','admin')),
  full_name text, phone text, language text default 'en',
  department_id uuid references public.departments(id), ward_ids text[] default '{}',
  is_active boolean default true, created_at timestamptz default now(), updated_at timestamptz default now()
);

create table if not exists public.complaints (
  id uuid primary key default uuid_generate_v4(), ticket_number text unique not null,
  resident_id uuid references public.profiles(id), resident_name text, resident_phone text,
  is_anonymous boolean default false, description text not null, description_language text default 'en',
  category text not null, subcategory text, priority text not null check (priority in ('low','medium','high','critical')),
  location_lat numeric(10,8), location_lng numeric(11,8), location_address text, ward_id uuid references public.wards(id),
  photo_urls text[] default '{}', audio_url text,
  status text not null default 'submitted' check (status in ('submitted','triaged','assigned','in_progress','resolved','closed','escalated','rejected')),
  assigned_to uuid references public.profiles(id), department_id uuid references public.departments(id),
  ai_category text, ai_priority text, ai_confidence numeric(5,2), ai_suggested_department uuid references public.departments(id),
  human_override boolean default false, override_reason text,
  sla_hours integer, sla_deadline timestamptz, sla_breached boolean default false,
  resolution_time_hours numeric(10,2), resolved_at timestamptz, resolution_notes text, resolution_photos text[] default '{}',
  resident_verified boolean, resident_verification_photo text, resident_verification_note text, verified_at timestamptz,
  channel text default 'app' check (channel in ('app','whatsapp','sms','web')),
  source_ip text, device_info text, accessibility_needs text[] default '{}',
  created_at timestamptz default now(), updated_at timestamptz default now(),
  tracking_code_hash text, public_latitude numeric(10,2), public_longitude numeric(11,2)
);
alter table public.complaints add column if not exists tracking_code_hash text;
alter table public.complaints add column if not exists public_latitude numeric(10,2);
alter table public.complaints add column if not exists public_longitude numeric(11,2);

create table if not exists public.complaint_history (
  id uuid primary key default uuid_generate_v4(), complaint_id uuid not null references public.complaints(id) on delete cascade,
  actor_id uuid references public.profiles(id), actor_role text, action text not null,
  old_value text, new_value text, notes text, photos text[] default '{}',
  location_lat numeric(10,8), location_lng numeric(11,8), created_at timestamptz default now()
);
create table if not exists public.complaint_clusters (
  id uuid primary key default uuid_generate_v4(), master_complaint_id uuid not null references public.complaints(id),
  member_complaint_ids uuid[] default '{}', similarity_score numeric(5,2), cluster_reason text,
  created_by uuid references public.profiles(id), created_at timestamptz default now()
);
create table if not exists public.notifications (
  id uuid primary key default uuid_generate_v4(), complaint_id uuid references public.complaints(id),
  recipient_id uuid references public.profiles(id), recipient_phone text,
  channel text not null check (channel in ('whatsapp','sms','email','push')), template text not null, message text not null,
  status text default 'pending' check (status in ('pending','sent','delivered','failed')),
  sent_at timestamptz, delivered_at timestamptz, error_message text, created_at timestamptz default now()
);
create table if not exists public.system_config (
  key text primary key, value jsonb not null, description text,
  updated_by uuid references public.profiles(id), updated_at timestamptz default now()
);
create table if not exists public.complaint_followers (
  complaint_id uuid not null references public.complaints(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz default now(), primary key (complaint_id,user_id)
);

create index if not exists idx_complaints_ticket on public.complaints(ticket_number);
create index if not exists idx_complaints_status on public.complaints(status);
create index if not exists idx_complaints_assigned on public.complaints(assigned_to);
create index if not exists idx_history_complaint on public.complaint_history(complaint_id, created_at desc);

insert into public.departments (name, category_ids, sla_hours) values
  ('Water Supply', array['water_supply','water_leak','no_water'], 12),
  ('Roads and Infrastructure', array['pothole','road_damage','streetlight'], 48),
  ('Sanitation and Waste', array['garbage','drainage','sewage'], 24),
  ('Electricity', array['power_outage','wire_damage','streetlight_electric'], 4),
  ('Public Health', array['mosquito','stray_animals','pollution'], 72)
on conflict do nothing;
insert into public.system_config(key,value,description) values
  ('sla_hours','{"default":48,"critical":4,"high":12,"medium":48,"low":168}'::jsonb,'SLA hours by priority'),
  ('privacy_settings','{"location_coarsening":0.01,"retention_days":365}'::jsonb,'Privacy controls')
on conflict(key) do nothing;

create or replace function public.generate_ticket_number() returns text language plpgsql as $$
declare seq integer; begin
  select count(*) + 1 into seq from public.complaints where extract(year from created_at)=extract(year from now());
  return 'GS-' || to_char(now(),'YYYY') || '-' || lpad(seq::text,4,'0');
end; $$;
create or replace function public.set_complaint_defaults() returns trigger language plpgsql as $$
declare config jsonb; begin
  if new.ticket_number is null then new.ticket_number := public.generate_ticket_number(); end if;
  select value into config from public.system_config where key='sla_hours';
  new.sla_hours := coalesce(new.sla_hours, (config->>new.priority)::integer, 48);
  new.sla_deadline := coalesce(new.sla_deadline, new.created_at + (new.sla_hours || ' hours')::interval);
  new.updated_at := now(); return new;
end; $$;
drop trigger if exists set_complaint_defaults on public.complaints;
create trigger set_complaint_defaults before insert or update on public.complaints for each row execute function public.set_complaint_defaults();

-- Restrict raw records; the public map uses only the safe RPC below.
alter table public.profiles enable row level security;
alter table public.complaints enable row level security;
alter table public.complaint_history enable row level security;
alter table public.departments enable row level security;
alter table public.wards enable row level security;
alter table public.notifications enable row level security;
alter table public.complaint_followers enable row level security;
drop policy if exists "Users can view own profile" on public.profiles;
drop policy if exists "Staff can view all profiles" on public.profiles;
-- A policy cannot safely query the same table it protects: that causes an RLS
-- recursion error during staff sign-in. This helper runs with the function
-- owner's privileges and returns only a boolean.
create or replace function public.current_user_is_staff()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role in ('officer', 'dispatcher', 'admin')
      and is_active = true
  );
$$;
create policy "Users can view own profile" on public.profiles for select using (id=auth.uid());
create policy "Staff can view all profiles" on public.profiles for select using (public.current_user_is_staff());
drop policy if exists "Residents view own complaints" on public.complaints;
drop policy if exists "Officers view assigned complaints" on public.complaints;
drop policy if exists "Staff view assigned complaints" on public.complaints;
drop policy if exists "Public read departments" on public.departments;
drop policy if exists "Public read wards" on public.wards;
drop policy if exists "Follow own reports" on public.complaint_followers;
create policy "Residents view own complaints" on public.complaints for select using (resident_id=auth.uid());
create policy "Staff view assigned complaints" on public.complaints for select using (exists(select 1 from public.profiles p where p.id=auth.uid() and (p.role in ('dispatcher','admin') or (p.role='officer' and assigned_to=auth.uid()))));
create policy "Public read departments" on public.departments for select using (true);
create policy "Public read wards" on public.wards for select using (true);
create policy "Follow own reports" on public.complaint_followers for all using(user_id=auth.uid()) with check(user_id=auth.uid());

insert into storage.buckets(id,name,public) values('complaint-photos','complaint-photos',false) on conflict(id) do update set public=false;
drop policy if exists "Owners and staff read complaint media" on storage.objects;
drop policy if exists "Users upload private complaint media" on storage.objects;
create policy "Owners and staff read complaint media" on storage.objects for select using(bucket_id='complaint-photos' and auth.role()='authenticated');
create policy "Users upload private complaint media" on storage.objects for insert with check(bucket_id='complaint-photos');

create or replace function public.create_secure_complaint(p_description text,p_category text,p_priority text,p_address text,p_latitude numeric,p_longitude numeric,p_public_latitude numeric,p_public_longitude numeric,p_language text,p_access_code text)
returns table(id uuid,ticket_number text,sla_deadline timestamptz) language plpgsql security definer set search_path=public as $$
declare item public.complaints; begin
  if length(trim(p_description))<10 then raise exception 'Description must contain at least 10 characters'; end if;
  insert into public.complaints(resident_id,description,description_language,category,priority,location_address,location_lat,location_lng,public_latitude,public_longitude,is_anonymous,tracking_code_hash,channel)
  values(auth.uid(),p_description,coalesce(p_language,'en'),p_category,p_priority,p_address,p_latitude,p_longitude,p_public_latitude,p_public_longitude,auth.uid() is null,extensions.crypt(p_access_code,extensions.gen_salt('bf')),'app') returning * into item;
  return query select item.id,item.ticket_number,item.sla_deadline;
end; $$;
create or replace function public.track_secure_complaint(p_ticket_number text,p_access_code text)
returns table(id uuid,ticket_number text,category text,description text,status text,priority text,location_address text,sla_deadline timestamptz,created_at timestamptz,resolution_notes text)
language sql security definer set search_path=public as $$
  select c.id,c.ticket_number,c.category,c.description,c.status,c.priority,c.location_address,c.sla_deadline,c.created_at,c.resolution_notes from public.complaints c
  where c.ticket_number=upper(trim(p_ticket_number)) and c.tracking_code_hash=extensions.crypt(replace(upper(trim(p_access_code)),' ',''),c.tracking_code_hash); $$;
create or replace function public.get_public_nearby_issues(p_limit integer default 100)
returns table(id uuid,category text,status text,latitude numeric,longitude numeric,area_label text,created_at timestamptz,follower_count bigint)
language sql security definer set search_path=public as $$
  select c.id,c.category,c.status,c.public_latitude,c.public_longitude,coalesce(w.ward_name,'Nearby ward'),c.created_at,count(f.user_id)
  from public.complaints c left join public.wards w on w.id=c.ward_id left join public.complaint_followers f on f.complaint_id=c.id
  where c.public_latitude is not null and c.public_longitude is not null group by c.id,w.ward_name order by c.created_at desc limit greatest(1,least(p_limit,200)); $$;
create or replace function public.append_complaint_media(p_complaint_id uuid,p_photo_urls text[],p_access_code text)
returns void language plpgsql security definer set search_path=public as $$ begin
  if not exists(select 1 from public.complaints where id=p_complaint_id and (resident_id=auth.uid() or (resident_id is null and tracking_code_hash=extensions.crypt(replace(upper(trim(p_access_code)),' ',''),tracking_code_hash)))) then raise exception 'Not allowed'; end if;
  update public.complaints set photo_urls=coalesce(photo_urls,'{}') || p_photo_urls where id=p_complaint_id;
end; $$;
create or replace function public.transition_complaint(p_complaint_id uuid,p_status text,p_reason text,p_notes text default null,p_photos text[] default '{}')
returns public.complaints language plpgsql security definer set search_path=public as $$ declare item public.complaints; role_name text; begin
  select role into role_name from public.profiles where id=auth.uid(); if role_name not in ('officer','dispatcher','admin') then raise exception 'Staff authorization required'; end if;
  if length(trim(coalesce(p_reason,'')))=0 then raise exception 'A reason is required'; end if;
  update public.complaints set status=p_status,resolved_at=case when p_status='resolved' then now() else resolved_at end,resolution_notes=case when p_status='resolved' then p_notes else resolution_notes end,resolution_photos=case when p_status='resolved' then p_photos else resolution_photos end where id=p_complaint_id returning * into item;
  insert into public.complaint_history(complaint_id,actor_id,actor_role,action,new_value,notes,photos) values(item.id,auth.uid(),role_name,'status_change',p_status,p_reason || coalesce(E'\n' || p_notes,''),p_photos); return item;
end; $$;
create or replace function public.assign_complaint(p_complaint_id uuid,p_department_id uuid,p_officer_id uuid,p_reason text)
returns public.complaints language plpgsql security definer set search_path=public as $$ declare item public.complaints; role_name text; begin
  select role into role_name from public.profiles where id=auth.uid(); if role_name not in ('dispatcher','admin') then raise exception 'Dispatcher authorization required'; end if;
  if length(trim(coalesce(p_reason,'')))=0 then raise exception 'A routing reason is required'; end if;
  if not exists(select 1 from public.profiles where id=p_officer_id and role='officer' and is_active) then raise exception 'Select an active field officer'; end if;
  update public.complaints set department_id=p_department_id,assigned_to=p_officer_id,status='assigned' where id=p_complaint_id returning * into item;
  insert into public.complaint_history(complaint_id,actor_id,actor_role,action,new_value,notes) values(item.id,auth.uid(),role_name,'assignment',p_officer_id::text,p_reason); return item;
end; $$;
create or replace function public.verify_complaint_resolution(p_complaint_id uuid,p_verified boolean,p_photo text default null,p_note text default null)
returns public.complaints language plpgsql security definer set search_path=public as $$ declare item public.complaints; begin
  update public.complaints set resident_verified=p_verified,verified_at=now(),resident_verification_photo=p_photo,resident_verification_note=p_note,status=case when p_verified then 'closed' else 'in_progress' end where id=p_complaint_id and resident_id=auth.uid() returning * into item;
  if item.id is null then raise exception 'Only the reporting resident can verify this repair'; end if;
  insert into public.complaint_history(complaint_id,actor_id,actor_role,action,new_value,notes) values(item.id,auth.uid(),'resident','resolution_verification',item.status,coalesce(p_note,case when p_verified then 'Resident confirmed repair' else 'Resident reopened report' end)); return item;
end; $$;

grant usage on schema public to anon,authenticated;
grant select on public.departments,public.wards to anon,authenticated;
grant execute on function public.current_user_is_staff() to authenticated;
grant execute on function public.create_secure_complaint(text,text,text,text,numeric,numeric,numeric,numeric,text,text) to anon,authenticated;
grant execute on function public.track_secure_complaint(text,text) to anon,authenticated;
grant execute on function public.get_public_nearby_issues(integer) to anon,authenticated;
grant execute on function public.append_complaint_media(uuid,text[],text) to anon,authenticated;
grant execute on function public.transition_complaint(uuid,text,text,text,text[]) to authenticated;
grant execute on function public.assign_complaint(uuid,uuid,uuid,text) to authenticated;
grant execute on function public.verify_complaint_resolution(uuid,boolean,text,text) to authenticated;

do $$ begin
  if not exists(select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='complaints') then alter publication supabase_realtime add table public.complaints; end if;
  if not exists(select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='complaint_history') then alter publication supabase_realtime add table public.complaint_history; end if;
exception when undefined_object then null; end $$;

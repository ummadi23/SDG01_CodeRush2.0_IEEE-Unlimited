-- GramSeva verified resident + field/department workflow.
-- Run AFTER GRAMSEVA_ALL_IN_ONE.sql, 02_CREATE_STAFF_LOGINS.sql and
-- 03_PRODUCTION_PILOT_FEATURES.sql. This migration is additive and safe to re-run.

alter table public.profiles add column if not exists locality text;
alter table public.profiles drop constraint if exists profiles_role_check;
alter table public.profiles add constraint profiles_role_check
  check (role in ('resident','officer','department_worker','dispatcher','admin')) not valid;
alter table public.profiles validate constraint profiles_role_check;

alter table public.complaints add column if not exists duplicate_of uuid references public.complaints(id);
alter table public.complaints add column if not exists duplicate_score numeric(5,2);
create index if not exists idx_complaints_duplicate_of on public.complaints(duplicate_of);

create table if not exists public.work_batches (
  id uuid primary key default uuid_generate_v4(),
  department_id uuid not null references public.departments(id),
  created_by uuid not null references public.profiles(id),
  area_key text not null,
  title text not null,
  status text not null default 'planned' check (status in ('planned','active','completed','cancelled')),
  promised_completion_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_work_batches_open_area on public.work_batches(department_id, area_key) where status in ('planned','active');

create table if not exists public.work_orders (
  id uuid primary key default uuid_generate_v4(),
  complaint_id uuid not null unique references public.complaints(id) on delete cascade,
  batch_id uuid references public.work_batches(id) on delete set null,
  department_id uuid not null references public.departments(id),
  field_officer_id uuid not null references public.profiles(id),
  worker_id uuid not null references public.profiles(id),
  status text not null default 'assigned' check (status in ('assigned','accepted','in_progress','proof_submitted','returned','completed','cancelled')),
  promised_completion_at timestamptz,
  accepted_at timestamptz,
  started_at timestamptz,
  completed_at timestamptz,
  completion_notes text,
  before_photos text[] not null default '{}',
  after_photos text[] not null default '{}',
  proof_lat numeric(10,8),
  proof_lng numeric(11,8),
  proof_captured_at timestamptz,
  escalation_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_work_orders_worker on public.work_orders(worker_id, status, promised_completion_at);
create index if not exists idx_work_orders_officer on public.work_orders(field_officer_id, status, promised_completion_at);

-- Every normal auth user becomes a resident; no browser metadata can create a staff role.
create or replace function public.handle_new_auth_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, role, full_name, phone, language, locality, is_active)
  values (new.id, 'resident', coalesce(new.raw_user_meta_data->>'full_name', ''), coalesce(new.phone, new.raw_user_meta_data->>'phone'), coalesce(new.raw_user_meta_data->>'language','en'), new.raw_user_meta_data->>'locality', true)
  on conflict (id) do update set
    full_name = coalesce(nullif(public.profiles.full_name,''), excluded.full_name),
    phone = coalesce(public.profiles.phone, excluded.phone),
    language = coalesce(public.profiles.language, excluded.language),
    locality = coalesce(public.profiles.locality, excluded.locality);
  return new;
end;
$$;

-- Private resident-only submission. Old guest codes remain unused for backwards compatibility.
create or replace function public.create_secure_complaint(p_description text,p_category text,p_priority text,p_address text,p_latitude numeric,p_longitude numeric,p_public_latitude numeric,p_public_longitude numeric,p_language text,p_access_code text)
returns table(id uuid,ticket_number text,sla_deadline timestamptz) language plpgsql security definer set search_path=public as $$
declare item public.complaints;
begin
  if auth.uid() is null then raise exception 'Verified resident sign-in is required'; end if;
  if length(trim(coalesce(p_description,''))) < 10 then raise exception 'Description must contain at least 10 characters'; end if;
  if p_latitude is null or p_longitude is null then raise exception 'Exact GPS location is required'; end if;
  insert into public.complaints(resident_id,description,description_language,category,priority,location_address,location_lat,location_lng,public_latitude,public_longitude,is_anonymous,tracking_code_hash,channel)
  values(auth.uid(),p_description,coalesce(p_language,'en'),p_category,p_priority,p_address,p_latitude,p_longitude,p_public_latitude,p_public_longitude,false,extensions.crypt(coalesce(p_access_code, extensions.encode(extensions.gen_random_bytes(8),'hex')),extensions.gen_salt('bf')),'app')
  returning * into item;
  insert into public.complaint_history(complaint_id,actor_id,actor_role,action,new_value,notes,location_lat,location_lng)
  values(item.id,auth.uid(),'resident','report_raised','submitted','Verified resident raised report',p_latitude,p_longitude);
  return query select item.id,item.ticket_number,item.sla_deadline;
end;
$$;
revoke execute on function public.create_secure_complaint(text,text,text,text,numeric,numeric,numeric,numeric,text,text) from anon;
grant execute on function public.create_secure_complaint(text,text,text,text,numeric,numeric,numeric,numeric,text,text) to authenticated;
revoke execute on function public.track_secure_complaint(text,text) from anon;
revoke execute on function public.append_complaint_media(uuid,text[],text) from anon;

-- Resident account tracking is the only detailed tracking surface.
create or replace function public.get_my_complaint_by_ticket(p_ticket_number text)
returns public.complaints language sql security invoker set search_path=public as $$
  select c.* from public.complaints c where c.ticket_number=upper(trim(p_ticket_number)) and c.resident_id=auth.uid();
$$;
grant execute on function public.get_my_complaint_by_ticket(text) to authenticated;

-- Duplicate linking is automatic but never deletes a report. The earliest active report is master.
create or replace function public.link_automatic_duplicate()
returns trigger language plpgsql security definer set search_path=public as $$
declare master_id uuid; score numeric(5,2);
begin
  select c.id, 0.85 into master_id, score
  from public.complaints c
  where c.id <> new.id and c.duplicate_of is null and c.category = new.category
    and c.status not in ('closed','rejected')
    and c.location_lat is not null and new.location_lat is not null
    and abs(c.location_lat - new.location_lat) < 0.002 and abs(c.location_lng - new.location_lng) < 0.002
  order by c.created_at asc limit 1;
  if master_id is not null then
    update public.complaints set duplicate_of=master_id, duplicate_score=score where id=new.id;
    insert into public.complaint_clusters(master_complaint_id,member_complaint_ids,similarity_score,cluster_reason,created_by)
    values(master_id,array[new.id],score,'Automatic category and GPS proximity match',null)
    on conflict do nothing;
    insert into public.complaint_history(complaint_id,actor_role,action,new_value,notes)
    values(new.id,'system','duplicate_linked',master_id::text,'Automatically linked to a nearby matching report; staff may reverse this link.');
  end if;
  return new;
end;
$$;
drop trigger if exists auto_link_duplicate on public.complaints;
create trigger auto_link_duplicate after insert on public.complaints for each row execute function public.link_automatic_duplicate();

-- Field officers assign a department worker. The function reuses an open local department batch automatically.
create or replace function public.assign_department_work(p_complaint_id uuid,p_worker_id uuid,p_promised_completion_at timestamptz,p_reason text)
returns public.work_orders language plpgsql security definer set search_path=public as $$
declare item public.complaints; work public.work_orders; batch public.work_batches; area text;
begin
  select * into item from public.complaints where id=p_complaint_id for update;
  if item.id is null then raise exception 'Complaint not found'; end if;
  if not exists(select 1 from public.profiles where id=auth.uid() and role='officer' and is_active) or item.assigned_to is distinct from auth.uid() then raise exception 'Only the assigned Field Officer can assign department work'; end if;
  if item.department_id is null then raise exception 'Route this complaint to a department before assigning work'; end if;
  if not exists(select 1 from public.profiles where id=p_worker_id and role='department_worker' and is_active and department_id=item.department_id) then raise exception 'Choose an active worker from the routed department'; end if;
  if p_promised_completion_at is null or p_promised_completion_at <= now() then raise exception 'A future completion estimate is required'; end if;
  if length(trim(coalesce(p_reason,'')))=0 then raise exception 'Assignment reason is required'; end if;
  area := coalesce(item.ward_id::text, concat(round(item.location_lat::numeric,2), ':', round(item.location_lng::numeric,2)));
  select * into batch from public.work_batches where department_id=item.department_id and area_key=area and status in ('planned','active') order by created_at asc limit 1 for update;
  if batch.id is null then
    insert into public.work_batches(department_id,created_by,area_key,title,promised_completion_at) values(item.department_id,auth.uid(),area,concat('Department batch: ',item.category),p_promised_completion_at) returning * into batch;
  end if;
  insert into public.work_orders(complaint_id,batch_id,department_id,field_officer_id,worker_id,promised_completion_at)
  values(item.id,batch.id,item.department_id,auth.uid(),p_worker_id,p_promised_completion_at)
  on conflict(complaint_id) do update set worker_id=excluded.worker_id,batch_id=excluded.batch_id,promised_completion_at=excluded.promised_completion_at,status='assigned',updated_at=now()
  returning * into work;
  update public.complaints set status='assigned',updated_at=now() where id=item.id;
  insert into public.complaint_history(complaint_id,actor_id,actor_role,action,new_value,notes)
  values(item.id,auth.uid(),'officer','department_work_assigned',p_worker_id::text,concat(p_reason,' | ETA: ',p_promised_completion_at::text,' | Batch: ',batch.id::text));
  return work;
end;
$$;

-- Department workers may accept, start, submit geotagged proof, or declare completion only for their own work.
create or replace function public.update_department_work(p_work_order_id uuid,p_action text,p_notes text default null,p_promised_completion_at timestamptz default null,p_before_photos text[] default '{}',p_after_photos text[] default '{}',p_latitude numeric default null,p_longitude numeric default null)
returns public.work_orders language plpgsql security definer set search_path=public as $$
declare item public.work_orders; next_status text;
begin
  select * into item from public.work_orders where id=p_work_order_id for update;
  if item.id is null then raise exception 'Work order not found'; end if;
  if not exists(select 1 from public.profiles where id=auth.uid() and role='department_worker' and is_active) or item.worker_id is distinct from auth.uid() then raise exception 'Only the assigned Department Worker can update this work order'; end if;
  next_status := case p_action when 'accept' then 'accepted' when 'start' then 'in_progress' when 'proof' then 'proof_submitted' when 'complete' then 'completed' else null end;
  if next_status is null then raise exception 'Unsupported work action'; end if;
  if p_action='accept' and (p_promised_completion_at is null or p_promised_completion_at <= now()) then raise exception 'Declare a future completion estimate when accepting work'; end if;
  if p_action in ('proof','complete') and (coalesce(array_length(p_after_photos,1),0)=0 or p_latitude is null or p_longitude is null) then raise exception 'Geotagged after-work photo proof is required'; end if;
  update public.work_orders set status=next_status, promised_completion_at=coalesce(p_promised_completion_at,promised_completion_at), accepted_at=case when p_action='accept' then now() else accepted_at end, started_at=case when p_action='start' then now() else started_at end, completed_at=case when p_action='complete' then now() else completed_at end, completion_notes=coalesce(p_notes,completion_notes), before_photos=case when p_action='start' then before_photos || p_before_photos else before_photos end, after_photos=case when p_action in ('proof','complete') then after_photos || p_after_photos else after_photos end, proof_lat=coalesce(p_latitude,proof_lat), proof_lng=coalesce(p_longitude,proof_lng), proof_captured_at=case when p_action in ('proof','complete') then now() else proof_captured_at end, updated_at=now() where id=item.id returning * into item;
  update public.complaints set status=case when p_action='start' then 'in_progress' else status end,updated_at=now() where id=item.complaint_id;
  insert into public.complaint_history(complaint_id,actor_id,actor_role,action,new_value,notes,photos,location_lat,location_lng)
  values(item.complaint_id,auth.uid(),'department_worker',concat('work_',p_action),next_status,p_notes,case when p_action in ('proof','complete') then p_after_photos else p_before_photos end,p_latitude,p_longitude);
  return item;
end;
$$;

create or replace function public.get_my_department_work_orders()
returns table(id uuid,complaint_id uuid,ticket_number text,category text,description text,location_address text,location_lat numeric,location_lng numeric,status text,promised_completion_at timestamptz,sla_deadline timestamptz,batch_id uuid,batch_title text,field_officer_name text)
language sql security definer set search_path=public as $$
  select wo.id, c.id, c.ticket_number, c.category, c.description, c.location_address, c.location_lat, c.location_lng, wo.status, wo.promised_completion_at, c.sla_deadline, wo.batch_id, wb.title, p.full_name
  from public.work_orders wo join public.complaints c on c.id=wo.complaint_id left join public.work_batches wb on wb.id=wo.batch_id left join public.profiles p on p.id=wo.field_officer_id
  where wo.worker_id=auth.uid() order by coalesce(wo.promised_completion_at,c.sla_deadline) asc;
$$;

-- Read policies remain restrictive: workers see only their own work and supporting complaint records.
alter table public.work_batches enable row level security;
alter table public.work_orders enable row level security;
drop policy if exists "Residents read own complaint history" on public.complaint_history;
create policy "Residents read own complaint history" on public.complaint_history for select using(exists(select 1 from public.complaints c where c.id=complaint_history.complaint_id and c.resident_id=auth.uid()));
drop policy if exists "Workers read own work orders" on public.work_orders;
create policy "Workers read own work orders" on public.work_orders for select using(worker_id=auth.uid() or field_officer_id=auth.uid() or exists(select 1 from public.profiles p where p.id=auth.uid() and p.role in ('dispatcher','admin')));
drop policy if exists "Workers read assigned complaints" on public.complaints;
create policy "Workers read assigned complaints" on public.complaints for select using(exists(select 1 from public.work_orders wo where wo.complaint_id=complaints.id and wo.worker_id=auth.uid()));
drop policy if exists "Staff view assigned complaints" on public.complaints;
create policy "Staff view assigned complaints" on public.complaints for select using(exists(select 1 from public.profiles p where p.id=auth.uid() and (p.role in ('dispatcher','admin') or (p.role='officer' and complaints.assigned_to=auth.uid()))));

create or replace function public.can_access_complaint_media(p_complaint_id uuid)
returns boolean language sql stable security definer set search_path=public as $$
  select exists(select 1 from public.complaints c where c.id=p_complaint_id and (c.resident_id=auth.uid() or c.assigned_to=auth.uid() or exists(select 1 from public.work_orders wo where wo.complaint_id=c.id and wo.worker_id=auth.uid()) or exists(select 1 from public.profiles p where p.id=auth.uid() and p.role in ('dispatcher','admin'))));
$$;

create or replace function public.can_upload_complaint_media(p_complaint_id uuid, p_access_code text default null)
returns boolean language sql stable security definer set search_path=public as $$
  select exists(select 1 from public.complaints c where c.id=p_complaint_id and (
    c.resident_id=auth.uid() or c.assigned_to=auth.uid() or
    exists(select 1 from public.work_orders wo where wo.complaint_id=c.id and wo.worker_id=auth.uid()) or
    exists(select 1 from public.profiles p where p.id=auth.uid() and p.role in ('dispatcher','admin'))
  ));
$$;

-- Safe fallback when the complaint-media Edge Function is not yet deployed.
-- The first folder segment must be the complaint UUID and must belong to the uploader.
drop policy if exists "Authorized private complaint uploads" on storage.objects;
create policy "Authorized private complaint uploads" on storage.objects for insert to authenticated with check (
  bucket_id = 'complaint-photos'
  and (storage.foldername(name))[1] ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
  and public.can_upload_complaint_media(((storage.foldername(name))[1])::uuid, null)
);

grant execute on function public.assign_department_work(uuid,uuid,timestamptz,text) to authenticated;
grant execute on function public.update_department_work(uuid,text,text,timestamptz,text[],text[],numeric,numeric) to authenticated;
grant execute on function public.get_my_department_work_orders() to authenticated;

do $$ begin
  if not exists(select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='work_orders') then alter publication supabase_realtime add table public.work_orders; end if;
exception when undefined_object then null; end $$;

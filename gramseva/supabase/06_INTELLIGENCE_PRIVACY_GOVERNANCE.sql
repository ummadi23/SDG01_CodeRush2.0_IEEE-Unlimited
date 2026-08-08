-- GramSeva intelligence, privacy and governance upgrade.
-- Run after 04_VERIFIED_DEPARTMENT_WORKFLOW.sql. This file is additive and safe to re-run.

alter table public.complaints add column if not exists review_status text not null default 'needs_review' check (review_status in ('auto_routed','needs_review','human_overridden'));
alter table public.complaints add column if not exists ai_rationale text;
alter table public.complaints add column if not exists clarification_question text;
alter table public.complaints add column if not exists pseudonymous boolean not null default false;
alter table public.complaints add column if not exists secondary_department_id uuid references public.departments(id);
alter table public.complaints add column if not exists declared_completion_at timestamptz;
alter table public.complaints add column if not exists escalated_at timestamptz;

create table if not exists public.complaint_classifications (
  id uuid primary key default uuid_generate_v4(), complaint_id uuid not null references public.complaints(id) on delete cascade,
  provider text not null default 'rules', category text, department_name text, urgency text check (urgency in ('low','medium','high','critical')),
  confidence numeric(5,2) not null default 0, duplicate_confidence numeric(5,2), language_code text default 'en', rationale text,
  raw_result jsonb, created_at timestamptz not null default now()
);
create table if not exists public.audit_log (
  id uuid primary key default uuid_generate_v4(), complaint_id uuid references public.complaints(id) on delete cascade,
  actor_id uuid references public.profiles(id), actor_role text not null default 'system', action text not null, from_value jsonb, to_value jsonb,
  reason text, event_hash text not null, previous_hash text, created_at timestamptz not null default now()
);
create table if not exists public.complaint_appeals (
  id uuid primary key default uuid_generate_v4(), complaint_id uuid not null references public.complaints(id) on delete cascade,
  resident_id uuid not null references public.profiles(id), reason text not null, status text not null default 'open' check (status in ('open','reviewing','resolved','rejected')), created_at timestamptz not null default now()
);
create table if not exists public.data_requests (
  id uuid primary key default uuid_generate_v4(), resident_id uuid not null references public.profiles(id), request_type text not null check (request_type in ('export','anonymize','delete_sensing')),
  status text not null default 'pending' check (status in ('pending','processing','completed','rejected')), created_at timestamptz not null default now(), completed_at timestamptz
);
create table if not exists public.notification_intents (
  id uuid primary key default uuid_generate_v4(), complaint_id uuid references public.complaints(id) on delete cascade, recipient_id uuid references public.profiles(id),
  channel text not null check (channel in ('in_app','sms','whatsapp')), template_key text not null, payload jsonb not null default '{}'::jsonb,
  status text not null default 'queued' check (status in ('queued','sent','failed','disabled')), idempotency_key text unique, created_at timestamptz not null default now(), sent_at timestamptz
);
create table if not exists public.provider_messages (
  id uuid primary key default uuid_generate_v4(), provider text not null, external_id text, direction text not null check (direction in ('inbound','outbound')),
  conversation_key text, payload jsonb not null default '{}'::jsonb, complaint_id uuid references public.complaints(id), created_at timestamptz not null default now(), unique(provider, external_id)
);
create table if not exists public.photo_analyses (
  id uuid primary key default uuid_generate_v4(), complaint_id uuid references public.complaints(id) on delete cascade, media_path text,
  provider text not null default 'rules', suggested_category text, severity smallint check (severity between 1 and 5), is_authentic boolean, matches_description boolean, hazard_type text, result jsonb, created_at timestamptz not null default now()
);
create table if not exists public.blockchain_anchors (
  id uuid primary key default uuid_generate_v4(), complaint_id uuid references public.complaints(id) on delete cascade, audit_log_id uuid references public.audit_log(id),
  network text not null default 'local', event_hash text not null, transaction_hash text, explorer_url text, status text not null default 'local_verified' check (status in ('local_verified','queued','anchored','failed')), created_at timestamptz not null default now()
);
create table if not exists public.passive_sensing_events (
  id uuid primary key default uuid_generate_v4(), device_hash text not null, public_latitude numeric(10,6) not null, public_longitude numeric(11,6) not null,
  magnitude numeric not null, captured_at timestamptz not null, consent_version text not null, deleted_at timestamptz, created_at timestamptz not null default now()
);
create table if not exists public.governance_alerts (
  id uuid primary key default uuid_generate_v4(), zone_key text not null, category text, alert_type text not null, severity text not null default 'medium', message text not null,
  metric jsonb not null default '{}'::jsonb, status text not null default 'open' check (status in ('open','acknowledged','closed')), created_at timestamptz not null default now()
);

create index if not exists idx_complaints_needs_review on public.complaints(review_status, created_at) where review_status='needs_review';
create index if not exists idx_audit_complaint on public.audit_log(complaint_id, created_at);
create index if not exists idx_notifications_queued on public.notification_intents(status, created_at) where status='queued';

create or replace function public.append_audit_event(p_complaint_id uuid, p_action text, p_reason text default null, p_from jsonb default null, p_to jsonb default null)
returns uuid language plpgsql security definer set search_path=public as $$
declare event_id uuid; previous text; payload text;
begin
  select event_hash into previous from public.audit_log where complaint_id=p_complaint_id order by created_at desc limit 1;
  payload := coalesce(p_complaint_id::text,'') || '|' || p_action || '|' || coalesce(p_reason,'') || '|' || coalesce(p_to::text,'') || '|' || now()::text || '|' || coalesce(previous,'');
  insert into public.audit_log(complaint_id,actor_id,actor_role,action,from_value,to_value,reason,previous_hash,event_hash)
  values(p_complaint_id,auth.uid(),coalesce((select role from public.profiles where id=auth.uid()),'system'),p_action,p_from,p_to,p_reason,previous,encode(extensions.digest(payload,'sha256'),'hex')) returning id into event_id;
  insert into public.blockchain_anchors(complaint_id,audit_log_id,event_hash) select p_complaint_id,event_id,event_hash from public.audit_log where id=event_id;
  return event_id;
end; $$;

create or replace function public.staff_complaint_queue(p_review_only boolean default false)
returns table(id uuid,ticket_number text,description text,category text,priority text,status text,review_status text,ai_confidence numeric,duplicate_score numeric,location_lat numeric,location_lng numeric,location_address text,sla_deadline timestamptz,department_id uuid,secondary_department_id uuid,created_at timestamptz)
language sql security definer set search_path=public as $$
  select c.id,c.ticket_number,c.description,c.category,c.priority,c.status,c.review_status,c.ai_confidence,c.duplicate_score,c.location_lat,c.location_lng,c.location_address,c.sla_deadline,c.department_id,c.secondary_department_id,c.created_at
  from public.complaints c where exists(select 1 from public.profiles p where p.id=auth.uid() and p.role in ('officer','dispatcher','admin')) and (not p_review_only or c.review_status='needs_review') order by c.sla_deadline nulls last,c.created_at;
$$;

create or replace function public.override_intelligence_decision(p_complaint_id uuid,p_category text,p_priority text,p_department_id uuid,p_duplicate_of uuid,p_reason text)
returns public.complaints language plpgsql security definer set search_path=public as $$
declare item public.complaints; before jsonb;
begin
  if length(trim(coalesce(p_reason,'')))=0 then raise exception 'An override reason is required'; end if;
  if not exists(select 1 from public.profiles where id=auth.uid() and role in ('officer','dispatcher','admin') and is_active) then raise exception 'Staff access required'; end if;
  select * into item from public.complaints where id=p_complaint_id for update; if item.id is null then raise exception 'Complaint not found'; end if;
  before := jsonb_build_object('category',item.category,'priority',item.priority,'department_id',item.department_id,'duplicate_of',item.duplicate_of);
  update public.complaints set category=coalesce(nullif(p_category,''),category),priority=coalesce(nullif(p_priority,''),priority),department_id=coalesce(p_department_id,department_id),duplicate_of=p_duplicate_of,review_status='human_overridden',updated_at=now() where id=item.id returning * into item;
  perform public.append_audit_event(item.id,'human_override',p_reason,before,jsonb_build_object('category',item.category,'priority',item.priority,'department_id',item.department_id,'duplicate_of',item.duplicate_of));
  return item;
end; $$;

create or replace function public.escalate_overdue_complaints()
returns integer language plpgsql security definer set search_path=public as $$
declare affected integer;
begin
  with overdue as (update public.complaints set status='escalated',escalated_at=now(),updated_at=now() where sla_deadline < now() and status not in ('closed','rejected','escalated') returning id,resident_id)
  insert into public.notification_intents(complaint_id,recipient_id,channel,template_key,payload,idempotency_key)
  select id,resident_id,'in_app','sla_escalated',jsonb_build_object('message','Escalated — under senior review'),id::text || ':sla_escalated' from overdue
  on conflict (idempotency_key) do nothing;
  get diagnostics affected = row_count;
  insert into public.audit_log(complaint_id,actor_role,action,event_hash) select c.id,'system','sla_escalated',encode(extensions.digest(c.id::text || now()::text,'sha256'),'hex') from public.complaints c where c.escalated_at > now()-interval '1 minute';
  return affected;
end; $$;

create or replace function public.submit_complaint_appeal(p_complaint_id uuid,p_reason text)
returns uuid language plpgsql security definer set search_path=public as $$
declare appeal_id uuid;
begin
 if length(trim(coalesce(p_reason,'')))<5 then raise exception 'Please provide a short appeal reason'; end if;
 if not exists(select 1 from public.complaints where id=p_complaint_id and resident_id=auth.uid()) then raise exception 'Only the reporting resident may appeal'; end if;
 insert into public.complaint_appeals(complaint_id,resident_id,reason) values(p_complaint_id,auth.uid(),p_reason) returning id into appeal_id;
 perform public.append_audit_event(p_complaint_id,'resident_appeal',p_reason); return appeal_id;
end; $$;

create or replace function public.request_personal_data_action(p_request_type text)
returns uuid language plpgsql security definer set search_path=public as $$
declare request_id uuid;
begin
 if auth.uid() is null then raise exception 'Verified sign-in required'; end if;
 insert into public.data_requests(resident_id,request_type) values(auth.uid(),p_request_type) returning id into request_id;
 return request_id;
end; $$;

create or replace view public.zone_hotspots with
select coalesce(ward_id::text,concat(round(public_latitude::numeric,2),':',round(public_longitude::numeric,2))) as zone_key,category,date_trunc('day',created_at) as day,count(*) as report_count
from public.complaints group by 1,2,3;

revoke all on public.audit_log,public.complaint_classifications,public.provider_messages,public.photo_analyses,public.blockchain_anchors,public.passive_sensing_events from anon;
grant execute on function public.staff_complaint_queue(boolean),public.override_intelligence_decision(uuid,text,text,uuid,uuid,text),public.submit_complaint_appeal(uuid,text),public.request_personal_data_action(text) to authenticated;
grant execute on function public.escalate_overdue_complaints() to service_role;

do $$ begin
  if not exists(select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='notification_intents') then alter publication supabase_realtime add table public.notification_intents; end if;
exception when undefined_object then null; end $$;

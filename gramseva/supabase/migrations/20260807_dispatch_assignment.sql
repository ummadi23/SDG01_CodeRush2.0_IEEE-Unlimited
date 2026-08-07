-- Apply after 20260807_privacy_first_civic.sql.
-- Atomically assign the department and a field officer, then preserve the reason.
create or replace function public.assign_complaint(
  p_complaint_id uuid, p_department_id uuid, p_officer_id uuid, p_reason text
) returns public.complaints
language plpgsql security definer set search_path = public as $$
declare item public.complaints; role_name text;
begin
  select role into role_name from profiles where id = auth.uid();
  if role_name not in ('dispatcher', 'admin') then raise exception 'Dispatcher authorization required'; end if;
  if length(trim(coalesce(p_reason, ''))) = 0 then raise exception 'A routing reason is required'; end if;
  if not exists (select 1 from profiles where id = p_officer_id and role = 'officer' and is_active) then raise exception 'Select an active field officer'; end if;
  update complaints set department_id = p_department_id, assigned_to = p_officer_id, status = 'assigned'
    where id = p_complaint_id returning * into item;
  if item.id is null then raise exception 'Complaint not found'; end if;
  insert into complaint_history (complaint_id, actor_id, actor_role, action, new_value, notes)
    values (item.id, auth.uid(), role_name, 'assignment', p_officer_id::text, p_reason);
  return item;
end; $$;

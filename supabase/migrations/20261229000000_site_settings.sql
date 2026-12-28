-- Editable site content (vacancy catalogs, contact, transport, hiring documents, interview rules).
-- One JSON document per block. A missing row means the site uses the defaults shipped in the code.
-- Requires 20261228000000_interview_appointments.sql.
begin;

create table public.site_settings (
  key text primary key
    check (key in ('catalogs', 'contact', 'transport', 'documents', 'interviews')),
  value jsonb not null check (jsonb_typeof(value) = 'object'),
  updated_at timestamptz not null default now(),
  updated_by uuid default auth.uid()
);

alter table public.site_settings enable row level security;
revoke all on public.site_settings from public, anon, authenticated;
grant select on public.site_settings to anon, authenticated;
grant insert, update on public.site_settings to authenticated;

create policy site_settings_public_read on public.site_settings
  for select to anon, authenticated using (true);
create policy site_settings_editor_insert on public.site_settings
  for insert to authenticated with check ((select public.is_vacancy_editor()));
create policy site_settings_editor_update on public.site_settings
  for update to authenticated
  using ((select public.is_vacancy_editor()))
  with check ((select public.is_vacancy_editor()));

-- Same contract as before; the schedule now comes from site_settings.interviews,
-- clamped so a bad value cannot open hundreds of slots. Legal holidays stay in is_interview_holiday.
create or replace function public.interview_slots()
returns table (slot_date date, slot_time time, remaining integer)
language sql stable security definer set search_path = '' as $$
  with raw as (
    select coalesce(
      (select s.value from public.site_settings s where s.key = 'interviews'),
      '{}'::jsonb
    ) as r
  ),
  rules as (
    select
      least(greatest(coalesce((r ->> 'capacity')::int, 5), 1), 50) as capacity,
      least(greatest(coalesce((r ->> 'firstHour')::int, 9), 6), 20) as first_hour,
      least(greatest(coalesce((r ->> 'lastHour')::int, 13), 6), 20) as last_hour,
      least(greatest(coalesce((r ->> 'daysAhead')::int, 14), 1), 60) as days_ahead,
      case when jsonb_typeof(r -> 'weekdays') = 'array'
        then array(select jsonb_array_elements_text(r -> 'weekdays')::int)
        else array[1, 2, 3, 4, 5] end as weekdays,
      case when jsonb_typeof(r -> 'closedDates') = 'array'
        then array(select jsonb_array_elements_text(r -> 'closedDates')::date)
        else array[]::date[] end as closed_dates
    from raw
  ),
  local_now as (select (now() at time zone 'America/Mexico_City') as value),
  candidates as (
    select g.d::date as slot_date, make_time(h.h, 0, 0) as slot_time, rules.capacity
    from local_now, rules,
      generate_series(local_now.value::date, local_now.value::date + rules.days_ahead, interval '1 day') as g (d),
      generate_series(rules.first_hour, rules.last_hour) as h (h)
    where extract(isodow from g.d)::int = any (rules.weekdays)
      and not public.is_interview_holiday(g.d::date)
      and not (g.d::date = any (rules.closed_dates))
      and g.d::date + make_time(h.h, 0, 0) > local_now.value + interval '1 hour'
  )
  select c.slot_date, c.slot_time, (c.capacity - count(a.id))::integer as remaining
  from candidates c
  left join public.interview_appointments a
    on a.slot_date = c.slot_date and a.slot_time = c.slot_time and a.status <> 'cancelled'
  group by c.slot_date, c.slot_time, c.capacity
  having count(a.id) < c.capacity
  order by c.slot_date, c.slot_time;
$$;
revoke all on function public.interview_slots() from public, anon, authenticated;
grant execute on function public.interview_slots() to anon, authenticated;

commit;

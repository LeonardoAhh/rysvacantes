-- Interview self-scheduling. Candidates never read this table: they only see free slots and book through RPCs.
begin;

create table public.interview_appointments (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (char_length(btrim(full_name)) between 3 and 120),
  phone text not null check (phone ~ '^[0-9]{10}$'),
  vacancy_id text references public.vacancies (id) on delete set null,
  vacancy_title text not null check (char_length(vacancy_title) between 1 and 160),
  slot_date date not null,
  slot_time time not null,
  status text not null default 'scheduled'
    check (status in ('scheduled', 'attended', 'no_show', 'cancelled')),
  privacy_accepted_at timestamptz not null,
  created_at timestamptz not null default now()
);
create index interview_appointments_slot_idx
  on public.interview_appointments (slot_date, slot_time) where status <> 'cancelled';
create index interview_appointments_phone_idx
  on public.interview_appointments (phone, slot_date) where status = 'scheduled';

alter table public.interview_appointments enable row level security;
revoke all on public.interview_appointments from public, anon, authenticated;
grant select on public.interview_appointments to authenticated;
grant update (status) on public.interview_appointments to authenticated;
create policy interview_appointments_editor_select on public.interview_appointments
  for select to authenticated using ((select public.is_vacancy_editor()));
create policy interview_appointments_editor_update on public.interview_appointments
  for update to authenticated
  using ((select public.is_vacancy_editor()))
  with check ((select public.is_vacancy_editor()));

-- Same holiday rules Recruitment uses in its workspace (parametros_reclutamiento.festivos).
create function public.is_interview_holiday(d date) returns boolean
language sql immutable set search_path = '' as $$
  select to_char(d, 'MM-DD') in ('01-01', '05-01', '05-10', '09-16', '12-25')
    or (extract(isodow from d) = 1 and (
      (extract(month from d) = 2 and extract(day from d) <= 7)
      or (extract(month from d) in (3, 11) and extract(day from d) between 15 and 21)
    ));
$$;
revoke all on function public.is_interview_holiday(date) from public, anon, authenticated;

-- Monday to Friday, 9:00 to 13:00 every hour, 5 candidates per slot, next 14 days, at least one hour ahead.
create function public.interview_slots()
returns table (slot_date date, slot_time time, remaining integer)
language sql stable security definer set search_path = '' as $$
  with local_now as (select (now() at time zone 'America/Mexico_City') as value),
  candidates as (
    select g.d::date as slot_date, make_time(h.h, 0, 0) as slot_time
    from local_now,
      generate_series(local_now.value::date, local_now.value::date + 14, interval '1 day') as g (d),
      generate_series(9, 13) as h (h)
    where extract(isodow from g.d) between 1 and 5
      and not public.is_interview_holiday(g.d::date)
      and g.d::date + make_time(h.h, 0, 0) > local_now.value + interval '1 hour'
  )
  select c.slot_date, c.slot_time, (5 - count(a.id))::integer as remaining
  from candidates c
  left join public.interview_appointments a
    on a.slot_date = c.slot_date and a.slot_time = c.slot_time and a.status <> 'cancelled'
  group by c.slot_date, c.slot_time
  having count(a.id) < 5
  order by c.slot_date, c.slot_time;
$$;
revoke all on function public.interview_slots() from public, anon, authenticated;
grant execute on function public.interview_slots() to anon, authenticated;

create function public.book_interview(
  p_full_name text,
  p_phone text,
  p_vacancy_id text,
  p_slot_date date,
  p_slot_time time,
  p_privacy_accepted boolean
)
returns table (id uuid, vacancy_title text)
language plpgsql volatile security definer set search_path = '' as $$
#variable_conflict use_column
declare
  clean_name text := regexp_replace(btrim(coalesce(p_full_name, '')), '\s+', ' ', 'g');
  clean_phone text := right(regexp_replace(coalesce(p_phone, ''), '\D', '', 'g'), 10);
  chosen_title text := 'Por definir';
  local_today date := (now() at time zone 'America/Mexico_City')::date;
begin
  if p_privacy_accepted is not true
    or char_length(clean_name) not between 3 and 120 or clean_phone !~ '^[0-9]{10}$' then
    raise exception 'INTERVIEW_INVALID_DATA' using errcode = '22023';
  end if;
  if p_vacancy_id is not null then
    select v.title into chosen_title from public.vacancies v
    where v.id = p_vacancy_id and v.status = 'published' and v.deleted_at is null
      and v.deadline >= local_today;
    if not found then
      raise exception 'INTERVIEW_VACANCY_UNAVAILABLE' using errcode = '22023';
    end if;
  end if;
  -- Serialize per phone and per slot so concurrent requests cannot double-book or overfill a slot.
  perform pg_advisory_xact_lock(hashtext('interview-phone:' || clean_phone));
  perform pg_advisory_xact_lock(hashtext('interview:' || p_slot_date || ' ' || p_slot_time));
  if exists (
    select 1 from public.interview_appointments a
    where a.phone = clean_phone and a.status = 'scheduled' and a.slot_date >= local_today
  ) then
    raise exception 'INTERVIEW_ALREADY_BOOKED' using errcode = '23505';
  end if;
  if not exists (
    select 1 from public.interview_slots() s
    where s.slot_date = p_slot_date and s.slot_time = p_slot_time
  ) then
    raise exception 'INTERVIEW_SLOT_UNAVAILABLE' using errcode = '22023';
  end if;
  insert into public.interview_appointments as a
    (full_name, phone, vacancy_id, vacancy_title, slot_date, slot_time, privacy_accepted_at)
  values (clean_name, clean_phone, p_vacancy_id, chosen_title, p_slot_date, p_slot_time, now())
  returning a.id, a.vacancy_title into id, vacancy_title;
  return next;
end;
$$;
revoke all on function public.book_interview(text, text, text, date, time, boolean) from public, anon, authenticated;
grant execute on function public.book_interview(text, text, text, date, time, boolean) to anon, authenticated;

commit;

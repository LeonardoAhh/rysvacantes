-- Accent-insensitive public vacancy search RPC.
begin;

create or replace function public.normalize_vacancy_search(input text)
returns text
language sql
immutable
set search_path = ''
as $$
  select translate(
    lower(coalesce(input, '')),
    'áàâäãåéèêëíìîïóòôöõúùûüñç',
    'aaaaaaeeeeiiiiooooouuuunc'
  );
$$;

revoke all on function public.normalize_vacancy_search(text)
  from public, anon, authenticated;

create or replace function public.search_public_vacancies(
  search_query text default '',
  area_filter text default null,
  page_offset integer default 0,
  page_limit integer default 12
)
returns table (
  id text,
  version bigint,
  deleted_at timestamptz,
  title text,
  shift text,
  area text,
  location text,
  modality text,
  employment_type text,
  description text,
  education text,
  experience text,
  requirements text,
  work_schedule text,
  work_days text,
  rest_days text,
  salary text,
  salary_period text,
  benefits text,
  status text,
  deadline date,
  created_at timestamptz,
  total_count bigint
)
language sql
stable
security invoker
set search_path = ''
as $$
  with params as (
    select
      public.normalize_vacancy_search(btrim(coalesce(search_query, ''))) as term,
      nullif(btrim(coalesce(area_filter, '')), '') as area_name,
      greatest(0, coalesce(page_offset, 0)) as safe_offset,
      least(50, greatest(1, coalesce(page_limit, 12))) as safe_limit
  ),
  matched as (
    select
      v.id,
      v.version,
      v.deleted_at,
      v.title,
      v.shift,
      v.area,
      v.location,
      v.modality,
      v.employment_type,
      v.description,
      v.education,
      v.experience,
      v.requirements,
      v.work_schedule,
      v.work_days,
      v.rest_days,
      v.salary,
      v.salary_period,
      v.benefits,
      v.status,
      v.deadline,
      v.created_at,
      count(*) over () as total_count
    from public.vacancies as v
    cross join params as p
    where v.status = 'published'
      and v.deleted_at is null
      and v.deadline >= (now() at time zone 'America/Mexico_City')::date
      and (p.area_name is null or v.area = p.area_name)
      and (
        p.term = ''
        or public.normalize_vacancy_search(
          concat_ws(' ', v.title, v.shift, v.area, v.location, v.description)
        ) like '%' || p.term || '%'
      )
    order by v.created_at desc, v.id desc
    offset (select safe_offset from params)
    limit (select safe_limit from params)
  )
  select * from matched;
$$;

revoke all on function public.search_public_vacancies(text, text, integer, integer)
  from public, anon, authenticated;
grant execute on function public.search_public_vacancies(text, text, integer, integer)
  to anon, authenticated;

notify pgrst, 'reload schema';
commit;

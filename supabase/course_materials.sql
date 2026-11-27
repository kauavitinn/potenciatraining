-- Course content is populated separately so it does not enter the public repository.
create table if not exists public.course_materials (
  course_key text primary key,
  content jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.course_materials enable row level security;
revoke all on public.course_materials from anon, authenticated;
grant select on public.course_materials to authenticated;

drop policy if exists "Students read purchased course materials" on public.course_materials;
create policy "Students read purchased course materials"
  on public.course_materials for select to authenticated
  using (public.has_course_access(course_key));

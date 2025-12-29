-- =========================================================
-- Extensions
-- =========================================================
-- pgcrypto provides gen_random_uuid()
create extension if not exists pgcrypto;

-- =========================================================
-- Tables
-- =========================================================

create table if not exists public.companies (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null,
  name text not null,
  description text,
  status text not null default 'active'
    check (status in ('active', 'completed', 'on_hold')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint fk_projects_company
    foreign key (company_id)
    references public.companies (id)
    on delete cascade
);

create table if not exists public.material_requests (
  id uuid primary key default gen_random_uuid(),

  company_id uuid not null,
  project_id uuid,

  material_name text not null,
  quantity numeric not null check (quantity > 0),
  unit text not null,

  status text not null default 'pending'
    check (status in ('pending', 'approved', 'rejected', 'fulfilled')),

  priority text not null default 'medium'
    check (priority in ('low', 'medium', 'high', 'urgent')),

  requested_by uuid not null,
  requested_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  notes text,

  -- Foreign keys
  constraint fk_material_requests_company
    foreign key (company_id)
    references public.companies (id)
    on delete cascade,

  constraint fk_material_requests_project
    foreign key (project_id)
    references public.projects (id)
    on delete set null,

  constraint fk_material_requests_requested_by
    foreign key (requested_by)
    references auth.users (id)
    on delete restrict
);

-- =========================================================
-- Indexes (RLS-critical)
-- =========================================================
create index if not exists idx_material_requests_company_id
  on public.material_requests (company_id);

create index if not exists idx_material_requests_project_id
  on public.material_requests (project_id);

create index if not exists idx_material_requests_status
  on public.material_requests (status);

create index if not exists idx_material_requests_requested_by
  on public.material_requests (requested_by);

-- =========================================================
-- Helper Functions
-- =========================================================
create or replace function public.current_user_company_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select nullif(auth.jwt() -> 'user_metadata' ->> 'company_id', '')::uuid;
$$;

create or replace function public.get_user_by_id(p_user_id uuid)
returns table(
    id uuid,
    email text,
    user_metadata jsonb,
    created_at timestamptz
)
language sql
as $$
    select 
        u.id,
        u.email,
        u.user_metadata,
        u.created_at
    from auth.users u
    where u.id = p_user_id;
$$;
CREATE OR REPLACE FUNCTION get_material_requests(
    p_status text DEFAULT NULL,
    p_priority text DEFAULT NULL,
    p_project_id uuid DEFAULT NULL,
    p_search text DEFAULT NULL
)
RETURNS TABLE (
    company_id uuid,
    id uuid,
    material_name text,
    notes text,
    priority text,
    project_id uuid,
    project_name text,
    quantity numeric,
    requested_at timestamptz,
    requested_by uuid,
    requested_by_name text,
    status text,
    unit text
) 
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    RETURN QUERY
    SELECT
        mr.company_id,
        mr.id,
        mr.material_name,
        mr.notes,
        mr.priority,
        mr.project_id,
        p.name AS project_name,
        mr.quantity,
        mr.requested_at,
        mr.requested_by,
        u.raw_user_meta_data->>'full_name' AS requested_by_name,
        mr.status,
        mr.unit
    FROM material_requests AS mr
    LEFT JOIN auth.users AS u
        ON mr.requested_by = u.id
    LEFT JOIN projects AS p
        ON mr.project_id = p.id
    WHERE (p_status IS NULL OR p_status = 'all' OR mr.status = p_status)
      AND (p_priority IS NULL OR p_priority = 'all' OR mr.priority = p_priority)
      AND (p_project_id IS NULL OR p_project_id::text = 'all' OR mr.project_id = p_project_id)
      AND (p_search IS NULL OR mr.material_name ILIKE '%' || p_search || '%')
    ORDER BY mr.requested_at DESC;
END;
$$;
-- =========================================================
-- Updated At Trigger (Reusable)
-- =========================================================
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists set_companies_updated_at on public.companies;
create trigger set_companies_updated_at
before update on public.companies
for each row
execute function public.set_updated_at();

drop trigger if exists set_projects_updated_at on public.projects;
create trigger set_projects_updated_at
before update on public.projects
for each row
execute function public.set_updated_at();

-- =========================================================
-- Material Request Defaults Trigger
-- =========================================================
create or replace function public.set_material_request_defaults()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.requested_by is null then
    new.requested_by := auth.uid();
  end if;

  if new.company_id is null then
    new.company_id := public.current_user_company_id();
  end if;

  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists set_material_request_defaults_trigger
on public.material_requests;

create trigger set_material_request_defaults_trigger
before insert or update on public.material_requests
for each row
execute function public.set_material_request_defaults();

-- =========================================================
-- Material Request Company ↔ Project Consistency Trigger
-- =========================================================
create or replace function public.material_requests_project_company_check()
returns trigger
language plpgsql
as $$
declare
  project_company uuid;
begin
  if new.project_id is not null then
    select company_id into project_company
    from public.projects
    where id = new.project_id;

    if project_company is null then
      raise exception 'Project % does not exist', new.project_id;
    end if;

    if new.company_id <> project_company then
      raise exception 'Material request company_id (%) does not match project company_id (%)',
        new.company_id, project_company;
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists material_requests_project_company_trigger on public.material_requests;

create trigger material_requests_project_company_trigger
before insert or update on public.material_requests
for each row
execute function public.material_requests_project_company_check();

-- =========================================================
-- RLS
-- =========================================================
alter table public.material_requests
enable row level security;

drop policy if exists company_select_material_requests
  on public.material_requests;

create policy company_select_material_requests
on public.material_requests
for select
using (
  company_id = public.current_user_company_id()
);

drop policy if exists company_insert_material_requests
  on public.material_requests;

create policy company_insert_material_requests
on public.material_requests
for insert
with check (
  company_id = public.current_user_company_id()
  and requested_by = auth.uid()
);

drop policy if exists company_update_own_material_requests
  on public.material_requests;

create policy company_update_own_material_requests
on public.material_requests
for update
using (
  company_id = public.current_user_company_id()
  and requested_by = auth.uid()
)
with check (
  company_id = public.current_user_company_id()
  and requested_by = auth.uid()
);

drop policy if exists company_delete_own_material_requests
  on public.material_requests;

create policy company_delete_own_material_requests
on public.material_requests
for delete
using (
  company_id = public.current_user_company_id()
  and requested_by = auth.uid()
);


-- =========================================================
-- Seed Data
-- =========================================================

-- Companies
insert into public.companies (id, name)
values 
  ('11111111-1111-1111-1111-111111111111', 'Acme Corp')
on conflict (id) do nothing;

-- Projects
insert into public.projects (id, company_id, name, status)
values
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '11111111-1111-1111-1111-111111111111', 'Building Site A', 'active'),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', '11111111-1111-1111-1111-111111111111', 'Apartment A', 'active')
on conflict (id) do nothing;

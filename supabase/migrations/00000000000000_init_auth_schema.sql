-- ==============================================================
-- 1. Enable Extensions
-- ==============================================================
create extension if not exists "uuid-ossp";

-- ==============================================================
-- 2. Custom Types (Enums)
-- ==============================================================
DO $$ BEGIN
  create type public.global_role as enum ('super_admin', 'user');
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
  create type public.org_user_role as enum ('owner', 'admin', 'member', 'viewer');
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
  create type public.org_status as enum ('active', 'inactive', 'trial');
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
  create type public.invitation_status as enum ('active', 'invited', 'inactive');
EXCEPTION WHEN duplicate_object THEN null; END $$;

-- ==============================================================
-- 3. Tables
-- ==============================================================

-- Plans Table
create table if not exists public.plans (
  id uuid default uuid_generate_v4() primary key,
  name text not null,
  slug text not null unique,
  price numeric(10,2) default 0,
  description text,
  active boolean default true,
  created_at timestamp with time zone default now()
);

-- Features Table
create table if not exists public.features (
  id uuid default uuid_generate_v4() primary key,
  key text not null unique,
  name text not null,
  description text,
  category text,
  created_at timestamp with time zone default now()
);

-- Profiles Table (Linked to auth.users)
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade not null primary key,
  full_name text,
  email text,
  phone text,
  avatar_url text,
  global_role public.global_role default 'user'::public.global_role not null,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- Organizations Table
create table if not exists public.organizations (
  id uuid default uuid_generate_v4() primary key,
  name text not null,
  slug text not null unique,
  status public.org_status default 'trial'::public.org_status not null,
  plan_id uuid references public.plans(id),
  logo_url text,
  max_stores integer default 1,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- Organization Users (Many-to-Many with Roles)
create table if not exists public.organization_users (
  id uuid default uuid_generate_v4() primary key,
  organization_id uuid references public.organizations on delete cascade not null,
  user_id uuid references public.profiles on delete cascade not null,
  role public.org_user_role default 'member'::public.org_user_role not null,
  is_default boolean default false,
  status public.invitation_status default 'active'::public.invitation_status not null,
  created_at timestamp with time zone default now(),
  unique (organization_id, user_id)
);

-- Organization Features (Toggle features per org)
create table if not exists public.organization_features (
  id uuid default uuid_generate_v4() primary key,
  organization_id uuid references public.organizations on delete cascade not null,
  feature_id uuid references public.features on delete cascade not null,
  enabled boolean default true,
  unique (organization_id, feature_id)
);

-- ==============================================================
-- 4. RLS Functions & Policies
-- ==============================================================

alter table public.profiles enable row level security;
alter table public.organizations enable row level security;
alter table public.organization_users enable row level security;
alter table public.plans enable row level security;
alter table public.features enable row level security;
alter table public.organization_features enable row level security;

-- Utility Function for Super Admin
create or replace function public.is_super_admin()
returns boolean language sql security definer as $$
  select exists (select 1 from public.profiles where id = auth.uid() and global_role = 'super_admin');
$$;

-- PROFILES Policies
drop policy if exists "Profiles: self view" on public.profiles;
create policy "Profiles: self view" on public.profiles for select using (auth.uid() = id);
drop policy if exists "Profiles: self update" on public.profiles;
create policy "Profiles: self update" on public.profiles for update using (auth.uid() = id);
drop policy if exists "Profiles: super admin all" on public.profiles;
create policy "Profiles: super admin all" on public.profiles for all using (public.is_super_admin());

-- ORGANIZATIONS Policies
drop policy if exists "Orgs: member view" on public.organizations;
create policy "Orgs: member view" on public.organizations for select
using (exists (select 1 from public.organization_users where organization_id = id and user_id = auth.uid()));
drop policy if exists "Orgs: super admin all" on public.organizations;
create policy "Orgs: super admin all" on public.organizations for all using (public.is_super_admin());

-- ORGANIZATION USERS Policies
drop policy if exists "OrgUsers: member view" on public.organization_users;
create policy "OrgUsers: member view" on public.organization_users for select
using (organization_id in (select organization_id from public.organization_users where user_id = auth.uid()));
drop policy if exists "OrgUsers: super admin all" on public.organization_users;
create policy "OrgUsers: super admin all" on public.organization_users for all using (public.is_super_admin());

-- PLANS & FEATURES Policies
drop policy if exists "Public view plans" on public.plans;
create policy "Public view plans" on public.plans for select using (true);
drop policy if exists "Public view features" on public.features;
create policy "Public view features" on public.features for select using (true);
drop policy if exists "Super admin manage plans" on public.plans;
create policy "Super admin manage plans" on public.plans for all using (public.is_super_admin());
drop policy if exists "Super admin manage features" on public.features;
create policy "Super admin manage features" on public.features for all using (public.is_super_admin());

-- ORGANIZATION FEATURES Policies
drop policy if exists "OrgFeatures: member view" on public.organization_features;
create policy "OrgFeatures: member view" on public.organization_features for select
using (organization_id in (select organization_id from public.organization_users where user_id = auth.uid()));
drop policy if exists "OrgFeatures: super admin all" on public.organization_features;
create policy "OrgFeatures: super admin all" on public.organization_features for all using (public.is_super_admin());

-- ==============================================================
-- 5. Triggers
-- ==============================================================

-- Auto update profiles on new user
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into public.profiles (id, full_name, email, global_role)
  values (new.id, new.raw_user_meta_data->>'full_name', new.email, 'user');
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ==============================================================
-- 6. Initial Seed (Super Admin Setup)
-- ==============================================================
-- IMPORTANTE: Para se dar acesso de super admin, rode:
-- update public.profiles set global_role = 'super_admin' where email = 'seu-email@exemplo.com';
-- Organization Features (Join Table)
create table if not exists public.organization_features (
  organization_id uuid references public.organizations(id) on delete cascade,
  feature_id uuid references public.features(id) on delete cascade,
  enabled boolean default true,
  created_at timestamp with time zone default now(),
  primary key (organization_id, feature_id)
);

-- RLS for Organization Features
alter table public.organization_features enable row level security;

create policy "Super admins can manage organization features"
  on public.organization_features for all
  using ( public.is_super_admin() );

create policy "Users can view their organization features"
  on public.organization_features for select
  using ( 
    organization_id in (
      select organization_id from public.organization_users 
      where user_id = auth.uid()
    )
  );

-- Seed some features if they don't exist
insert into public.features (key, name, description, category)
values 
  ('advanced_dashboard', 'Dashboard Avançado', 'Métricas e KPIs avançados', 'analytics'),
  ('ai_insights', 'Insights Inteligentes', 'Sugestões automáticas baseadas em IA', 'ai'),
  ('competitor_analysis', 'Análise de Concorrência', 'Compare com concorrentes', 'analytics'),
  ('multi_stores', 'Multi-lojas', 'Gerenciar múltiplas lojas', 'management'),
  ('custom_reports', 'Relatórios Personalizados', 'Gerador de relatórios', 'reporting')
on conflict (key) do nothing;

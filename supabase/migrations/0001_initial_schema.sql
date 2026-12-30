-- CODECIS Immobilier — Migration SQL initiale (Supabase / PostgreSQL)
-- Applique le contrôle d'accès par rôles (RBAC) et Row Level Security (RLS).

create extension if not exists "pgcrypto";

-- Rôles & profils
create table if not exists roles (
  id text primary key,
  label text not null
);

insert into roles (id, label) values
  ('super_admin', 'Super administrateur'),
  ('admin', 'Administrateur'),
  ('agent', 'Agent immobilier'),
  ('editeur', 'Éditeur')
on conflict (id) do nothing;

create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text,
  role_id text not null references roles(id) default 'agent',
  created_at timestamptz not null default now()
);

-- Référentiels géographiques & agences
create table if not exists cities (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique
);

create table if not exists neighborhoods (
  id uuid primary key default gen_random_uuid(),
  city_id uuid not null references cities(id) on delete cascade,
  name text not null,
  unique (city_id, name)
);

create table if not exists agencies (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  city_id uuid references cities(id),
  address text not null,
  phones text[] default '{}',
  email text,
  hours text
);

-- Catégories & biens
create table if not exists property_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique
);

create table if not exists properties (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,
  slug text not null unique,
  title text not null,
  description text not null default '',
  transaction_type text not null check (transaction_type in ('vente', 'location')),
  category_id uuid references property_categories(id),
  price numeric(14, 0) not null check (price >= 0),
  currency text not null default 'FCFA',
  billing_period text not null default 'total' check (billing_period in ('total', 'a_confirmer', 'mois', 'nuit')),
  city_id uuid references cities(id),
  neighborhood_id uuid references neighborhoods(id),
  address text,
  latitude double precision,
  longitude double precision,
  surface numeric(10, 2),
  bedrooms integer,
  bathrooms integer,
  rooms integer,
  furnished boolean,
  status text not null default 'brouillon' check (status in ('brouillon', 'disponible', 'reserve', 'loue', 'vendu', 'archive')),
  featured boolean not null default false,
  verification_note text,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_properties_status on properties(status);
create index if not exists idx_properties_tx on properties(transaction_type);
create index if not exists idx_properties_price on properties(price);

create table if not exists property_images (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references properties(id) on delete cascade,
  url text not null,
  alt text,
  is_illustration boolean not null default false,
  sort_order integer not null default 0
);

create table if not exists property_features (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references properties(id) on delete cascade,
  label text not null
);

create table if not exists property_translations (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references properties(id) on delete cascade,
  locale text not null check (locale in ('fr', 'en', 'es')),
  title text not null,
  description text not null,
  unique (property_id, locale)
);

-- CRM : prospects, visites, soumissions, messages
create table if not exists leads (
  id uuid primary key default gen_random_uuid(),
  type text not null,
  full_name text not null,
  phone text not null,
  email text,
  property_id uuid references properties(id) on delete set null,
  source text not null default 'Site internet',
  utm_source text,
  status text not null default 'nouveau' check (status in ('nouveau', 'contacte', 'qualifie', 'clos')),
  assigned_to uuid references profiles(id),
  message text,
  created_at timestamptz not null default now()
);

create table if not exists owner_submissions (
  id uuid primary key default gen_random_uuid(),
  project_type text not null check (project_type in ('vendre', 'louer', 'gerer', 'estimer')),
  category text not null,
  city text not null,
  neighborhood text not null,
  address text,
  surface text,
  rooms text,
  desired_price text,
  description text not null,
  full_name text not null,
  phone text not null,
  whatsapp text,
  email text,
  preferred_contact text not null default 'whatsapp',
  status text not null default 'en_attente' check (status in ('en_attente', 'en_revue', 'valide', 'refuse')),
  created_at timestamptz not null default now()
);

create table if not exists articles (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  category text not null,
  excerpt text,
  body text not null,
  status text not null default 'a_valider' check (status in ('brouillon', 'a_valider', 'publie')),
  published_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references profiles(id),
  action text not null,
  entity text not null,
  entity_id text,
  created_at timestamptz not null default now()
);

-- RLS Policies
alter table properties enable row level security;
alter table leads enable row level security;
alter table owner_submissions enable row level security;
alter table articles enable row level security;
alter table audit_logs enable row level security;

-- Helper : vérifie si l'utilisateur authentifié possède un rôle staff
create or replace function public.is_staff()
returns boolean language sql stable security definer as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role_id in ('super_admin', 'admin', 'agent', 'editeur')
  );
$$;

-- Lecture publique uniquement sur les biens publiés autorisés
create policy "Public read published properties" on properties
  for select using (status in ('disponible', 'reserve', 'loue', 'vendu'));

create policy "Staff manage properties" on properties
  for all using (public.is_staff()) with check (public.is_staff());

-- Leads & soumissions : insertion anonyme autorisée, lecture réservée au staff
create policy "Public insert leads" on leads for insert with check (true);
create policy "Staff read leads" on leads for select using (public.is_staff());
create policy "Staff update leads" on leads for update using (public.is_staff());

create policy "Public insert submissions" on owner_submissions for insert with check (true);
create policy "Staff manage submissions" on owner_submissions for all using (public.is_staff());

create policy "Public read published articles" on articles for select using (status = 'publie');
create policy "Staff manage articles" on articles for all using (public.is_staff());

create policy "Staff read audit logs" on audit_logs for select using (public.is_staff());

-- Rendez-vous de visite (physique ou virtuelle)
create table if not exists appointments (
  id uuid primary key default gen_random_uuid(),
  booking_code text not null unique,
  visit_mode text not null check (visit_mode in ('physique', 'virtuelle')),
  virtual_platform text check (virtual_platform in ('whatsapp_video', 'google_meet', 'zoom')),
  property_id uuid references properties(id) on delete set null,
  property_ref text,
  property_title text,
  agency_city text not null,
  visit_date date not null,
  time_slot text not null,
  full_name text not null,
  phone text not null,
  email text,
  notes text,
  status text not null default 'en_attente' check (status in ('en_attente', 'confirme', 'replanifie', 'effectue', 'annule')),
  assigned_to uuid references profiles(id),
  created_at timestamptz not null default now()
);

create index if not exists idx_appointments_date_city on appointments(visit_date, agency_city);
create unique index if not exists idx_appointments_unique_active_slot
  on appointments(visit_date, time_slot, agency_city, coalesce(property_ref, ''))
  where status <> 'annule';

alter table appointments enable row level security;

create policy "Public insert appointments" on appointments for insert with check (true);
create policy "Staff read appointments" on appointments for select using (public.is_staff());
create policy "Staff update appointments" on appointments for update using (public.is_staff());


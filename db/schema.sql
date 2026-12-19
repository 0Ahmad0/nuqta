-- Nuqta content schema, PostgreSQL 13+ (Supabase, Neon, plain Postgres).
-- Mirrors src/content.config.ts field for field: the site reads JSON today and can read
-- these tables tomorrow by swapping the collection loaders. Nothing else changes.
--
-- Choices:
--  * uuid PKs (gen_random_uuid) for rows that may be created from more than one place;
--    every public row also has a unique `slug`, which is the id the site uses in URLs.
--  * Paragraph and bullet lists are text[]: always read whole, never queried by element.
--  * Links and technologies are rows, not JSON: they are filtered and reused.
--  * Read access is public only for published rows (RLS). Writes need the service role.

-- gen_random_uuid() is built into PostgreSQL 13+, no extension needed.

create or replace function touch_updated_at() returns trigger language plpgsql as $$
begin new.updated_at := now(); return new; end $$;

-- Team ---------------------------------------------------------------------
create table team_members (
  id           uuid primary key default gen_random_uuid(),
  slug         text not null unique check (slug ~ '^[a-z0-9-]+$'),
  name         text not null check (length(name) between 1 and 80),
  initials     text not null check (length(initials) between 1 and 2),
  role         text not null,
  country      text,
  whatsapp     text not null check (whatsapp ~ '^\+[1-9][0-9]{7,14}$'), -- E.164
  picker_note  text not null,
  sort_order   smallint not null default 0,
  is_active    boolean not null default true,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create table team_member_links (
  id         uuid primary key default gen_random_uuid(),
  member_id  uuid not null references team_members (id) on delete cascade,
  label      text not null,
  href       text not null check (href ~ '^https://'),
  sort_order smallint not null default 0
);
create index team_member_links_member_idx on team_member_links (member_id, sort_order);

-- Services -----------------------------------------------------------------
create type service_kind as enum ('plan', 'review', 'build', 'follow');

create table services (
  id           uuid primary key default gen_random_uuid(),
  slug         text not null unique check (slug ~ '^[a-z0-9-]+$'),
  kind         service_kind not null,
  title        text not null,
  summary      text not null check (length(summary) <= 220),
  outcome      text not null check (length(outcome) <= 120),
  sort_order   smallint not null default 0,
  is_published boolean not null default true,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index services_published_idx on services (sort_order) where is_published;

-- Projects -----------------------------------------------------------------
create type project_category as enum ('web', 'mobile', 'bot');

create table projects (
  id           uuid primary key default gen_random_uuid(),
  slug         text not null unique check (slug ~ '^[a-z0-9-]+$'),
  title        text not null,
  category     project_category not null,
  summary      text not null check (length(summary) <= 110),
  body         text[] not null check (cardinality(body) >= 1),
  features     text[] not null default '{}',
  cover_src    text not null,
  cover_alt    text not null,
  is_featured  boolean not null default false,
  sort_order   smallint not null default 0,
  published_at timestamptz,             -- null = draft
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index projects_published_idx on projects (sort_order) where published_at is not null;
create index projects_category_idx on projects (category, sort_order) where published_at is not null;

create table technologies (
  id   uuid primary key default gen_random_uuid(),
  name text not null unique              -- "Flutter", "Next.js": display form is the key
);

create table project_technologies (
  project_id    uuid not null references projects (id) on delete cascade,
  technology_id uuid not null references technologies (id) on delete restrict,
  sort_order    smallint not null default 0,
  primary key (project_id, technology_id)
);
create index project_technologies_tech_idx on project_technologies (technology_id);

create table project_links (
  id         uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects (id) on delete cascade,
  label      text not null,
  href       text not null check (href ~ '^https://'),
  sort_order smallint not null default 0
);
create index project_links_project_idx on project_links (project_id, sort_order);

-- Testimonials -------------------------------------------------------------
create table testimonials (
  id           uuid primary key default gen_random_uuid(),
  slug         text not null unique check (slug ~ '^[a-z0-9-]+$'),
  author       text not null,
  role         text not null,
  country      text not null,
  quote        text not null,             -- verbatim, never edited
  highlights   text[] not null default '{}',
  project_id   uuid references projects (id) on delete set null,
  source_url   text,                      -- where the review was first given
  consent_at   timestamptz,               -- when the author agreed to publication
  is_featured  boolean not null default false,
  is_published boolean not null default true,
  sort_order   smallint not null default 0,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index testimonials_published_idx on testimonials (sort_order) where is_published;
create index testimonials_project_idx on testimonials (project_id);
create unique index testimonials_one_featured on testimonials (is_featured) where is_featured;

-- FAQ ----------------------------------------------------------------------
create table faqs (
  id           uuid primary key default gen_random_uuid(),
  slug         text not null unique check (slug ~ '^[a-z0-9-]+$'),
  question     text not null,
  answer       text not null,
  sort_order   smallint not null default 0,
  is_published boolean not null default true,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

-- updated_at triggers ------------------------------------------------------
do $$ declare t text; begin
  foreach t in array array['team_members', 'services', 'projects', 'testimonials', 'faqs'] loop
    execute format('create trigger %I_touch before update on %I for each row execute function touch_updated_at()', t, t);
  end loop;
end $$;

-- Public read, published rows only -----------------------------------------
-- On Supabase the anon role is `anon`; on plain Postgres grant to your read-only role instead.
alter table team_members        enable row level security;
alter table team_member_links   enable row level security;
alter table services            enable row level security;
alter table projects            enable row level security;
alter table technologies        enable row level security;
alter table project_technologies enable row level security;
alter table project_links       enable row level security;
alter table testimonials        enable row level security;
alter table faqs                enable row level security;

create policy read_active    on team_members         for select using (is_active);
create policy read_all       on team_member_links    for select using (exists (select 1 from team_members m where m.id = member_id and m.is_active));
create policy read_published on services             for select using (is_published);
create policy read_published on projects             for select using (published_at is not null);
create policy read_all       on technologies         for select using (true);
create policy read_published on project_technologies for select using (exists (select 1 from projects p where p.id = project_id and p.published_at is not null));
create policy read_published on project_links        for select using (exists (select 1 from projects p where p.id = project_id and p.published_at is not null));
create policy read_published on testimonials         for select using (is_published);
create policy read_published on faqs                 for select using (is_published);

-- Deferred until requests stop going through WhatsApp:
--   inquiries(id, service_id, status, created_at, delete_after) with no free text in logs.

-- Enable UUID generation
create extension if not exists "pgcrypto";

-- users: mirrors the Privy identity for relations/RLS
create table users (
  id uuid primary key,                 -- matches Privy user ID
  email text not null,
  name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table organizations (
  id uuid primary key default gen_random_uuid(),
  hf_org_uuid text,                    -- Hash Factory's org UUID, set on first HF account link
  owner_user_id uuid not null references users(id),
  created_at timestamptz not null default now()
);

create table projects (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references organizations(id),
  user_id uuid not null references users(id),
  title text not null,
  description text,
  field_of_study text,
  status text not null default 'local'
    check (status in ('local', 'pending_submit', 'anchored', 'verified')),
  public boolean not null default false,
  public_slug text unique,
  created_at timestamptz not null default now()
);

-- anchor_events: append-only, drives the Trust Timeline
create table anchor_events (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects(id),
  org_id uuid not null references organizations(id),
  material_kind text not null check (material_kind in ('file', 'text', 'json')),
  object_key text,
  program text,
  version_label text,
  receipt_id text,
  merkle_root text,
  bundle_digest text,
  evidence_pointer text,
  display_name text,
  anchor_status text not null default 'local_only'
    check (anchor_status in ('local_only', 'pending_submit', 'submitted', 'failed')),
  certificate_issued boolean not null default false,
  raw_receipt jsonb,
  raw_bundle jsonb,
  created_at timestamptz not null default now()
);

create table verifications (
  id uuid primary key default gen_random_uuid(),
  anchor_event_id uuid references anchor_events(id),   -- nullable: public verifications may not reference a stored event
  result text not null check (result in ('match', 'mismatch')),
  verified_by_ip text,
  created_at timestamptz not null default now()
);

-- Indexes to support the Trust Timeline query and lookups
create index idx_anchor_events_org_created on anchor_events (org_id, created_at desc);
create index idx_anchor_events_project on anchor_events (project_id);
create index idx_projects_org on projects (org_id);
create index idx_projects_public_slug on projects (public_slug) where public = true;

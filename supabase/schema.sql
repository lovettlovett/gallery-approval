-- Run this in your Supabase SQL editor (Database > SQL Editor > New Query)

-- Projects table: one row per customer gallery wall proposal
create table projects (
  id uuid primary key default gen_random_uuid(),
  token text unique not null default substr(md5(random()::text), 1, 12),
  customer_name text not null,
  customer_email text not null,
  design1_name text not null default 'Design 1',
  design1_image_url text not null,
  design2_name text not null default 'Design 2',
  design2_image_url text not null,
  status text not null default 'pending' check (status in ('pending', 'submitted')),
  created_at timestamptz default now()
);

-- Submissions table: one row per customer response
create table submissions (
  id uuid primary key default gen_random_uuid(),
  project_id uuid references projects(id) on delete cascade,
  approved_design int check (approved_design in (1, 2)),
  feedback_design1 text default '',
  feedback_design2 text default '',
  frame_notes jsonb default '[]',
  submitted_at timestamptz default now()
);

-- Allow public read on projects (needed for customer approval page)
alter table projects enable row level security;
create policy "Public can read projects by token"
  on projects for select
  using (true);

-- Allow public insert on submissions
alter table submissions enable row level security;
create policy "Public can insert submissions"
  on submissions for insert
  with check (true);

-- Storage bucket for design images
insert into storage.buckets (id, name, public)
values ('designs', 'designs', true);

create policy "Public can read design images"
  on storage.objects for select
  using (bucket_id = 'designs');

create policy "Authenticated users can upload design images"
  on storage.objects for insert
  with check (bucket_id = 'designs');

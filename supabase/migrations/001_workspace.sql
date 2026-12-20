
-- OC Studio private workspace database

create table if not exists public.workspaces (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  workspace_data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (owner_id)
);

-- Enable row-level security
alter table public.workspaces enable row level security;

-- Each user can only access their own workspace
create policy "Owners can view their workspace"
on public.workspaces
for select
to authenticated
using (auth.uid() = owner_id);

create policy "Owners can create their workspace"
on public.workspaces
for insert
to authenticated
with check (auth.uid() = owner_id);

create policy "Owners can update their workspace"
on public.workspaces
for update
to authenticated
using (auth.uid() = owner_id)
with check (auth.uid() = owner_id);

create policy "Owners can delete their workspace"
on public.workspaces
for delete
to authenticated
using (auth.uid() = owner_id);

-- Automatically update the modification date
create or replace function public.update_workspace_timestamp()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger update_workspace_timestamp
before update on public.workspaces
for each row
execute function public.update_workspace_timestamp();

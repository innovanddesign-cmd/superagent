-- NEXUS SuperAgent Schema
-- Module 1: Authentication + RLS

-- Enable RLS on existing tables
alter table agent_outputs enable row level security;
alter table memories enable row level security;
alter table projects enable row level security;

-- Add user_id to tables
alter table agent_outputs add column if not exists user_id uuid references auth.users(id);
alter table memories add column if not exists user_id uuid references auth.users(id);
alter table projects add column if not exists user_id uuid references auth.users(id);

-- RLS policies for agent_outputs
create policy "own_data_agent_outputs_select"
on agent_outputs for select
using (auth.uid() = user_id);

create policy "own_data_agent_outputs_insert"
on agent_outputs for insert
with check (auth.uid() = user_id);

create policy "own_data_agent_outputs_update"
on agent_outputs for update
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "own_data_agent_outputs_delete"
on agent_outputs for delete
using (auth.uid() = user_id);

-- RLS policies for memories
create policy "own_data_memories_select"
on memories for select
using (auth.uid() = user_id);

create policy "own_data_memories_insert"
on memories for insert
with check (auth.uid() = user_id);

create policy "own_data_memories_update"
on memories for update
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "own_data_memories_delete"
on memories for delete
using (auth.uid() = user_id);

-- RLS policies for projects
create policy "own_data_projects_select"
on projects for select
using (auth.uid() = user_id);

create policy "own_data_projects_insert"
on projects for insert
with check (auth.uid() = user_id);

create policy "own_data_projects_update"
on projects for update
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "own_data_projects_delete"
on projects for delete
using (auth.uid() = user_id);

-- Optional: create chat_sessions and scheduled_tasks tables for future modules
create table if not exists chat_sessions (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id),
  messages jsonb not null default '[]',
  title text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists scheduled_tasks (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id),
  name text not null,
  agent_id text not null,
  cron_expression text not null,
  cron_human text,
  auto_task text not null,
  enabled boolean default true,
  last_run timestamptz,
  last_output text,
  created_at timestamptz default now()
);

alter table chat_sessions enable row level security;
alter table scheduled_tasks enable row level security;

create policy "own_data_chat_sessions_select"
on chat_sessions for select
using (auth.uid() = user_id);

create policy "own_data_chat_sessions_insert"
on chat_sessions for insert
with check (auth.uid() = user_id);

create policy "own_data_chat_sessions_update"
on chat_sessions for update
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "own_data_chat_sessions_delete"
on chat_sessions for delete
using (auth.uid() = user_id);

create policy "own_data_scheduled_tasks_select"
on scheduled_tasks for select
using (auth.uid() = user_id);

create policy "own_data_scheduled_tasks_insert"
on scheduled_tasks for insert
with check (auth.uid() = user_id);

create policy "own_data_scheduled_tasks_update"
on scheduled_tasks for update
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "own_data_scheduled_tasks_delete"
on scheduled_tasks for delete
using (auth.uid() = user_id);
-- Run this once in Supabase: Dashboard > SQL Editor > New query > paste > Run
-- Creates the messages table with the same fields as the MongoDB schema.

create table if not exists public.messages (
  id      uuid primary key default gen_random_uuid(),
  room    text not null default 'general',
  sender  text not null check (length(trim(sender)) between 1 and 30),
  text    text not null check (length(trim(text)) between 1 and 500),
  sent_at timestamptz not null default now()
);

-- Fast lookup of a room's history in time order
create index if not exists messages_room_sent_at_idx on public.messages (room, sent_at);

-- Keep the table private: only the backend (secret key) can read or write it
alter table public.messages enable row level security;

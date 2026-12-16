create table if not exists desk_session (
  token text primary key,
  created_at timestamptz not null default now()
);
create index if not exists desk_session_created_at on desk_session (created_at);

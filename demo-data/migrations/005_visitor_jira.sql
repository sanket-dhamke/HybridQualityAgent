create table if not exists visitor_jira (
  visitor_id text primary key,
  site text not null,
  email text not null,
  token text not null,
  project_key text not null default 'MER',
  updated_at timestamptz not null default now()
);
create index if not exists visitor_jira_updated_at on visitor_jira (updated_at);

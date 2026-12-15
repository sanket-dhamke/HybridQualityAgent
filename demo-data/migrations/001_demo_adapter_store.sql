create table if not exists demo_adapter_store (
  adapter text primary key,
  records jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

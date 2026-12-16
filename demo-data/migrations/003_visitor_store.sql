drop table if exists demo_adapter_store;
create table demo_adapter_store (
  visitor_id text not null,
  adapter text not null,
  records jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now(),
  primary key (visitor_id, adapter)
);
create index if not exists demo_adapter_store_updated_at on demo_adapter_store (updated_at);

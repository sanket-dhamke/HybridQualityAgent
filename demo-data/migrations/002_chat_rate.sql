create table if not exists chat_rate (
  rate_key text primary key,
  window_start timestamptz not null,
  hits integer not null
);

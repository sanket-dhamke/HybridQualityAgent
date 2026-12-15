create table if not exists demo_overlay (
  id integer primary key check (id = 1),
  tickets jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);
insert into demo_overlay (id, tickets)
values (1, '[]'::jsonb)
on conflict (id) do nothing;

create table if not exists visitor_salesforce (
  visitor_id text primary key,
  username text not null,
  password text not null,
  token text not null,
  login_host text not null default 'login.salesforce.com',
  updated_at timestamptz not null default now()
);
create index if not exists visitor_salesforce_updated_at on visitor_salesforce (updated_at);

create table if not exists visitor_salesforce_cases (
  visitor_id text not null,
  demo_index integer not null,
  case_id text not null,
  case_number text not null default '',
  updated_at timestamptz not null default now(),
  primary key (visitor_id, demo_index)
);
create index if not exists visitor_salesforce_cases_visitor on visitor_salesforce_cases (visitor_id);

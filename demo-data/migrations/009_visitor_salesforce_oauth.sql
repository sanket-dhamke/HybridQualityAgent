create table if not exists visitor_salesforce_oauth (
  visitor_id text primary key,
  login_host text not null,
  client_id text not null,
  client_secret text not null,
  updated_at timestamptz not null default now()
);

-- Discards every stored SOAP password and security token. The empty table stays so
-- the previous release keeps answering while a deploy is in progress.
truncate table visitor_salesforce;

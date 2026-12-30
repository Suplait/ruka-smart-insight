-- One row for each CSV of /precios-mayoristas that somebody took: who, which file and where the visit came from.
-- Apart from public.leads on purpose: a new lead there starts calls, CRM tasks and conversions.
create table public.price_downloads (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  email text not null check (email = lower(email) and char_length(email) between 6 and 254),
  file text not null check (file ~ '^(mercado/)?[a-z0-9-]{1,60}$'),
  page text not null check (page ~ '^/precios-mayoristas[a-z0-9/-]{0,130}$'),
  utm_source text check (char_length(utm_source) <= 100),
  utm_medium text check (char_length(utm_medium) <= 100),
  utm_campaign text check (char_length(utm_campaign) <= 100),
  -- When its owner asked for no more messages. It stays, so a later download does not bring the address back.
  stopped_at timestamptz
);
create index price_downloads_email on public.price_downloads(email, created_at);
alter table public.price_downloads enable row level security;
revoke all on public.price_downloads from public, anon, authenticated;
grant all on public.price_downloads to service_role;
comment on table public.price_downloads is 'Addresses left to download wholesale prices, with consent to be written by Ruka. Delete every row of an address when its owner asks.';

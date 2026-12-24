-- GreenPrint database. Plain Postgres, so it runs on Neon, Supabase, Railway or any server.
-- No names, emails, phone numbers or IP addresses of the public are stored anywhere in here.

create table responses (
  id              uuid primary key default gen_random_uuid(),
  -- SHA-256 of a random key only the person's own device holds. It lets them change or delete what they shared.
  key_hash        text not null unique,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  consent_version text not null,
  factors_version text not null,
  source          text,

  -- Who, in broad groups only
  state           text not null,
  area            text check (area in ('city','town','village')),
  age_range       text,
  gender          text,
  household_size  smallint not null check (household_size between 1 and 12),
  home_type       text not null,

  -- What they told us
  cook_main text not null, cook_side jsonb not null default '[]', cook_refill text, cook_size text,
  travel_mode text not null, car_fuel text, car_share text, daily_distance text, interstate text not null, flights text not null, flight_to text,
  meat text not null, food_origin text not null, eating_out text not null, clothes text not null, devices text not null,
  grid_hours text not null, cooling text not null, generator text not null, generator_fuel text, solar text not null, waste text not null,

  -- What we worked out, on the server, from the answers above
  kg_total integer not null check (kg_total >= 0),
  kg_power integer not null, kg_transport integer not null, kg_cooking integer not null,
  kg_food integer not null, kg_goods integer not null, kg_waste integer not null,
  solid_fuel boolean not null,
  -- Litres a year for the whole home, and for the whole car.
  generator_litres integer not null, car_litres integer not null,
  lines jsonb not null
);
create index responses_state on responses (state);
create index responses_created on responses (created_at);

create table promises (
  response_id uuid not null references responses (id) on delete cascade,
  action_id   text not null,
  category    text not null,
  kg_saved    integer not null,
  created_at  timestamptz not null default now(),
  -- How it went at the 30-day check-in. Empty until they come back.
  kept        text check (kept in ('yes','partly','no')),
  checked_at  timestamptz,
  primary key (response_id, action_id)
);
create index promises_action on promises (action_id);

-- One row per visit, holding only how far it got. Not linked to anyone's answers.
create table visits (
  id         uuid primary key,
  started_at timestamptz not null default now(),
  furthest   smallint not null,
  returning_visit boolean not null default false,
  source     text
);
create index visits_started on visits (started_at);

create table staff (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  name text not null,
  password_hash text not null,
  role text not null check (role in ('admin','analyst','partner')),
  active boolean not null default true,
  created_at timestamptz not null default now()
);
create table sessions (
  token_hash text primary key,
  staff_id uuid not null references staff (id) on delete cascade,
  expires_at timestamptz not null
);
create table audit_log (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  staff_id uuid references staff (id) on delete set null,
  action text not null,
  detail text
);
create table rate_hits (key text not null, bucket bigint not null, hits integer not null default 1, at timestamptz not null default now(), primary key (key, bucket));

-- Monthly totals from CleanSweep. Totals only: no reporter, photo, address or map point.
create table cleansweep_stats (
  state text not null,
  month date not null,
  issue_type text not null,
  reports integer not null,
  resolved integer not null,
  volunteers integer not null,
  synced_at timestamptz not null default now(),
  primary key (state, month, issue_type)
);

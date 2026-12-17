// Runs once on an empty database, then is skipped (see db.js). RLS is on with no policies,
// so hosts that expose tables over REST (Supabase) give the public nothing.
export const SCHEMA = `
create table users (
  id uuid primary key default gen_random_uuid(),
  email text not null unique check (email = lower(email)),
  pw_hash text not null,
  role text not null default 'student' check (role in ('student','admin')),
  status text not null default 'active' check (status in ('active','suspended')),
  name text not null,
  uni text,
  nat text,
  marketing boolean not null default false,
  terms_agreed_at timestamptz,
  prefs jsonb,
  profile jsonb,
  created_at timestamptz not null default now()
);

create table sessions (
  token_hash text primary key,
  user_id uuid not null references users(id) on delete cascade,
  kind text not null check (kind in ('app','admin')),
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);
create index sessions_user on sessions(user_id);

create table pending_signups (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  code_hash text not null,
  data jsonb not null,
  attempts int not null default 0,
  expires_at timestamptz not null
);

create table password_resets (
  token_hash text primary key,
  user_id uuid not null references users(id) on delete cascade,
  expires_at timestamptz not null
);

create table rate_limits (
  key text primary key,
  count int not null,
  resets_at timestamptz not null
);

create table programs (
  id text primary key,
  title text not null,
  type text not null,
  area text not null,
  day int not null default 0 check (day between 0 and 6),
  slots text[] not null,
  dur text not null default '',
  price int not null check (price >= 0),
  host text not null default '',
  english boolean not null default true,
  beginner boolean not null default true,
  buddy_deal boolean not null default false,
  hidden boolean not null default false,
  custom boolean not null default false,
  sort serial
);

create table bookings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) on delete set null,
  program_id text not null references programs(id),
  program_title text not null,
  area text not null,
  slot text not null,
  when_label text not null,
  amount int not null check (amount >= 0),
  first_trial boolean not null,
  buddy boolean not null,
  method text not null check (method in ('card','apple','kakao')),
  status text not null default 'confirmed' check (status in ('confirmed','attended','cancelled','refunded')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index bookings_one_active on bookings(user_id, program_id) where status in ('confirmed','attended');
create index bookings_created on bookings(created_at desc);

alter table users enable row level security;
alter table sessions enable row level security;
alter table pending_signups enable row level security;
alter table password_resets enable row level security;
alter table rate_limits enable row level security;
alter table programs enable row level security;
alter table bookings enable row level security;
`;

// Changes after the first release. Each runs once per database, in order; add new ones at the end.
export const MIGRATIONS = [
  ['remove-demo-programs', `
    alter table bookings alter column program_id drop not null;
    alter table bookings drop constraint bookings_program_id_fkey;
    alter table bookings add constraint bookings_program_id_fkey foreign key (program_id) references programs(id) on delete set null;
    update bookings set status = 'cancelled', updated_at = now()
      where status in ('confirmed','attended') and program_id in (select id from programs where not custom);
    delete from programs where not custom;
  `],
  // Class date in Seoul, as YYYY-MM-DD. Null = not set yet: listed, but not bookable. Replaces programs.day, which is no longer read.
  ['program-date', `alter table programs add column on_date text check (on_date ~ '^\\d{4}-\\d{2}-\\d{2}$')`]
];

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

// id, title, type, area, day, slots, dur, price, host, english, beginner, buddyDeal.
// Same 12 programs as P0 in app.html, which also holds their photos and long descriptions.
export const PROGRAMS = [
  ['p1', 'Sunset Beach Yoga', 'Yoga', 'Banpo', 0, ['16:00', '17:30'], '60 min', 25000, 'Jiwoo', true, true, true],
  ['p2', 'Morning Run & Coffee', 'Run', 'Seongsu', 1, ['08:00'], '5 km', 25000, 'Daniel', true, true, false],
  ['p3', 'Mindful Meditation Night', 'Meditate', 'Hongdae', 4, ['19:30'], '75 min', 25000, 'Sora', true, true, true],
  ['p4', 'Pilates Reformer Intro', 'Pilates', 'Yeonnam', 6, ['19:00', '20:00'], '50 min', 25000, 'Minji', false, true, false],
  ['p5', 'Bukhansan Sunrise Hike', 'Hike', 'Bukhansan', 0, ['06:00'], '3 h', 25000, 'Chris', true, false, false],
  ['p6', 'Jjimjilbang & Massage Guide', 'Massage', 'Jamsil', 1, ['15:00'], '2 h', 25000, 'Hana', true, true, true],
  ['p7', 'Beginner Vinyasa Flow', 'Yoga', 'Yeonnam', 2, ['19:00'], '60 min', 25000, 'Emma', true, true, true],
  ['p8', 'Night Run · Gwangan Bridge', 'Run', 'Ttukseom', 3, ['20:00'], '7 km', 25000, 'Daniel', true, false, false],
  ['p9', 'Barre Basics', 'Barre', 'Hongdae', 5, ['19:00'], '50 min', 25000, 'Yuna', true, true, true],
  ['p10', 'Self-defense for Women', 'Defense', 'Seongsu', 5, ['20:00'], '75 min', 25000, 'Coach Kim', true, true, false],
  ['p11', 'Morning HIIT in the Park', 'Fitness', 'Yeouido', 3, ['07:30'], '45 min', 25000, 'Alex', true, false, false],
  ['p12', 'Recovery Sports Massage', 'Massage', 'Banpo', 2, ['18:00', '19:30'], '60 min', 25000, 'Mr. Park', false, true, false]
];

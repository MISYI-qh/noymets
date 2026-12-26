create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  firebase_uid text not null,
  email text,
  name text not null check (char_length(name) between 1 and 50),
  username text not null check (char_length(username) between 3 and 30),
  username_lower text not null,
  age smallint not null check (age >= 13),
  country char(2) not null,
  created_at timestamptz not null default now(),
  constraint users_firebase_uid_key unique (firebase_uid),
  constraint users_username_lower_key unique (username_lower)
);

alter table users alter column age drop not null;
alter table users add column if not exists birth_date date;
create table if not exists languages (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null references users(id) on delete cascade,
  name text not null, kind text not null, summary text not null, creator text not null,
  born text not null, place text not null, status text not null, reason text not null,
  created_at timestamptz not null default now()
);

alter table users add column if not exists bio text not null default '';
create table if not exists media (id uuid primary key default gen_random_uuid(), owner uuid not null references users(id) on delete cascade, mime text not null, data bytea not null);
alter table users add column if not exists photo uuid references media(id);
alter table languages add column if not exists content text not null default '';
alter table languages add column if not exists logo uuid references media(id);
alter table languages add column if not exists audio jsonb not null default '[]';
create table if not exists versions (language_id uuid not null references languages(id) on delete cascade, summary text not null, saved_at timestamptz not null default now());
create table if not exists actions (user_id uuid not null references users(id) on delete cascade, target uuid not null, kind text not null, primary key (user_id, target, kind));
create table if not exists comments (id uuid primary key default gen_random_uuid(), language_id uuid not null references languages(id) on delete cascade, user_id uuid not null references users(id) on delete cascade, parent uuid references comments(id) on delete cascade, body text not null, created_at timestamptz not null default now());
create table if not exists notifications (id bigint generated always as identity primary key, user_id uuid not null references users(id) on delete cascade, actor uuid not null references users(id) on delete cascade, kind text not null, link text not null);

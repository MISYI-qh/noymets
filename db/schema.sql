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

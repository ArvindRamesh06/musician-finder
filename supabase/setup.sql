-- ============================================================
-- Musician Finder — Full Setup SQL
-- ============================================================

-- ── SCHEMA ────────────────────────────────────────────────────

create table if not exists users (
  id uuid primary key,
  phone text unique not null,
  name text,
  age int check (age >= 16),
  city text check (city in ('Chennai', 'Bangalore')),
  neighborhood text,
  is_verified boolean default false,
  is_premium boolean default false,
  created_at timestamp with time zone default now()
);

create table if not exists profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) on delete cascade unique,
  instrument text,
  secondary_instruments text[] default '{}',
  skill_level text check (skill_level in ('Beginner', 'Intermediate', 'Pro')),
  genres text[] default '{}',
  looking_for text[] default '{}',
  bio text,
  influences text,
  availability text[] default '{}',
  is_available_for_session boolean default false,
  verified_badge boolean default false
);

create table if not exists media (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) on delete cascade,
  type text check (type in ('photo', 'audio', 'video')),
  url text not null,
  is_primary boolean default false,
  created_at timestamp with time zone default now()
);

create table if not exists social_links (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) on delete cascade,
  platform text check (platform in ('instagram', 'youtube', 'soundcloud')),
  url text not null,
  unique(user_id, platform)
);

create table if not exists likes (
  id uuid primary key default gen_random_uuid(),
  from_user_id uuid references users(id) on delete cascade,
  to_user_id uuid references users(id) on delete cascade,
  is_super_like boolean default false,
  created_at timestamp with time zone default now(),
  unique(from_user_id, to_user_id)
);

create table if not exists matches (
  id uuid primary key default gen_random_uuid(),
  user1_id uuid references users(id) on delete cascade,
  user2_id uuid references users(id) on delete cascade,
  matched_at timestamp with time zone default now(),
  constraint no_duplicate_matches check (user1_id < user2_id),
  unique(user1_id, user2_id)
);

create table if not exists messages (
  id uuid primary key default gen_random_uuid(),
  match_id uuid references matches(id) on delete cascade,
  sender_id uuid references users(id) on delete cascade,
  content text not null,
  type text check (type in ('text', 'audio', 'schedule')) default 'text',
  created_at timestamp with time zone default now()
);

create table if not exists jams (
  id uuid primary key default gen_random_uuid(),
  match_id uuid references matches(id) on delete cascade,
  scheduled_at timestamp with time zone,
  location text,
  user1_confirmed boolean default false,
  user2_confirmed boolean default false,
  created_at timestamp with time zone default now()
);

create table if not exists endorsements (
  id uuid primary key default gen_random_uuid(),
  from_user_id uuid references users(id) on delete cascade,
  to_user_id uuid references users(id) on delete cascade,
  text text not null,
  created_at timestamp with time zone default now(),
  unique(from_user_id, to_user_id)
);

create table if not exists gigs (
  id uuid primary key default gen_random_uuid(),
  posted_by uuid references users(id) on delete cascade,
  title text not null,
  instrument_needed text,
  genre text,
  location text,
  city text check (city in ('Chennai', 'Bangalore')),
  pay_type text check (pay_type in ('Paid', 'Free', 'Negotiable')),
  description text,
  is_urgent boolean default false,
  created_at timestamp with time zone default now()
);

create table if not exists events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  venue text,
  city text check (city in ('Chennai', 'Bangalore')),
  neighborhood text,
  event_date timestamp with time zone,
  genre_tags text[] default '{}',
  created_at timestamp with time zone default now()
);

-- ── INDEXES ───────────────────────────────────────────────────

create index if not exists idx_profiles_user_id     on profiles(user_id);
create index if not exists idx_profiles_instrument  on profiles(instrument);
create index if not exists idx_profiles_skill_level on profiles(skill_level);
create index if not exists idx_media_user_id         on media(user_id);
create index if not exists idx_likes_from_user       on likes(from_user_id);
create index if not exists idx_likes_to_user         on likes(to_user_id);
create index if not exists idx_matches_user1         on matches(user1_id);
create index if not exists idx_matches_user2         on matches(user2_id);
create index if not exists idx_messages_match        on messages(match_id, created_at);
create index if not exists idx_gigs_city             on gigs(city);
create index if not exists idx_events_city_date      on events(city, event_date);
create index if not exists idx_users_city            on users(city);

-- ── ROW LEVEL SECURITY ────────────────────────────────────────

alter table users        enable row level security;
alter table profiles     enable row level security;
alter table media        enable row level security;
alter table social_links enable row level security;
alter table likes        enable row level security;
alter table matches      enable row level security;
alter table messages     enable row level security;
alter table jams         enable row level security;
alter table endorsements enable row level security;
alter table gigs         enable row level security;
alter table events       enable row level security;

-- ── RLS POLICIES ─────────────────────────────────────────────
-- Drop first so re-running this script is safe

drop policy if exists "Users are publicly readable"       on users;
drop policy if exists "Users can insert their own record" on users;
drop policy if exists "Users can update their own record" on users;
create policy "Users are publicly readable"       on users for select using (true);
create policy "Users can insert their own record" on users for insert with check (auth.uid() = id);
create policy "Users can update their own record" on users for update using (auth.uid() = id);

drop policy if exists "Profiles are publicly readable"       on profiles;
drop policy if exists "Users can insert their own profile"   on profiles;
drop policy if exists "Users can update their own profile"   on profiles;
create policy "Profiles are publicly readable"       on profiles for select using (true);
create policy "Users can insert their own profile"   on profiles for insert with check (auth.uid() = user_id);
create policy "Users can update their own profile"   on profiles for update using (auth.uid() = user_id);

drop policy if exists "Media is publicly readable"    on media;
drop policy if exists "Users can insert their own media" on media;
drop policy if exists "Users can delete their own media" on media;
create policy "Media is publicly readable"       on media for select using (true);
create policy "Users can insert their own media" on media for insert with check (auth.uid() = user_id);
create policy "Users can delete their own media" on media for delete using (auth.uid() = user_id);

drop policy if exists "Social links are publicly readable"        on social_links;
drop policy if exists "Users can manage their own social links"   on social_links;
create policy "Social links are publicly readable"      on social_links for select using (true);
create policy "Users can manage their own social links" on social_links for all using (auth.uid() = user_id);

drop policy if exists "Users can see their own likes" on likes;
drop policy if exists "Users can insert likes"        on likes;
create policy "Users can see their own likes" on likes for select using (auth.uid() = from_user_id);
create policy "Users can insert likes"        on likes for insert with check (auth.uid() = from_user_id);

drop policy if exists "Users can see their matches" on matches;
create policy "Users can see their matches" on matches for select
  using (auth.uid() = user1_id or auth.uid() = user2_id);

drop policy if exists "Match participants can read messages" on messages;
drop policy if exists "Match participants can send messages" on messages;
create policy "Match participants can read messages" on messages for select
  using (exists (
    select 1 from matches m
    where m.id = match_id
    and (m.user1_id = auth.uid() or m.user2_id = auth.uid())
  ));
create policy "Match participants can send messages" on messages for insert
  with check (
    auth.uid() = sender_id and
    exists (
      select 1 from matches m
      where m.id = match_id
      and (m.user1_id = auth.uid() or m.user2_id = auth.uid())
    )
  );

drop policy if exists "Match participants can manage jams" on jams;
create policy "Match participants can manage jams" on jams for all
  using (exists (
    select 1 from matches m
    where m.id = match_id
    and (m.user1_id = auth.uid() or m.user2_id = auth.uid())
  ));

drop policy if exists "Endorsements are publicly readable" on endorsements;
drop policy if exists "Users can write endorsements"       on endorsements;
create policy "Endorsements are publicly readable" on endorsements for select using (true);
create policy "Users can write endorsements"       on endorsements for insert with check (auth.uid() = from_user_id);

drop policy if exists "Gigs are publicly readable"       on gigs;
drop policy if exists "Users can post gigs"              on gigs;
drop policy if exists "Users can update their own gigs"  on gigs;
drop policy if exists "Users can delete their own gigs"  on gigs;
create policy "Gigs are publicly readable"      on gigs for select using (true);
create policy "Users can post gigs"             on gigs for insert with check (auth.uid() = posted_by);
create policy "Users can update their own gigs" on gigs for update using (auth.uid() = posted_by);
create policy "Users can delete their own gigs" on gigs for delete using (auth.uid() = posted_by);

drop policy if exists "Events are publicly readable" on events;
create policy "Events are publicly readable" on events for select using (true);

-- ── STORAGE POLICIES ──────────────────────────────────────────

drop policy if exists "Authenticated users can upload photos"  on storage.objects;
drop policy if exists "Public can read photos"                 on storage.objects;
drop policy if exists "Users can delete their own photos"      on storage.objects;
drop policy if exists "Authenticated users can upload media"   on storage.objects;
drop policy if exists "Public can read media"                  on storage.objects;
drop policy if exists "Users can delete their own media files" on storage.objects;

create policy "Authenticated users can upload photos" on storage.objects
  for insert to authenticated with check (bucket_id = 'photos');
create policy "Public can read photos" on storage.objects
  for select to public using (bucket_id = 'photos');
create policy "Users can delete their own photos" on storage.objects
  for delete to authenticated
  using (bucket_id = 'photos' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "Authenticated users can upload media" on storage.objects
  for insert to authenticated with check (bucket_id = 'media');
create policy "Public can read media" on storage.objects
  for select to public using (bucket_id = 'media');
create policy "Users can delete their own media files" on storage.objects
  for delete to authenticated
  using (bucket_id = 'media' and (storage.foldername(name))[1] = auth.uid()::text);

-- ── VERIFIED BADGE TRIGGER ─────────────────────────────────────

create or replace function check_verified_badge()
returns trigger language plpgsql as $$
declare
  v_user1 uuid; v_user2 uuid;
  v_count_1 int; v_count_2 int;
begin
  if new.user1_confirmed and new.user2_confirmed then
    select m.user1_id, m.user2_id into v_user1, v_user2
      from matches m where m.id = new.match_id;
    select count(*) into v_count_1 from jams j join matches m on m.id = j.match_id
      where (m.user1_id = v_user1 or m.user2_id = v_user1) and j.user1_confirmed and j.user2_confirmed;
    select count(*) into v_count_2 from jams j join matches m on m.id = j.match_id
      where (m.user1_id = v_user2 or m.user2_id = v_user2) and j.user1_confirmed and j.user2_confirmed;
    if v_count_1 >= 3 then update profiles set verified_badge = true where user_id = v_user1; end if;
    if v_count_2 >= 3 then update profiles set verified_badge = true where user_id = v_user2; end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_check_verified_badge on jams;
create trigger trg_check_verified_badge
  after update on jams for each row execute function check_verified_badge();

-- ── VERIFY (shows all 11 tables if successful) ────────────────
select table_name
from information_schema.tables
where table_schema = 'public'
order by table_name;

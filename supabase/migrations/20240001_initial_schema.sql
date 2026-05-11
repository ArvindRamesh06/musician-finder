-- ============================================================
-- Musician Finder — Initial Schema
-- ============================================================

-- Users
create table users (
  id uuid primary key default gen_random_uuid(),
  phone text unique not null,
  name text,
  age int check (age >= 16),
  city text check (city in ('Chennai', 'Bangalore')),
  neighborhood text,
  is_verified boolean default false,
  is_premium boolean default false,
  created_at timestamp with time zone default now()
);

-- Profiles
create table profiles (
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

-- Media (photos, audio, video clips)
create table media (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) on delete cascade,
  type text check (type in ('photo', 'audio', 'video')),
  url text not null,
  is_primary boolean default false,
  created_at timestamp with time zone default now()
);

-- Social Links
create table social_links (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) on delete cascade,
  platform text check (platform in ('instagram', 'youtube', 'soundcloud')),
  url text not null,
  unique(user_id, platform)
);

-- Likes
create table likes (
  id uuid primary key default gen_random_uuid(),
  from_user_id uuid references users(id) on delete cascade,
  to_user_id uuid references users(id) on delete cascade,
  is_super_like boolean default false,
  created_at timestamp with time zone default now(),
  unique(from_user_id, to_user_id)
);

-- Matches
create table matches (
  id uuid primary key default gen_random_uuid(),
  user1_id uuid references users(id) on delete cascade,
  user2_id uuid references users(id) on delete cascade,
  matched_at timestamp with time zone default now(),
  -- Prevent duplicate match pairs in either order
  constraint no_duplicate_matches check (user1_id < user2_id),
  unique(user1_id, user2_id)
);

-- Messages
create table messages (
  id uuid primary key default gen_random_uuid(),
  match_id uuid references matches(id) on delete cascade,
  sender_id uuid references users(id) on delete cascade,
  content text not null,
  type text check (type in ('text', 'audio', 'schedule')) default 'text',
  created_at timestamp with time zone default now()
);

-- Jams (confirmed meetups)
create table jams (
  id uuid primary key default gen_random_uuid(),
  match_id uuid references matches(id) on delete cascade,
  scheduled_at timestamp with time zone,
  location text,
  user1_confirmed boolean default false,
  user2_confirmed boolean default false,
  created_at timestamp with time zone default now()
);

-- Endorsements
create table endorsements (
  id uuid primary key default gen_random_uuid(),
  from_user_id uuid references users(id) on delete cascade,
  to_user_id uuid references users(id) on delete cascade,
  text text not null,
  created_at timestamp with time zone default now(),
  unique(from_user_id, to_user_id)
);

-- Gigs
create table gigs (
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

-- Events
create table events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  venue text,
  city text check (city in ('Chennai', 'Bangalore')),
  neighborhood text,
  event_date timestamp with time zone,
  genre_tags text[] default '{}',
  created_at timestamp with time zone default now()
);

-- ============================================================
-- Indexes
-- ============================================================

create index idx_profiles_user_id on profiles(user_id);
create index idx_profiles_instrument on profiles(instrument);
create index idx_profiles_skill_level on profiles(skill_level);
create index idx_media_user_id on media(user_id);
create index idx_likes_from_user on likes(from_user_id);
create index idx_likes_to_user on likes(to_user_id);
create index idx_matches_user1 on matches(user1_id);
create index idx_matches_user2 on matches(user2_id);
create index idx_messages_match on messages(match_id, created_at);
create index idx_gigs_city on gigs(city);
create index idx_events_city_date on events(city, event_date);
create index idx_users_city on users(city);

-- ============================================================
-- Row Level Security (RLS)
-- ============================================================

alter table users enable row level security;
alter table profiles enable row level security;
alter table media enable row level security;
alter table social_links enable row level security;
alter table likes enable row level security;
alter table matches enable row level security;
alter table messages enable row level security;
alter table jams enable row level security;
alter table endorsements enable row level security;
alter table gigs enable row level security;
alter table events enable row level security;

-- Users: read all, write own
create policy "Users are publicly readable" on users for select using (true);
create policy "Users can insert their own record" on users for insert with check (auth.uid() = id);
create policy "Users can update their own record" on users for update using (auth.uid() = id);

-- Profiles: read all, write own
create policy "Profiles are publicly readable" on profiles for select using (true);
create policy "Users can insert their own profile" on profiles for insert with check (auth.uid() = user_id);
create policy "Users can update their own profile" on profiles for update using (auth.uid() = user_id);

-- Media: read all, write own
create policy "Media is publicly readable" on media for select using (true);
create policy "Users can insert their own media" on media for insert with check (auth.uid() = user_id);
create policy "Users can delete their own media" on media for delete using (auth.uid() = user_id);

-- Social links: read all, write own
create policy "Social links are publicly readable" on social_links for select using (true);
create policy "Users can manage their own social links" on social_links for all using (auth.uid() = user_id);

-- Likes: users see their own
create policy "Users can see their own likes" on likes for select using (auth.uid() = from_user_id);
create policy "Users can insert likes" on likes for insert with check (auth.uid() = from_user_id);

-- Matches: users see their own matches
create policy "Users can see their matches" on matches for select
  using (auth.uid() = user1_id or auth.uid() = user2_id);

-- Messages: only match participants
create policy "Match participants can read messages" on messages for select
  using (
    exists (
      select 1 from matches m
      where m.id = match_id
      and (m.user1_id = auth.uid() or m.user2_id = auth.uid())
    )
  );
create policy "Match participants can send messages" on messages for insert
  with check (
    auth.uid() = sender_id and
    exists (
      select 1 from matches m
      where m.id = match_id
      and (m.user1_id = auth.uid() or m.user2_id = auth.uid())
    )
  );

-- Jams: only match participants
create policy "Match participants can manage jams" on jams for all
  using (
    exists (
      select 1 from matches m
      where m.id = match_id
      and (m.user1_id = auth.uid() or m.user2_id = auth.uid())
    )
  );

-- Endorsements: read all, write own
create policy "Endorsements are publicly readable" on endorsements for select using (true);
create policy "Users can write endorsements" on endorsements for insert with check (auth.uid() = from_user_id);

-- Gigs: read all, write own
create policy "Gigs are publicly readable" on gigs for select using (true);
create policy "Users can post gigs" on gigs for insert with check (auth.uid() = posted_by);
create policy "Users can update their own gigs" on gigs for update using (auth.uid() = posted_by);
create policy "Users can delete their own gigs" on gigs for delete using (auth.uid() = posted_by);

-- Events: read all (admin inserts via service role)
create policy "Events are publicly readable" on events for select using (true);

-- ============================================================
-- Functions
-- ============================================================

-- Auto-award verified badge after 3 confirmed jams
create or replace function check_verified_badge()
returns trigger language plpgsql as $$
declare
  v_user1 uuid;
  v_user2 uuid;
  v_jam_count_1 int;
  v_jam_count_2 int;
begin
  if new.user1_confirmed and new.user2_confirmed then
    select m.user1_id, m.user2_id into v_user1, v_user2
    from matches m where m.id = new.match_id;

    select count(*) into v_jam_count_1
    from jams j
    join matches m on m.id = j.match_id
    where (m.user1_id = v_user1 or m.user2_id = v_user1)
    and j.user1_confirmed and j.user2_confirmed;

    select count(*) into v_jam_count_2
    from jams j
    join matches m on m.id = j.match_id
    where (m.user1_id = v_user2 or m.user2_id = v_user2)
    and j.user1_confirmed and j.user2_confirmed;

    if v_jam_count_1 >= 3 then
      update profiles set verified_badge = true where user_id = v_user1;
    end if;

    if v_jam_count_2 >= 3 then
      update profiles set verified_badge = true where user_id = v_user2;
    end if;
  end if;

  return new;
end;
$$;

create trigger trg_check_verified_badge
after update on jams
for each row execute function check_verified_badge();

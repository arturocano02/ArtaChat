-- Enable necessary extensions
create extension if not exists "uuid-ossp";

-- ==========================================
-- 1. PROFILES & AUTH
-- ==========================================
create table if not exists profiles (
  id uuid references auth.users not null primary key,
  full_name text,
  role text default 'user', -- 'user', 'admin', 'museum_manager'
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table profiles enable row level security;

create policy "Public profiles are viewable by everyone." on profiles for select using (true);
create policy "Users can insert their own profile." on profiles for insert with check (auth.uid() = id);
create policy "Users can update own profile." on profiles for update using (auth.uid() = id);

-- Handle new user signup trigger
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name, role)
  values (new.id, new.raw_user_meta_data->>'full_name', 'user')
  on conflict (id) do nothing;
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ==========================================
-- 2. MUSEUMS
-- ==========================================
create table if not exists museums (
  id uuid default uuid_generate_v4() primary key,
  name text not null,
  city text,
  country text,
  image_url text,
  description text,
  verified boolean default false,
  created_by uuid references auth.users,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table museums enable row level security;

-- Everyone can view museums
create policy "Museums are viewable by everyone" on museums for select using (true);
-- Users can create unverified museums
create policy "Authenticated users can create museums" on museums for insert with check (auth.role() = 'authenticated');

-- ==========================================
-- 3. MUSEUM SESSIONS
-- ==========================================
create table if not exists museum_sessions (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references profiles(id) not null,
  museum_id uuid references museums(id) not null,
  session_date_local date not null, -- YYYY-MM-DD
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(user_id, museum_id, session_date_local)
);

alter table museum_sessions enable row level security;

create policy "Users can view their own sessions" on museum_sessions for select using (auth.uid() = user_id);
create policy "Users can create their own sessions" on museum_sessions for insert with check (auth.uid() = user_id);

-- ==========================================
-- 4. ARTWORKS
-- ==========================================
create table if not exists artworks (
  id uuid default uuid_generate_v4() primary key,
  museum_id uuid references museums(id) not null,
  created_by_user_id uuid references profiles(id), -- The user who first found/created it
  session_id uuid references museum_sessions(id), -- The session where it was created
  
  -- Canonical / Metadata fields
  title text default 'Untitled',
  artist text default 'Unknown Artist',
  year text,
  medium text,
  description text,
  label_text text, -- OCR or pasted text
  image_url text,
  
  is_canonical boolean default false, -- True if verified by museum/admin
  
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table artworks enable row level security;

create policy "Artworks are viewable by everyone" on artworks for select using (true);
create policy "Authenticated users can create artworks" on artworks for insert with check (auth.role() = 'authenticated');
-- Only admins currently can update (simplified for MVP, later maybe creator can edit if not canonical)

-- ==========================================
-- 5. CHATS
-- ==========================================
create table if not exists chats (
  id uuid default uuid_generate_v4() primary key,
  artwork_id uuid references artworks(id) not null,
  user_id uuid references profiles(id) not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table chats enable row level security;

create policy "Users can view their own chats" on chats for select using (auth.uid() = user_id);
create policy "Users can create their own chats" on chats for insert with check (auth.uid() = user_id);

-- ==========================================
-- 6. CHAT MESSAGES
-- ==========================================
create table if not exists chat_messages (
  id uuid default uuid_generate_v4() primary key,
  chat_id uuid references chats(id) not null,
  role text not null check (role in ('user', 'assistant')),
  content text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table chat_messages enable row level security;

create policy "Users can view messages in their chats" on chat_messages for select
  using (exists (select 1 from chats where id = chat_messages.chat_id and user_id = auth.uid()));

create policy "Users can insert messages in their chats" on chat_messages for insert
  with check (exists (select 1 from chats where id = chat_messages.chat_id and user_id = auth.uid()));

-- ==========================================
-- 7. COMMENTS (Community Layer)
-- ==========================================
create table if not exists comments (
  id uuid default uuid_generate_v4() primary key,
  artwork_id uuid references artworks(id) not null,
  user_id uuid references profiles(id) not null,
  content text not null,
  parent_id uuid references comments(id), -- For nested replies
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table comments enable row level security;

create policy "Comments are public" on comments for select using (true);
create policy "Authenticated users can comment" on comments for insert with check (auth.role() = 'authenticated');
create policy "Users can delete their own comments" on comments for delete using (auth.uid() = user_id);

-- ==========================================
-- 8. LIKES
-- ==========================================
create table if not exists comment_likes (
  id uuid default uuid_generate_v4() primary key,
  comment_id uuid references comments(id) not null,
  user_id uuid references profiles(id) not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(comment_id, user_id)
);

alter table comment_likes enable row level security;

create policy "Likes are public" on comment_likes for select using (true);
create policy "Users can toggle likes" on comment_likes for insert with check (auth.uid() = user_id);
create policy "Users can remove likes" on comment_likes for delete using (auth.uid() = user_id);

-- ==========================================
-- 9. FLAGS (Moderation)
-- ==========================================
create table if not exists content_flags (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references profiles(id) not null, -- Who flagged it
  target_type text not null check (target_type in ('comment', 'artwork')),
  target_id uuid not null,
  reason text not null,
  status text default 'open', -- 'open', 'resolved', 'dismissed'
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table content_flags enable row level security;

create policy "Admins can view all flags" on content_flags for select using (
  exists (select 1 from profiles where id = auth.uid() and role in ('admin', 'museum_manager'))
);
create policy "Users can insert flags" on content_flags for insert with check (auth.role() = 'authenticated');

-- ==========================================
-- SEED DATA (London Museums)
-- ==========================================
-- Only insert if table is empty to avoid duplicates on re-runs
do $$
begin
  if not exists (select 1 from museums) then
    insert into museums (name, city, country, verified, description) values
    ('Tate Modern', 'London', 'United Kingdom', true, 'International modern and contemporary art.'),
    ('The British Museum', 'London', 'United Kingdom', true, 'Human history, art and culture.'),
    ('Victoria and Albert Museum', 'London', 'United Kingdom', true, 'The world''s leading museum of art and design.'),
    ('Natural History Museum', 'London', 'United Kingdom', true, 'Life and earth science specimens.'),
    ('The National Gallery', 'London', 'United Kingdom', true, 'A collection of over 2,300 paintings dating from the mid-13th century to 1900.');
  end if;
end $$;

-- ==========================================
-- SELF-HEALING / BACKFILL
-- ==========================================
-- Ensure any existing users have a profile row
insert into public.profiles (id, full_name, role)
select id, raw_user_meta_data->>'full_name', 'user'
from auth.users
on conflict (id) do nothing;

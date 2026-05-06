-- ============================================================
-- PICTORA DATABASE SCHEMA
-- Run this entire file in: Supabase Dashboard → SQL Editor → New Query
-- ============================================================

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ============================================================
-- TABLES
-- ============================================================

create table if not exists profiles (
  id uuid references auth.users on delete cascade primary key,
  username text unique not null,
  full_name text not null,
  bio text default '',
  avatar_url text default '',
  website text default '',
  gender text default '',
  phone text default '',
  is_private boolean default false,
  is_verified boolean default false,
  posts_count integer default 0,
  followers_count integer default 0,
  following_count integer default 0,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists posts (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references profiles(id) on delete cascade not null,
  media_urls text[] not null,
  media_types text[] not null,
  caption text default '',
  hashtags text[] default '{}',
  mentions text[] default '{}',
  location_name text default '',
  location_lat float,
  location_lng float,
  likes_count integer default 0,
  comments_count integer default 0,
  is_archived boolean default false,
  disable_comments boolean default false,
  hide_like_count boolean default false,
  created_at timestamptz default now()
);

create table if not exists stories (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references profiles(id) on delete cascade not null,
  media_url text not null,
  media_type text default 'image',
  duration integer default 5,
  text_overlays jsonb default '[]',
  link_url text default '',
  views_count integer default 0,
  expires_at timestamptz default (now() + interval '24 hours'),
  created_at timestamptz default now()
);

create table if not exists story_views (
  id uuid default uuid_generate_v4() primary key,
  story_id uuid references stories(id) on delete cascade,
  viewer_id uuid references profiles(id) on delete cascade,
  viewed_at timestamptz default now(),
  unique(story_id, viewer_id)
);

create table if not exists highlights (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references profiles(id) on delete cascade not null,
  title text not null,
  cover_url text default '',
  story_ids uuid[] default '{}',
  created_at timestamptz default now()
);

create table if not exists reels (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references profiles(id) on delete cascade not null,
  video_url text not null,
  thumbnail_url text not null,
  caption text default '',
  audio_name text default 'Original Audio',
  duration integer not null,
  hashtags text[] default '{}',
  mentions text[] default '{}',
  likes_count integer default 0,
  comments_count integer default 0,
  plays_count integer default 0,
  created_at timestamptz default now()
);

create table if not exists post_likes (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references profiles(id) on delete cascade not null,
  post_id uuid references posts(id) on delete cascade not null,
  created_at timestamptz default now(),
  unique(user_id, post_id)
);

create table if not exists reel_likes (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references profiles(id) on delete cascade not null,
  reel_id uuid references reels(id) on delete cascade not null,
  created_at timestamptz default now(),
  unique(user_id, reel_id)
);

create table if not exists comments (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references profiles(id) on delete cascade not null,
  post_id uuid references posts(id) on delete cascade,
  reel_id uuid references reels(id) on delete cascade,
  parent_id uuid references comments(id) on delete cascade,
  text text not null,
  likes_count integer default 0,
  created_at timestamptz default now()
);

create table if not exists comment_likes (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references profiles(id) on delete cascade not null,
  comment_id uuid references comments(id) on delete cascade not null,
  created_at timestamptz default now(),
  unique(user_id, comment_id)
);

create table if not exists follows (
  id uuid default uuid_generate_v4() primary key,
  follower_id uuid references profiles(id) on delete cascade not null,
  following_id uuid references profiles(id) on delete cascade not null,
  status text default 'accepted',
  created_at timestamptz default now(),
  unique(follower_id, following_id)
);

create table if not exists saved_posts (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references profiles(id) on delete cascade not null,
  post_id uuid references posts(id) on delete cascade not null,
  created_at timestamptz default now(),
  unique(user_id, post_id)
);

create table if not exists post_tags (
  id uuid default uuid_generate_v4() primary key,
  post_id uuid references posts(id) on delete cascade not null,
  tagged_user_id uuid references profiles(id) on delete cascade not null,
  x_position float,
  y_position float,
  created_at timestamptz default now()
);

create table if not exists hashtags (
  id uuid default uuid_generate_v4() primary key,
  name text unique not null,
  posts_count integer default 0,
  created_at timestamptz default now()
);

create table if not exists notifications (
  id uuid default uuid_generate_v4() primary key,
  recipient_id uuid references profiles(id) on delete cascade not null,
  sender_id uuid references profiles(id) on delete cascade,
  type text not null,
  post_id uuid references posts(id) on delete cascade,
  reel_id uuid references reels(id) on delete cascade,
  comment_id uuid references comments(id) on delete cascade,
  is_read boolean default false,
  created_at timestamptz default now()
);

create table if not exists conversations (
  id uuid default uuid_generate_v4() primary key,
  participant_ids uuid[] not null,
  is_group boolean default false,
  group_name text,
  group_avatar_url text,
  last_message text default '',
  last_message_at timestamptz default now(),
  last_message_sender_id uuid references profiles(id),
  created_at timestamptz default now()
);

create table if not exists messages (
  id uuid default uuid_generate_v4() primary key,
  conversation_id uuid references conversations(id) on delete cascade not null,
  sender_id uuid references profiles(id) on delete cascade not null,
  text text,
  media_url text,
  media_type text,
  shared_post_id uuid references posts(id),
  shared_reel_id uuid references reels(id),
  reaction text,
  is_read boolean default false,
  is_deleted boolean default false,
  reply_to_id uuid references messages(id),
  created_at timestamptz default now()
);

create table if not exists blocked_users (
  id uuid default uuid_generate_v4() primary key,
  blocker_id uuid references profiles(id) on delete cascade not null,
  blocked_id uuid references profiles(id) on delete cascade not null,
  created_at timestamptz default now(),
  unique(blocker_id, blocked_id)
);

-- ============================================================
-- INDEXES
-- ============================================================

create index if not exists posts_user_id_idx on posts(user_id);
create index if not exists posts_created_at_idx on posts(created_at desc);
create index if not exists stories_user_id_idx on stories(user_id);
create index if not exists stories_expires_at_idx on stories(expires_at);
create index if not exists follows_follower_idx on follows(follower_id);
create index if not exists follows_following_idx on follows(following_id);
create index if not exists notifications_recipient_idx on notifications(recipient_id, created_at desc);
create index if not exists messages_conversation_idx on messages(conversation_id, created_at);
create index if not exists comments_post_idx on comments(post_id, created_at);

-- ============================================================
-- TRIGGERS
-- ============================================================

create or replace function increment_posts_count()
returns trigger as $$
begin
  update profiles set posts_count = posts_count + 1 where id = NEW.user_id;
  return NEW;
end;
$$ language plpgsql;

drop trigger if exists on_post_created on posts;
create trigger on_post_created
  after insert on posts
  for each row execute function increment_posts_count();

create or replace function decrement_posts_count()
returns trigger as $$
begin
  update profiles set posts_count = posts_count - 1 where id = OLD.user_id;
  return OLD;
end;
$$ language plpgsql;

drop trigger if exists on_post_deleted on posts;
create trigger on_post_deleted
  after delete on posts
  for each row execute function decrement_posts_count();

create or replace function update_likes_count()
returns trigger as $$
begin
  if TG_OP = 'INSERT' then
    update posts set likes_count = likes_count + 1 where id = NEW.post_id;
  elsif TG_OP = 'DELETE' then
    update posts set likes_count = likes_count - 1 where id = OLD.post_id;
  end if;
  return coalesce(NEW, OLD);
end;
$$ language plpgsql;

drop trigger if exists on_post_like_change on post_likes;
create trigger on_post_like_change
  after insert or delete on post_likes
  for each row execute function update_likes_count();

create or replace function update_comments_count()
returns trigger as $$
begin
  if TG_OP = 'INSERT' and NEW.post_id is not null then
    update posts set comments_count = comments_count + 1 where id = NEW.post_id;
  elsif TG_OP = 'DELETE' and OLD.post_id is not null then
    update posts set comments_count = comments_count - 1 where id = OLD.post_id;
  end if;
  return coalesce(NEW, OLD);
end;
$$ language plpgsql;

drop trigger if exists on_comment_change on comments;
create trigger on_comment_change
  after insert or delete on comments
  for each row execute function update_comments_count();

create or replace function update_followers_count()
returns trigger as $$
begin
  if TG_OP = 'INSERT' and NEW.status = 'accepted' then
    update profiles set followers_count = followers_count + 1 where id = NEW.following_id;
    update profiles set following_count = following_count + 1 where id = NEW.follower_id;
  elsif TG_OP = 'DELETE' then
    update profiles set followers_count = followers_count - 1 where id = OLD.following_id;
    update profiles set following_count = following_count - 1 where id = OLD.follower_id;
  end if;
  return coalesce(NEW, OLD);
end;
$$ language plpgsql;

drop trigger if exists on_follow_change on follows;
create trigger on_follow_change
  after insert or delete on follows
  for each row execute function update_followers_count();

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================

alter table profiles enable row level security;
alter table posts enable row level security;
alter table stories enable row level security;
alter table story_views enable row level security;
alter table highlights enable row level security;
alter table reels enable row level security;
alter table post_likes enable row level security;
alter table reel_likes enable row level security;
alter table comments enable row level security;
alter table comment_likes enable row level security;
alter table follows enable row level security;
alter table saved_posts enable row level security;
alter table post_tags enable row level security;
alter table hashtags enable row level security;
alter table notifications enable row level security;
alter table conversations enable row level security;
alter table messages enable row level security;
alter table blocked_users enable row level security;

-- PROFILES
create policy "Public profiles are viewable by everyone" on profiles for select using (true);
create policy "Users can insert their own profile" on profiles for insert with check (auth.uid() = id);
create policy "Users can update own profile" on profiles for update using (auth.uid() = id);

-- POSTS
create policy "Posts are viewable by everyone" on posts for select using (is_archived = false);
create policy "Authenticated users can insert posts" on posts for insert with check (auth.uid() = user_id);
create policy "Users can update own posts" on posts for update using (auth.uid() = user_id);
create policy "Users can delete own posts" on posts for delete using (auth.uid() = user_id);

-- STORIES
create policy "Non-expired stories are viewable by everyone" on stories for select using (expires_at > now());
create policy "Authenticated users can insert stories" on stories for insert with check (auth.uid() = user_id);
create policy "Users can delete own stories" on stories for delete using (auth.uid() = user_id);

-- STORY VIEWS
create policy "Story views are viewable by everyone" on story_views for select using (true);
create policy "Authenticated users can insert story views" on story_views for insert with check (auth.uid() = viewer_id);

-- HIGHLIGHTS
create policy "Highlights are viewable by everyone" on highlights for select using (true);
create policy "Users can manage own highlights" on highlights for all using (auth.uid() = user_id);

-- REELS
create policy "Reels are viewable by everyone" on reels for select using (true);
create policy "Authenticated users can insert reels" on reels for insert with check (auth.uid() = user_id);
create policy "Users can delete own reels" on reels for delete using (auth.uid() = user_id);

-- POST LIKES
create policy "Likes are viewable by everyone" on post_likes for select using (true);
create policy "Authenticated users can like" on post_likes for insert with check (auth.uid() = user_id);
create policy "Users can unlike" on post_likes for delete using (auth.uid() = user_id);

-- REEL LIKES
create policy "Reel likes are viewable by everyone" on reel_likes for select using (true);
create policy "Authenticated users can like reels" on reel_likes for insert with check (auth.uid() = user_id);
create policy "Users can unlike reels" on reel_likes for delete using (auth.uid() = user_id);

-- COMMENTS
create policy "Comments are viewable by everyone" on comments for select using (true);
create policy "Authenticated users can comment" on comments for insert with check (auth.uid() = user_id);
create policy "Users can delete own comments" on comments for delete using (auth.uid() = user_id);

-- COMMENT LIKES
create policy "Comment likes are viewable by everyone" on comment_likes for select using (true);
create policy "Authenticated users can like comments" on comment_likes for insert with check (auth.uid() = user_id);
create policy "Users can unlike comments" on comment_likes for delete using (auth.uid() = user_id);

-- FOLLOWS
create policy "Follows are viewable by everyone" on follows for select using (true);
create policy "Authenticated users can follow" on follows for insert with check (auth.uid() = follower_id);
create policy "Users can unfollow" on follows for delete using (auth.uid() = follower_id);

-- SAVED POSTS
create policy "Users can view own saved posts" on saved_posts for select using (auth.uid() = user_id);
create policy "Users can save posts" on saved_posts for insert with check (auth.uid() = user_id);
create policy "Users can unsave posts" on saved_posts for delete using (auth.uid() = user_id);

-- POST TAGS
create policy "Post tags are viewable by everyone" on post_tags for select using (true);
create policy "Authenticated users can tag" on post_tags for insert with check (true);

-- HASHTAGS
create policy "Hashtags are viewable by everyone" on hashtags for select using (true);
create policy "Authenticated users can create hashtags" on hashtags for insert with check (true);
create policy "Authenticated users can update hashtag counts" on hashtags for update using (true);

-- NOTIFICATIONS
create policy "Users can view own notifications" on notifications for select using (auth.uid() = recipient_id);
create policy "System can insert notifications" on notifications for insert with check (true);
create policy "Users can mark own notifications as read" on notifications for update using (auth.uid() = recipient_id);

-- CONVERSATIONS
create policy "Participants can view conversations" on conversations for select using (participant_ids @> array[auth.uid()]);
create policy "Authenticated users can create conversations" on conversations for insert with check (participant_ids @> array[auth.uid()]);
create policy "Participants can update conversations" on conversations for update using (participant_ids @> array[auth.uid()]);

-- MESSAGES
create policy "Participants can view messages" on messages for select using (
  (select participant_ids from conversations where id = conversation_id) @> array[auth.uid()]
);
create policy "Participants can send messages" on messages for insert with check (
  auth.uid() = sender_id and
  (select participant_ids from conversations where id = conversation_id) @> array[auth.uid()]
);
create policy "Senders can update their messages" on messages for update using (auth.uid() = sender_id);

-- BLOCKED USERS
create policy "Users can view own blocks" on blocked_users for select using (auth.uid() = blocker_id);
create policy "Users can block others" on blocked_users for insert with check (auth.uid() = blocker_id);
create policy "Users can unblock" on blocked_users for delete using (auth.uid() = blocker_id);

-- ============================================================
-- STORAGE BUCKETS
-- ============================================================

insert into storage.buckets (id, name, public) values ('avatars', 'avatars', true) on conflict do nothing;
insert into storage.buckets (id, name, public) values ('posts', 'posts', true) on conflict do nothing;
insert into storage.buckets (id, name, public) values ('stories', 'stories', true) on conflict do nothing;
insert into storage.buckets (id, name, public) values ('reels', 'reels', true) on conflict do nothing;
insert into storage.buckets (id, name, public) values ('messages', 'messages', true) on conflict do nothing;

create policy "Avatar images are publicly accessible" on storage.objects for select using (bucket_id = 'avatars');
create policy "Anyone can upload an avatar" on storage.objects for insert with check (bucket_id = 'avatars' and auth.role() = 'authenticated');
create policy "Users can update own avatar" on storage.objects for update using (bucket_id = 'avatars');
create policy "Post images are publicly accessible" on storage.objects for select using (bucket_id = 'posts');
create policy "Authenticated users can upload posts" on storage.objects for insert with check (bucket_id = 'posts' and auth.role() = 'authenticated');
create policy "Story media is publicly accessible" on storage.objects for select using (bucket_id = 'stories');
create policy "Authenticated users can upload stories" on storage.objects for insert with check (bucket_id = 'stories' and auth.role() = 'authenticated');
create policy "Reel videos are publicly accessible" on storage.objects for select using (bucket_id = 'reels');
create policy "Authenticated users can upload reels" on storage.objects for insert with check (bucket_id = 'reels' and auth.role() = 'authenticated');
create policy "Message media accessible by authenticated" on storage.objects for select using (bucket_id = 'messages' and auth.role() = 'authenticated');
create policy "Authenticated users can send media messages" on storage.objects for insert with check (bucket_id = 'messages' and auth.role() = 'authenticated');

-- ============================================================
-- AUTO-CREATE PROFILE ON SIGNUP
-- ============================================================

create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, username, full_name, avatar_url)
  values (
    NEW.id,
    coalesce(NEW.raw_user_meta_data->>'username', split_part(NEW.email, '@', 1)),
    coalesce(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
    coalesce(NEW.raw_user_meta_data->>'avatar_url', '')
  )
  on conflict (id) do nothing;
  return NEW;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============================================================
-- REALTIME
-- ============================================================

alter publication supabase_realtime add table messages;
alter publication supabase_realtime add table notifications;
alter publication supabase_realtime add table follows;
alter publication supabase_realtime add table post_likes;

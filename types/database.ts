export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Views: { [key: string]: { Row: Record<string, unknown>; Relationships: [] } };
    Functions: { [key: string]: { Args: Record<string, unknown>; Returns: unknown } };
    Enums: { [key: string]: string };
    CompositeTypes: { [key: string]: unknown };
    Tables: {
      profiles: {
        Row: Profile;
        Insert: Partial<Profile> & { id: string; username: string; full_name: string };
        Update: Partial<Profile>;
        Relationships: [];
      };
      posts: {
        Row: Post;
        Insert: Omit<Post, 'id' | 'created_at' | 'likes_count' | 'comments_count'>;
        Update: Partial<Post>;
        Relationships: [];
      };
      stories: {
        Row: Story;
        Insert: Omit<Story, 'id' | 'created_at' | 'views_count'>;
        Update: Partial<Story>;
        Relationships: [];
      };
      story_views: {
        Row: StoryView;
        Insert: Omit<StoryView, 'id' | 'viewed_at'>;
        Update: Partial<StoryView>;
        Relationships: [];
      };
      highlights: {
        Row: Highlight;
        Insert: Omit<Highlight, 'id' | 'created_at'>;
        Update: Partial<Highlight>;
        Relationships: [];
      };
      reels: {
        Row: Reel;
        Insert: Omit<Reel, 'id' | 'created_at' | 'likes_count' | 'comments_count' | 'plays_count'>;
        Update: Partial<Reel>;
        Relationships: [];
      };
      post_likes: {
        Row: PostLike;
        Insert: Omit<PostLike, 'id' | 'created_at'>;
        Update: Partial<PostLike>;
        Relationships: [];
      };
      reel_likes: {
        Row: ReelLike;
        Insert: Omit<ReelLike, 'id' | 'created_at'>;
        Update: Partial<ReelLike>;
        Relationships: [];
      };
      comments: {
        Row: Comment;
        Insert: Omit<Comment, 'id' | 'created_at' | 'likes_count'>;
        Update: Partial<Comment>;
        Relationships: [];
      };
      comment_likes: {
        Row: CommentLike;
        Insert: Omit<CommentLike, 'id' | 'created_at'>;
        Update: Partial<CommentLike>;
        Relationships: [];
      };
      follows: {
        Row: Follow;
        Insert: Omit<Follow, 'id' | 'created_at'>;
        Update: Partial<Follow>;
        Relationships: [];
      };
      saved_posts: {
        Row: SavedPost;
        Insert: Omit<SavedPost, 'id' | 'created_at'>;
        Update: Partial<SavedPost>;
        Relationships: [];
      };
      post_tags: {
        Row: PostTag;
        Insert: Omit<PostTag, 'id' | 'created_at'>;
        Update: Partial<PostTag>;
        Relationships: [];
      };
      hashtags: {
        Row: Hashtag;
        Insert: Omit<Hashtag, 'id' | 'created_at'>;
        Update: Partial<Hashtag>;
        Relationships: [];
      };
      notifications: {
        Row: Notification;
        Insert: Omit<Notification, 'id' | 'created_at'>;
        Update: Partial<Notification>;
        Relationships: [];
      };
      conversations: {
        Row: Conversation;
        Insert: Omit<Conversation, 'id' | 'created_at'>;
        Update: Partial<Conversation>;
        Relationships: [];
      };
      messages: {
        Row: Message;
        Insert: Omit<Message, 'id' | 'created_at'>;
        Update: Partial<Message>;
        Relationships: [];
      };
      blocked_users: {
        Row: BlockedUser;
        Insert: Omit<BlockedUser, 'id' | 'created_at'>;
        Update: Partial<BlockedUser>;
        Relationships: [];
      };
    };
  };
}

export type Profile = {
  id: string;
  username: string;
  full_name: string;
  bio: string;
  avatar_url: string;
  website: string;
  gender: string;
  phone: string;
  is_private: boolean;
  is_verified: boolean;
  posts_count: number;
  followers_count: number;
  following_count: number;
  created_at: string;
  updated_at: string;
};

export type Post = {
  id: string;
  user_id: string;
  media_urls: string[];
  media_types: string[];
  caption: string;
  hashtags: string[];
  mentions: string[];
  location_name: string;
  location_lat: number | null;
  location_lng: number | null;
  likes_count: number;
  comments_count: number;
  is_archived: boolean;
  disable_comments: boolean;
  hide_like_count: boolean;
  created_at: string;
};

export type PostWithProfile = Post & {
  profiles: Profile;
  is_liked?: boolean;
  is_saved?: boolean;
};

export type Story = {
  id: string;
  user_id: string;
  media_url: string;
  media_type: string;
  duration: number;
  text_overlays: Json;
  link_url: string;
  views_count: number;
  expires_at: string;
  created_at: string;
};

export type StoryWithProfile = Story & {
  profiles: Profile;
  is_viewed?: boolean;
};

export type UserWithStories = {
  profile: Profile;
  stories: StoryWithProfile[];
  has_unseen: boolean;
};

export type StoryView = {
  id: string;
  story_id: string;
  viewer_id: string;
  viewed_at: string;
};

export type Highlight = {
  id: string;
  user_id: string;
  title: string;
  cover_url: string;
  story_ids: string[];
  created_at: string;
};

export type Reel = {
  id: string;
  user_id: string;
  video_url: string;
  thumbnail_url: string;
  caption: string;
  audio_name: string;
  duration: number;
  hashtags: string[];
  mentions: string[];
  likes_count: number;
  comments_count: number;
  plays_count: number;
  created_at: string;
};

export type ReelWithProfile = Reel & {
  profiles: Profile;
  is_liked?: boolean;
};

export type PostLike = {
  id: string;
  user_id: string;
  post_id: string;
  created_at: string;
};

export type ReelLike = {
  id: string;
  user_id: string;
  reel_id: string;
  created_at: string;
};

export type Comment = {
  id: string;
  user_id: string;
  post_id: string | null;
  reel_id: string | null;
  parent_id: string | null;
  text: string;
  likes_count: number;
  created_at: string;
};

export type CommentWithProfile = Comment & {
  profiles: Profile;
  is_liked?: boolean;
  replies?: CommentWithProfile[];
};

export type CommentLike = {
  id: string;
  user_id: string;
  comment_id: string;
  created_at: string;
};

export type Follow = {
  id: string;
  follower_id: string;
  following_id: string;
  status: 'pending' | 'accepted';
  created_at: string;
};

export type SavedPost = {
  id: string;
  user_id: string;
  post_id: string;
  created_at: string;
};

export type PostTag = {
  id: string;
  post_id: string;
  tagged_user_id: string;
  x_position: number | null;
  y_position: number | null;
  created_at: string;
};

export type Hashtag = {
  id: string;
  name: string;
  posts_count: number;
  created_at: string;
};

export type NotificationType =
  | 'like'
  | 'comment'
  | 'follow'
  | 'follow_request'
  | 'mention'
  | 'tag'
  | 'reel_like';

export type Notification = {
  id: string;
  recipient_id: string;
  sender_id: string | null;
  type: NotificationType;
  post_id: string | null;
  reel_id: string | null;
  comment_id: string | null;
  is_read: boolean;
  created_at: string;
};

export type NotificationWithProfile = Notification & {
  sender?: Profile;
  post?: Post;
};

export type Conversation = {
  id: string;
  participant_ids: string[];
  is_group: boolean;
  group_name: string | null;
  group_avatar_url: string | null;
  last_message: string;
  last_message_at: string;
  last_message_sender_id: string | null;
  created_at: string;
};

export type ConversationWithProfiles = Conversation & {
  participants: Profile[];
  unread_count?: number;
};

export type Message = {
  id: string;
  conversation_id: string;
  sender_id: string;
  text: string | null;
  media_url: string | null;
  media_type: string | null;
  shared_post_id: string | null;
  shared_reel_id: string | null;
  reaction: string | null;
  is_read: boolean;
  is_deleted: boolean;
  reply_to_id: string | null;
  created_at: string;
};

export type MessageWithProfile = Message & {
  sender: Profile;
  reply_to?: Message;
};

export type BlockedUser = {
  id: string;
  blocker_id: string;
  blocked_id: string;
  created_at: string;
};

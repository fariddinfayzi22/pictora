export interface PaginatedResponse<T> {
  data: T[];
  nextCursor: string | null;
  hasMore: boolean;
}

export interface ApiError {
  message: string;
  code?: string;
}

export interface UploadResult {
  url: string;
  path: string;
}

export interface SearchResults {
  users: import('./database').Profile[];
  hashtags: import('./database').Hashtag[];
  posts: import('./database').PostWithProfile[];
}

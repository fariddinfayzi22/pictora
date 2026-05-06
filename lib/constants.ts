export const colors = {
  background: '#000000',
  surface: '#000000',
  surfaceElevated: '#121212',
  border: '#262626',
  borderLight: '#363636',
  primary: '#0095f6',
  primaryText: '#ffffff',
  secondaryText: '#8e8e8e',
  error: '#ed4956',
  like: '#ff3040',
  storyRing: ['#f09433', '#e6683c', '#dc2743', '#cc2366', '#bc1888'],
  verified: '#0095f6',
  tabBar: '#000000',
  tabBarBorder: '#262626',
} as const;

export const typography = {
  username: { fontSize: 13, fontWeight: '600' as const },
  body: { fontSize: 14, fontWeight: '400' as const },
  caption: { fontSize: 14, fontWeight: '400' as const, lineHeight: 18 },
  small: { fontSize: 12, fontWeight: '400' as const },
  tiny: { fontSize: 11, fontWeight: '400' as const },
  headerTitle: { fontSize: 16, fontWeight: '700' as const },
  button: { fontSize: 14, fontWeight: '600' as const },
  count: { fontSize: 14, fontWeight: '700' as const },
} as const;

export const layout = {
  tabBarHeight: 49,
  postHeaderHeight: 42,
  avatarSize: 32,
  avatarLarge: 56,
  storyBarHeight: 104,
  storyItemWidth: 72,
  gridColumns: 3,
  gridGap: 1,
} as const;

export const FEED_PAGE_SIZE = 20;
export const STORY_DURATION = 5000;
export const SEARCH_DEBOUNCE = 300;
export const MAX_CAPTION_LINES = 3;
export const MAX_CAROUSEL_ITEMS = 10;
export const MAX_BIO_LENGTH = 150;
export const MAX_USERNAME_LENGTH = 30;
export const IMAGE_MAX_SIZE = 1080;
export const IMAGE_QUALITY = 0.8;
export const AVATAR_THUMB_SIZE = 150;

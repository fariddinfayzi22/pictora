import { create } from 'zustand';

interface FeedState {
  seenPostIds: Set<string>;
  markSeen: (postId: string) => void;
  clearSeen: () => void;
}

export const useFeedStore = create<FeedState>((set) => ({
  seenPostIds: new Set(),
  markSeen: (postId) =>
    set((state) => ({ seenPostIds: new Set([...state.seenPostIds, postId]) })),
  clearSeen: () => set({ seenPostIds: new Set() }),
}));

import React from 'react';
import { ScrollView, View, Text, Pressable, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { StoryCircle } from './StoryCircle';
import { Avatar } from '@/components/shared/Avatar';
import { useAuthStore } from '@/stores/authStore';
import { colors, typography } from '@/lib/constants';
import type { UserWithStories } from '@/types/database';
import Svg, { Path, Line } from 'react-native-svg';

interface StoriesBarProps {
  stories: UserWithStories[];
}

function PlusIcon() {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24">
      <Line x1="12" y1="5" x2="12" y2="19" stroke="white" strokeWidth="2.5" strokeLinecap="round" />
      <Line x1="5" y1="12" x2="19" y2="12" stroke="white" strokeWidth="2.5" strokeLinecap="round" />
    </Svg>
  );
}

export function StoriesBar({ stories }: StoriesBarProps) {
  const { user } = useAuthStore();

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.scroll}
      contentContainerStyle={styles.content}
    >
      <Pressable
        style={styles.yourStory}
        onPress={() => router.push('/(modals)/new-story')}
      >
        <View style={styles.avatarWrapper}>
          <Avatar uri={user?.avatar_url} size={56} />
          <View style={styles.plusBadge}>
            <PlusIcon />
          </View>
        </View>
        <Text style={styles.label}>Your story</Text>
      </Pressable>

      {stories.map((s, i) => (
        <StoryCircle key={s.profile.id} userStories={s} index={i} />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    height: 104,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  content: {
    paddingHorizontal: 8,
    paddingVertical: 12,
    gap: 8,
    alignItems: 'flex-start',
  },
  yourStory: {
    width: 72,
    alignItems: 'center',
    gap: 4,
  },
  avatarWrapper: {
    position: 'relative',
    width: 62,
    height: 62,
  },
  plusBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.background,
  },
  label: {
    ...typography.tiny,
    color: colors.primaryText,
    textAlign: 'center',
  },
});

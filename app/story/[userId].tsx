import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  Dimensions,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Image } from 'expo-image';
import { useLocalSearchParams, router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GestureDetector, Gesture } from 'react-native-gesture-handler';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
  runOnJS,
} from 'react-native-reanimated';
import { useStories, useMarkStoryViewed } from '@/hooks/useStories';
import { Avatar } from '@/components/shared/Avatar';
import { formatTimeAgo } from '@/lib/formatters';
import { colors, STORY_DURATION } from '@/lib/constants';
import type { UserWithStories, StoryWithProfile } from '@/types/database';
import Svg, { Path, Line } from 'react-native-svg';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

function CloseIcon() {
  return (
    <Svg width={24} height={24} viewBox="0 0 24 24">
      <Path d="M18 6 6 18M6 6l12 12" stroke="white" strokeWidth="2" strokeLinecap="round" />
    </Svg>
  );
}

function ProgressBars({
  total,
  current,
  progress,
}: {
  total: number;
  current: number;
  progress: number;
}) {
  return (
    <View style={styles.progressContainer}>
      {Array.from({ length: total }).map((_, i) => (
        <View key={i} style={styles.progressTrack}>
          <Animated.View
            style={[
              styles.progressFill,
              {
                width: i < current ? '100%' : i === current ? `${progress * 100}%` : '0%',
              },
            ]}
          />
        </View>
      ))}
    </View>
  );
}

function StoryHeader({
  story,
  onClose,
}: {
  story: StoryWithProfile;
  onClose: () => void;
}) {
  return (
    <View style={styles.storyHeader}>
      <Avatar uri={story.profiles.avatar_url} size={32} />
      <View style={styles.storyHeaderInfo}>
        <Text style={styles.storyUsername}>{story.profiles.username}</Text>
        <Text style={styles.storyTime}>{formatTimeAgo(story.created_at)}</Text>
      </View>
      <Pressable onPress={onClose} hitSlop={12}>
        <CloseIcon />
      </Pressable>
    </View>
  );
}

export default function StoryViewerScreen() {
  const { userId } = useLocalSearchParams<{ userId: string }>();
  const { data: allStories } = useStories();
  const { mutate: markViewed } = useMarkStoryViewed();

  const userIndex = allStories?.findIndex((u) => u.profile.id === userId) ?? 0;
  const [currentUserIndex, setCurrentUserIndex] = useState(userIndex >= 0 ? userIndex : 0);
  const [currentStoryIndex, setCurrentStoryIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [paused, setPaused] = useState(false);
  const [replyText, setReplyText] = useState('');

  const progressRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const progressValue = useRef(0);
  const translateY = useSharedValue(0);

  const currentUser: UserWithStories | undefined = allStories?.[currentUserIndex];
  const currentStory: StoryWithProfile | undefined = currentUser?.stories[currentStoryIndex];
  const totalStories = currentUser?.stories.length ?? 1;

  useEffect(() => {
    if (!currentStory) return;
    markViewed(currentStory.id);
    startProgress();
    return () => stopProgress();
  }, [currentStory?.id]);

  useEffect(() => {
    if (paused) {
      stopProgress();
    } else {
      startProgress();
    }
  }, [paused]);

  const startProgress = useCallback(() => {
    stopProgress();
    const duration = (currentStory?.duration ?? 5) * 1000;
    const interval = 50;
    const step = interval / duration;

    progressRef.current = setInterval(() => {
      progressValue.current += step;
      setProgress(progressValue.current);
      if (progressValue.current >= 1) {
        progressValue.current = 0;
        goNext();
      }
    }, interval);
  }, [currentStory, currentUserIndex, currentStoryIndex]);

  const stopProgress = useCallback(() => {
    if (progressRef.current) {
      clearInterval(progressRef.current);
      progressRef.current = null;
    }
  }, []);

  const goNext = useCallback(() => {
    stopProgress();
    progressValue.current = 0;
    setProgress(0);

    if (currentStoryIndex < (currentUser?.stories.length ?? 1) - 1) {
      setCurrentStoryIndex((i) => i + 1);
    } else if (allStories && currentUserIndex < allStories.length - 1) {
      setCurrentUserIndex((i) => i + 1);
      setCurrentStoryIndex(0);
    } else {
      router.back();
    }
  }, [currentStoryIndex, currentUserIndex, currentUser, allStories]);

  const goPrev = useCallback(() => {
    stopProgress();
    progressValue.current = 0;
    setProgress(0);

    if (currentStoryIndex > 0) {
      setCurrentStoryIndex((i) => i - 1);
    } else if (currentUserIndex > 0) {
      setCurrentUserIndex((i) => i - 1);
      setCurrentStoryIndex(0);
    }
  }, [currentStoryIndex, currentUserIndex]);

  const swipeDown = Gesture.Pan()
    .onUpdate((e) => {
      if (e.translationY > 0) {
        translateY.value = e.translationY;
      }
    })
    .onEnd((e) => {
      if (e.translationY > 100) {
        runOnJS(router.back)();
      } else {
        translateY.value = withSpring(0);
      }
    });

  const tapGesture = Gesture.Tap().onEnd((e) => {
    const x = e.x;
    if (x < SCREEN_WIDTH * 0.33) {
      runOnJS(goPrev)();
    } else {
      runOnJS(goNext)();
    }
  });

  const longPress = Gesture.LongPress()
    .minDuration(200)
    .onStart(() => runOnJS(setPaused)(true))
    .onEnd(() => runOnJS(setPaused)(false));

  const composed = Gesture.Simultaneous(swipeDown, Gesture.Exclusive(longPress, tapGesture));

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
    opacity: 1 - translateY.value / 400,
  }));

  if (!currentStory) return null;

  return (
    <View style={styles.container}>
      <GestureDetector gesture={composed}>
        <Animated.View style={[styles.storyContainer, animStyle]}>
          <Image
            source={{ uri: currentStory.media_url }}
            style={styles.storyMedia}
            contentFit="cover"
          />

          <View style={styles.overlay}>
            <SafeAreaView edges={['top']}>
              <ProgressBars
                total={totalStories}
                current={currentStoryIndex}
                progress={progress}
              />
              <StoryHeader story={currentStory} onClose={() => router.back()} />
            </SafeAreaView>
          </View>
        </Animated.View>
      </GestureDetector>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.replyBar}
      >
        <SafeAreaView edges={['bottom']}>
          <View style={styles.replyRow}>
            <View style={styles.replyInput}>
              <TextInput
                style={styles.replyTextInput}
                placeholder="Send message"
                placeholderTextColor="rgba(255,255,255,0.7)"
                value={replyText}
                onChangeText={setReplyText}
                onFocus={() => setPaused(true)}
                onBlur={() => setPaused(false)}
                selectionColor="white"
              />
            </View>
            <View style={styles.emojiRow}>
              {['❤️', '😮', '😂', '😢', '👏', '🔥'].map((emoji) => (
                <Pressable key={emoji} style={styles.emojiBtn}>
                  <Text style={styles.emoji}>{emoji}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        </SafeAreaView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  storyContainer: {
    flex: 1,
  },
  storyMedia: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#111',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
  },
  progressContainer: {
    flexDirection: 'row',
    paddingHorizontal: 8,
    paddingTop: 8,
    gap: 4,
  },
  progressTrack: {
    flex: 1,
    height: 2,
    backgroundColor: 'rgba(255,255,255,0.4)',
    borderRadius: 1,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: 'white',
  },
  storyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingTop: 8,
    paddingBottom: 4,
    gap: 10,
  },
  storyHeaderInfo: {
    flex: 1,
  },
  storyUsername: {
    color: 'white',
    fontWeight: '600',
    fontSize: 13,
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  storyTime: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 11,
  },
  replyBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },
  replyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingBottom: 16,
    gap: 8,
    flexWrap: 'wrap',
  },
  replyInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.5)',
    borderRadius: 24,
    paddingHorizontal: 16,
    paddingVertical: 10,
    minWidth: 120,
  },
  replyTextInput: {
    color: 'white',
    fontSize: 14,
  },
  emojiRow: {
    flexDirection: 'row',
    gap: 8,
  },
  emojiBtn: {
    padding: 4,
  },
  emoji: {
    fontSize: 24,
  },
});

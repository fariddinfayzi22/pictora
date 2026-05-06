import React from 'react';
import { View, Pressable, Dimensions, StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { colors } from '@/lib/constants';
import type { Post } from '@/types/database';
import Svg, { Path } from 'react-native-svg';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const ITEM_SIZE = (SCREEN_WIDTH - 2) / 3;

interface ProfileGridProps {
  posts: Post[];
}

function MultiIcon() {
  return (
    <View style={styles.multiIcon}>
      <Svg width={16} height={16} viewBox="0 0 24 24" fill="white">
        <Path d="M2 6a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6z" />
        <Path
          d="M14.5 4H16a2 2 0 0 1 2 2v1.5"
          stroke="white"
          strokeWidth="1.5"
          fill="none"
        />
        <Path
          d="M18 11.5V16a2 2 0 0 1-2 2h-1.5"
          stroke="white"
          strokeWidth="1.5"
          fill="none"
        />
      </Svg>
    </View>
  );
}

export function ProfileGrid({ posts }: ProfileGridProps) {
  return (
    <View style={styles.grid}>
      {posts.map((post, i) => (
        <Pressable
          key={post.id}
          style={[
            styles.item,
            i % 3 !== 0 && styles.gapLeft,
            i >= 3 && styles.gapTop,
          ]}
          onPress={() => router.push(`/post/${post.id}`)}
        >
          <Image
            source={{ uri: post.media_urls[0] }}
            style={styles.image}
            contentFit="cover"
            transition={150}
          />
          {post.media_urls.length > 1 && <MultiIcon />}
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  item: {
    width: ITEM_SIZE,
    height: ITEM_SIZE,
    position: 'relative',
  },
  gapLeft: {
    marginLeft: 1,
  },
  gapTop: {
    marginTop: 1,
  },
  image: {
    width: '100%',
    height: '100%',
    backgroundColor: colors.border,
  },
  multiIcon: {
    position: 'absolute',
    top: 6,
    right: 6,
  },
});

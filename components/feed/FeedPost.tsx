import React, { useCallback, useState } from 'react';
import { View, StyleSheet, ActionSheetIOS, Platform, Alert } from 'react-native';
import { PostHeader } from './PostHeader';
import { PostMedia } from './PostMedia';
import { PostActions } from './PostActions';
import { PostLikes } from './PostLikes';
import { PostCaption } from './PostCaption';
import { PostCommentPreview } from './PostCommentPreview';
import { PostTimestamp } from './PostTimestamp';
import { useLike } from '@/hooks/useLike';
import { useToggleSave } from '@/hooks/usePost';
import { useAuthStore } from '@/stores/authStore';
import { colors } from '@/lib/constants';
import type { PostWithProfile } from '@/types/database';

interface FeedPostProps {
  post: PostWithProfile;
}

export function FeedPost({ post }: FeedPostProps) {
  const { user } = useAuthStore();
  const { isLiked, count: likeCount, toggleLike } = useLike(
    post.id,
    post.is_liked ?? false,
    post.likes_count
  );
  const [isSaved, setIsSaved] = useState(post.is_saved ?? false);
  const { mutate: toggleSave } = useToggleSave(post.id);

  const handleSave = useCallback(() => {
    const newSaved = !isSaved;
    setIsSaved(newSaved);
    toggleSave(newSaved);
  }, [isSaved, toggleSave]);

  const handleOptions = useCallback(() => {
    const isOwner = user?.id === post.user_id;
    const options = isOwner
      ? ['Delete Post', 'Edit Caption', 'Cancel']
      : ['Report', 'Unfollow', 'Cancel'];

    if (Platform.OS === 'ios') {
      ActionSheetIOS.showActionSheetWithOptions(
        {
          options,
          cancelButtonIndex: options.length - 1,
          destructiveButtonIndex: 0,
          userInterfaceStyle: 'dark',
        },
        () => {}
      );
    } else {
      Alert.alert('Post Options', '', options.map((o) => ({ text: o, style: 'default' })));
    }
  }, [user?.id, post.user_id]);

  return (
    <View style={styles.container}>
      <PostHeader
        profile={post.profiles}
        locationName={post.location_name || undefined}
        onOptionsPress={handleOptions}
      />
      <PostMedia
        mediaUrls={post.media_urls}
        mediaTypes={post.media_types}
        onDoubleTap={() => { if (!isLiked) toggleLike(); }}
      />
      <PostActions
        postId={post.id}
        isLiked={isLiked}
        isSaved={isSaved}
        onLike={toggleLike}
        onSave={handleSave}
        disableComments={post.disable_comments}
      />
      <PostLikes
        postId={post.id}
        count={likeCount}
        hideLikeCount={post.hide_like_count}
      />
      <PostCaption profile={post.profiles} caption={post.caption} />
      <PostCommentPreview postId={post.id} commentsCount={post.comments_count} />
      <PostTimestamp date={post.created_at} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surface,
    marginBottom: 2,
  },
});

import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TextInput,
  Pressable,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, router } from 'expo-router';
import { Avatar } from '@/components/shared/Avatar';
import { VerifiedBadge } from '@/components/shared/VerifiedBadge';
import { useComments, useAddComment } from '@/hooks/useComments';
import { useAuthStore } from '@/stores/authStore';
import { formatTimeAgo } from '@/lib/formatters';
import { colors, typography } from '@/lib/constants';
import type { CommentWithProfile } from '@/types/database';
import Svg, { Path } from 'react-native-svg';

function CloseIcon() {
  return (
    <Svg width={24} height={24} viewBox="0 0 24 24">
      <Path d="M18 6 6 18M6 6l12 12" stroke={colors.primaryText} strokeWidth="2" strokeLinecap="round" />
    </Svg>
  );
}

function CommentItem({ comment }: { comment: CommentWithProfile }) {
  return (
    <View style={styles.commentItem}>
      <Avatar uri={comment.profiles.avatar_url} size={32} />
      <View style={styles.commentContent}>
        <Text style={styles.commentText}>
          <Text style={styles.commentUsername}>{comment.profiles.username} </Text>
          {comment.text}
        </Text>
        <View style={styles.commentMeta}>
          <Text style={styles.commentTime}>{formatTimeAgo(comment.created_at)}</Text>
          {comment.likes_count > 0 && (
            <Text style={styles.commentLikes}>{comment.likes_count} likes</Text>
          )}
          <Pressable>
            <Text style={styles.replyButton}>Reply</Text>
          </Pressable>
        </View>
      </View>
      <Pressable style={styles.heartButton} hitSlop={8}>
        <Svg width={16} height={16} viewBox="0 0 24 24">
          <Path
            d="M12 21.593c-5.63-5.539-11-10.297-11-14.402 0-3.791 3.068-5.191 5.281-5.191 1.312 0 4.151.501 5.719 4.457 1.59-3.968 4.464-4.447 5.726-4.447 2.54 0 5.274 1.621 5.274 5.181 0 4.069-5.136 8.625-11 14.402z"
            stroke={colors.secondaryText}
            strokeWidth="2"
            fill={comment.is_liked ? colors.like : 'none'}
          />
        </Svg>
      </Pressable>
    </View>
  );
}

export default function CommentsScreen() {
  const { postId, type } = useLocalSearchParams<{ postId: string; type?: string }>();
  const commentType = type === 'reel' ? 'reel' : 'post';
  const { user } = useAuthStore();
  const { data: comments, isLoading } = useComments(postId, commentType);
  const { mutate: addComment, isPending } = useAddComment();
  const [text, setText] = useState('');

  const handleSubmit = useCallback(() => {
    if (!text.trim()) return;
    addComment({ id: postId, text: text.trim(), type: commentType });
    setText('');
  }, [text, postId, commentType, addComment]);

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <View style={styles.dragHandle} />
        <Text style={styles.title}>Comments</Text>
        <Pressable onPress={() => router.back()} hitSlop={8}>
          <CloseIcon />
        </Pressable>
      </View>

      {isLoading ? (
        <ActivityIndicator color={colors.primary} style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={comments}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <CommentItem comment={item} />}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      )}

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <View style={styles.inputRow}>
          <Avatar uri={user?.avatar_url} size={32} />
          <TextInput
            style={styles.input}
            placeholder="Add a comment..."
            placeholderTextColor={colors.secondaryText}
            value={text}
            onChangeText={setText}
            multiline
            maxLength={2200}
            selectionColor={colors.primary}
          />
          <Pressable
            onPress={handleSubmit}
            disabled={!text.trim() || isPending}
            style={[styles.postButton, !text.trim() && styles.postButtonDisabled]}
          >
            <Text style={styles.postButtonText}>Post</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.surfaceElevated },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  dragHandle: { width: 1 },
  title: { ...typography.headerTitle, color: colors.primaryText },
  list: { paddingHorizontal: 16, paddingVertical: 8 },
  commentItem: {
    flexDirection: 'row',
    gap: 10,
    paddingVertical: 8,
    alignItems: 'flex-start',
  },
  commentContent: { flex: 1 },
  commentText: { ...typography.body, color: colors.primaryText, lineHeight: 18 },
  commentUsername: { fontWeight: '600' },
  commentMeta: { flexDirection: 'row', gap: 12, marginTop: 4, alignItems: 'center' },
  commentTime: { ...typography.tiny, color: colors.secondaryText },
  commentLikes: { ...typography.tiny, color: colors.secondaryText },
  replyButton: { ...typography.tiny, color: colors.secondaryText, fontWeight: '600' },
  heartButton: { marginTop: 4 },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    backgroundColor: colors.surfaceElevated,
  },
  input: {
    flex: 1,
    color: colors.primaryText,
    fontSize: 14,
    maxHeight: 80,
  },
  postButton: {},
  postButtonDisabled: { opacity: 0.4 },
  postButtonText: { ...typography.button, color: colors.primary },
});

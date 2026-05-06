import React, { useEffect } from 'react';
import { View, Text, FlatList, Pressable, StyleSheet, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Avatar } from '@/components/shared/Avatar';
import { Image } from 'expo-image';
import { useNotifications, useMarkNotificationsRead } from '@/hooks/useNotifications';
import { formatNotificationTime } from '@/lib/formatters';
import { colors, typography } from '@/lib/constants';
import type { NotificationWithProfile, NotificationType } from '@/types/database';

function notificationText(type: NotificationType, username: string): string {
  switch (type) {
    case 'like': return `${username} liked your photo.`;
    case 'comment': return `${username} commented on your photo.`;
    case 'follow': return `${username} started following you.`;
    case 'follow_request': return `${username} requested to follow you.`;
    case 'mention': return `${username} mentioned you in a comment.`;
    case 'tag': return `${username} tagged you in a photo.`;
    case 'reel_like': return `${username} liked your reel.`;
    default: return `${username} interacted with your content.`;
  }
}

function NotificationItem({ notification }: { notification: NotificationWithProfile }) {
  const username = notification.sender?.username ?? 'Someone';

  return (
    <Pressable
      style={[styles.item, !notification.is_read && styles.unread]}
      onPress={() => {
        if (notification.post_id) router.push(`/post/${notification.post_id}`);
        else if (notification.sender) router.push(`/user/${notification.sender.username}`);
      }}
    >
      <Avatar uri={notification.sender?.avatar_url} size={44} />
      <View style={styles.itemContent}>
        <Text style={styles.itemText}>
          <Text style={styles.username}>{username}</Text>
          {' '}
          {notificationText(notification.type, username).replace(username + ' ', '')}
        </Text>
        <Text style={styles.time}>{formatNotificationTime(notification.created_at)}</Text>
      </View>
      {notification.post?.media_urls[0] && (
        <Image
          source={{ uri: notification.post.media_urls[0] }}
          style={styles.postThumb}
          contentFit="cover"
        />
      )}
    </Pressable>
  );
}

export default function NotificationsScreen() {
  const { data, isLoading } = useNotifications();
  const { mutate: markRead } = useMarkNotificationsRead();

  useEffect(() => {
    markRead();
  }, []);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} hitSlop={8}>
          <Text style={styles.back}>‹</Text>
        </Pressable>
        <Text style={styles.title}>Notifications</Text>
        <View style={{ width: 24 }} />
      </View>

      {isLoading ? (
        <ActivityIndicator color={colors.primary} style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={data}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <NotificationItem notification={item} />}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    height: 44,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  back: { fontSize: 28, color: colors.primaryText, width: 24 },
  title: { flex: 1, ...typography.headerTitle, color: colors.primaryText, textAlign: 'center' },
  list: { paddingVertical: 4 },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 10,
  },
  unread: {
    backgroundColor: 'rgba(0,149,246,0.05)',
  },
  itemContent: { flex: 1 },
  itemText: { ...typography.body, color: colors.primaryText, lineHeight: 18 },
  username: { fontWeight: '600' },
  time: { ...typography.tiny, color: colors.secondaryText, marginTop: 2 },
  postThumb: { width: 44, height: 44 },
});

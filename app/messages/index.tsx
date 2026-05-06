import React from 'react';
import { View, Text, FlatList, Pressable, StyleSheet, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Avatar } from '@/components/shared/Avatar';
import { useConversations } from '@/hooks/useMessages';
import { useAuthStore } from '@/stores/authStore';
import { formatNotificationTime } from '@/lib/formatters';
import { colors, typography } from '@/lib/constants';
import type { ConversationWithProfiles } from '@/types/database';
import Svg, { Path } from 'react-native-svg';

function ConversationItem({ conv }: { conv: ConversationWithProfiles }) {
  const { user } = useAuthStore();
  const otherUser = conv.participants.find((p) => p.id !== user?.id) ?? conv.participants[0];

  if (!otherUser) return null;

  return (
    <Pressable
      style={styles.convItem}
      onPress={() => router.push(`/messages/${conv.id}`)}
    >
      <Avatar uri={otherUser.avatar_url} size={56} />
      <View style={styles.convContent}>
        <Text style={styles.convName}>{otherUser.username}</Text>
        <Text style={styles.convLastMsg} numberOfLines={1}>
          {conv.last_message || 'Tap to message'}
        </Text>
      </View>
      {conv.last_message_at && (
        <Text style={styles.convTime}>{formatNotificationTime(conv.last_message_at)}</Text>
      )}
    </Pressable>
  );
}

export default function MessagesScreen() {
  const { data, isLoading } = useConversations();

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} hitSlop={8}>
          <Text style={styles.back}>‹</Text>
        </Pressable>
        <Text style={styles.title}>Messages</Text>
        <Pressable hitSlop={8}>
          <Svg width={24} height={24} viewBox="0 0 24 24">
            <Path d="M12 3a9 9 0 1 0 9 9 9 9 0 0 0-9-9zm0 16a7 7 0 1 1 7-7 7 7 0 0 1-7 7zm1-11h-2v3H8v2h3v3h2v-3h3v-2h-3z" fill={colors.primaryText} />
          </Svg>
        </Pressable>
      </View>

      {isLoading ? (
        <ActivityIndicator color={colors.primary} style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={data}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <ConversationItem conv={item} />}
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
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    height: 44,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  back: { fontSize: 28, color: colors.primaryText },
  title: { ...typography.headerTitle, color: colors.primaryText },
  convItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    gap: 12,
  },
  convContent: { flex: 1 },
  convName: { ...typography.username, color: colors.primaryText },
  convLastMsg: { ...typography.small, color: colors.secondaryText, marginTop: 2 },
  convTime: { ...typography.tiny, color: colors.secondaryText },
});

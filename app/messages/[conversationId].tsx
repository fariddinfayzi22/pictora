import React, { useState, useRef } from 'react';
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
import { useQuery } from '@tanstack/react-query';
import { Avatar } from '@/components/shared/Avatar';
import { useMessages, useSendMessage } from '@/hooks/useMessages';
import { useAuthStore } from '@/stores/authStore';
import { supabase } from '@/lib/supabase';
import { colors, typography } from '@/lib/constants';
import type { MessageWithProfile } from '@/types/database';
import Svg, { Path } from 'react-native-svg';

type Participant = {
  id: string;
  username: string;
  avatar_url: string;
  full_name: string;
};

function MessageBubble({ message, isOwn }: { message: MessageWithProfile; isOwn: boolean }) {
  return (
    <View style={[styles.bubbleWrapper, isOwn && styles.bubbleWrapperOwn]}>
      {!isOwn && <Avatar uri={message.sender.avatar_url} size={28} />}
      <View style={[styles.bubble, isOwn ? styles.bubbleOwn : styles.bubbleOther]}>
        {message.is_deleted ? (
          <Text style={styles.deletedText}>Message deleted</Text>
        ) : (
          <Text style={[styles.bubbleText, isOwn && styles.bubbleTextOwn]}>
            {message.text}
          </Text>
        )}
      </View>
    </View>
  );
}

export default function ChatScreen() {
  const { conversationId } = useLocalSearchParams<{ conversationId: string }>();
  const { user } = useAuthStore();
  const { data: messages, isLoading } = useMessages(conversationId);
  const { mutate: sendMessage, isPending } = useSendMessage();
  const [text, setText] = useState('');
  const flatListRef = useRef<FlatList>(null);

  const { data: otherParticipant } = useQuery<Participant | null>({
    queryKey: ['conversation-participant', conversationId],
    queryFn: async () => {
      const { data: conv } = await supabase
        .from('conversations')
        .select('participant_ids')
        .eq('id', conversationId)
        .single();

      if (!conv) return null;
      const otherIds = (conv.participant_ids as string[]).filter((id) => id !== user?.id);
      if (otherIds.length === 0) return null;

      const { data: profiles } = await supabase
        .from('profiles')
        .select('id,username,avatar_url,full_name')
        .in('id', otherIds)
        .limit(1);

      return (profiles?.[0] as Participant) ?? null;
    },
    enabled: !!conversationId && !!user,
  });

  const handleSend = () => {
    if (!text.trim()) return;
    sendMessage({ conversationId, text: text.trim() });
    setText('');
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} hitSlop={8}>
          <Text style={styles.back}>‹</Text>
        </Pressable>
        {otherParticipant ? (
          <Pressable
            style={styles.headerUser}
            onPress={() => router.push(`/user/${otherParticipant.username}`)}
          >
            <Avatar uri={otherParticipant.avatar_url} size={28} />
            <Text style={styles.title}>{otherParticipant.username}</Text>
          </Pressable>
        ) : (
          <Text style={styles.title}>Chat</Text>
        )}
        <View style={{ width: 24 }} />
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={0}
      >
        {isLoading ? (
          <ActivityIndicator color={colors.primary} style={{ marginTop: 40 }} />
        ) : (
          <FlatList
            ref={flatListRef}
            data={messages}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <MessageBubble message={item} isOwn={item.sender_id === user?.id} />
            )}
            contentContainerStyle={styles.messageList}
            showsVerticalScrollIndicator={false}
            onContentSizeChange={() => flatListRef.current?.scrollToEnd()}
          />
        )}

        <View style={styles.inputBar}>
          <View style={styles.inputWrapper}>
            <TextInput
              style={styles.input}
              placeholder="Message..."
              placeholderTextColor={colors.secondaryText}
              value={text}
              onChangeText={setText}
              multiline
              maxLength={2200}
              selectionColor={colors.primary}
            />
          </View>
          <Pressable
            onPress={handleSend}
            disabled={!text.trim() || isPending}
            style={[styles.sendButton, !text.trim() && styles.sendDisabled]}
          >
            <Text style={styles.sendText}>Send</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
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
  headerUser: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  title: { flex: 1, ...typography.headerTitle, color: colors.primaryText, textAlign: 'center' },
  messageList: { padding: 16, gap: 8, flexGrow: 1, justifyContent: 'flex-end' },
  bubbleWrapper: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
    marginBottom: 4,
  },
  bubbleWrapperOwn: { justifyContent: 'flex-end' },
  bubble: {
    maxWidth: '75%',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 20,
  },
  bubbleOwn: {
    backgroundColor: colors.primary,
    borderBottomRightRadius: 4,
  },
  bubbleOther: {
    backgroundColor: colors.border,
    borderBottomLeftRadius: 4,
  },
  bubbleText: { ...typography.body, color: colors.primaryText },
  bubbleTextOwn: { color: 'white' },
  deletedText: { ...typography.body, color: colors.secondaryText, fontStyle: 'italic' },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    gap: 8,
  },
  inputWrapper: {
    flex: 1,
    backgroundColor: colors.border,
    borderRadius: 24,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  input: { color: colors.primaryText, fontSize: 14, maxHeight: 80 },
  sendButton: {},
  sendDisabled: { opacity: 0.4 },
  sendText: { ...typography.button, color: colors.primary },
});

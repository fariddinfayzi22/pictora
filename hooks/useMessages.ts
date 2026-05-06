import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuthStore } from '@/stores/authStore';
import type { ConversationWithProfiles, MessageWithProfile } from '@/types/database';

export function useConversations() {
  const { user } = useAuthStore();

  return useQuery({
    queryKey: ['conversations', user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('conversations')
        .select('*')
        .contains('participant_ids', [user!.id])
        .order('last_message_at', { ascending: false });

      if (error) throw error;

      const conversations = await Promise.all(
        (data ?? []).map(async (conv) => {
          const otherIds = conv.participant_ids.filter((id: string) => id !== user!.id);
          const { data: participants } = await supabase
            .from('profiles')
            .select('id,username,full_name,avatar_url,is_verified')
            .in('id', otherIds);

          return { ...conv, participants: participants ?? [] } as ConversationWithProfiles;
        })
      );

      return conversations;
    },
    enabled: !!user,
  });
}

export function useMessages(conversationId: string) {
  const { user } = useAuthStore();
  const qc = useQueryClient();

  const query = useQuery({
    queryKey: ['messages', conversationId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('messages')
        .select('*, sender:sender_id(id,username,full_name,avatar_url)')
        .eq('conversation_id', conversationId)
        .eq('is_deleted', false)
        .order('created_at', { ascending: true });

      if (error) throw error;
      return (data ?? []) as unknown as MessageWithProfile[];
    },
    enabled: !!conversationId,
  });

  useEffect(() => {
    const channel = supabase
      .channel(`messages:${conversationId}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'messages', filter: `conversation_id=eq.${conversationId}` },
        () => {
          qc.invalidateQueries({ queryKey: ['messages', conversationId] });
        }
      )
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [conversationId]);

  return query;
}

export function useSendMessage() {
  const { user } = useAuthStore();
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async ({ conversationId, text }: { conversationId: string; text: string }) => {
      if (!user) throw new Error('Not authenticated');
      const { error } = await supabase.from('messages').insert({
        conversation_id: conversationId,
        sender_id: user.id,
        text,
        media_url: null,
        media_type: null,
        shared_post_id: null,
        shared_reel_id: null,
        reaction: null,
        is_read: false,
        is_deleted: false,
        reply_to_id: null,
      });
      if (error) throw error;
      await supabase
        .from('conversations')
        .update({ last_message: text, last_message_at: new Date().toISOString(), last_message_sender_id: user.id })
        .eq('id', conversationId);
    },
    onSuccess: (_data, { conversationId }) => {
      qc.invalidateQueries({ queryKey: ['messages', conversationId] });
      qc.invalidateQueries({ queryKey: ['conversations', user?.id] });
    },
  });
}

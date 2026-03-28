/**
 * Messages Hooks
 * Fetches and manages conversations and messages
 *
 * Uses CometChat for real-time messaging when available,
 * falls back to Parse Cloud functions for data persistence
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useEffect, useCallback } from 'react';
import Parse from '@/lib/parse';
import { useAuthStore } from '@/store/authStore';
import { useMessagingStore } from '@/store/messagingStore';
import * as CometChatService from '@/lib/cometchat';
import type { Conversation, Message, ConversationDetails, MessageableUser } from '@/types';

interface ConversationsResponse {
  conversations: Conversation[];
}

interface MessagesResponse {
  messages: Message[];
}

interface ConversationDetailsResponse extends ConversationDetails {}

interface MessageableUsersResponse {
  users: MessageableUser[];
}

interface SharedGroupsResponse {
  groups: Array<{ id: string; name: string; imageUrl?: string | null }>;
}

/**
 * Get all conversations for the current user
 */
export function useConversations(type?: 'direct' | 'group' | 'prayer') {
  const { church } = useAuthStore();
  const churchId = church?.id;

  return useQuery<ConversationsResponse>({
    queryKey: ['conversations', churchId, type],
    queryFn: async () => {
      if (!churchId) return { conversations: [] };
      try {
        const result = await Parse.Cloud.run('getConversations', { churchId, type });
        return result as ConversationsResponse;
      } catch (error) {
        console.warn('getConversations error:', error);
        return { conversations: [] };
      }
    },
    enabled: !!churchId,
    staleTime: 30 * 1000,
    refetchInterval: 30 * 1000, // Poll every 30 seconds for new messages
  });
}

/**
 * Get messages in a conversation
 */
export function useMessages(conversationId: string | undefined, before?: string) {
  const { church } = useAuthStore();
  const churchId = church?.id;

  return useQuery<MessagesResponse>({
    queryKey: ['messages', churchId, conversationId, before],
    queryFn: async () => {
      if (!churchId || !conversationId) return { messages: [] };
      try {
        const result = await Parse.Cloud.run('getMessages', { churchId, conversationId, before });
        return result as MessagesResponse;
      } catch (error) {
        console.warn('getMessages error:', error);
        return { messages: [] };
      }
    },
    enabled: !!churchId && !!conversationId,
    staleTime: 10 * 1000,
    refetchInterval: 10 * 1000, // Poll every 10 seconds for new messages
  });
}

/**
 * Get conversation details
 */
export function useConversationDetails(conversationId: string | undefined) {
  const { church } = useAuthStore();
  const churchId = church?.id;

  return useQuery<ConversationDetailsResponse | null>({
    queryKey: ['conversationDetails', churchId, conversationId],
    queryFn: async () => {
      if (!churchId || !conversationId) return null;
      try {
        const result = await Parse.Cloud.run('getConversationDetails', { churchId, conversationId });
        return result as ConversationDetailsResponse;
      } catch (error) {
        console.warn('getConversationDetails error:', error);
        return null;
      }
    },
    enabled: !!churchId && !!conversationId,
    staleTime: 60 * 1000,
  });
}

/**
 * Get users that can be messaged (share groups with current user)
 */
export function useMessageableUsers(search?: string) {
  const { church } = useAuthStore();
  const churchId = church?.id;

  return useQuery<MessageableUsersResponse>({
    queryKey: ['messageableUsers', churchId, search],
    queryFn: async () => {
      if (!churchId) return { users: [] };
      try {
        const result = await Parse.Cloud.run('getMessageableUsers', { churchId, search });
        return result as MessageableUsersResponse;
      } catch (error) {
        console.warn('getMessageableUsers error:', error);
        return { users: [] };
      }
    },
    enabled: !!churchId,
    staleTime: 60 * 1000,
  });
}

/**
 * Get shared groups with another user
 */
export function useSharedGroups(profileId: string | undefined) {
  const { church } = useAuthStore();
  const churchId = church?.id;

  return useQuery<SharedGroupsResponse>({
    queryKey: ['sharedGroups', churchId, profileId],
    queryFn: async () => {
      if (!churchId || !profileId) return { groups: [] };
      try {
        const result = await Parse.Cloud.run('getSharedGroups', { churchId, profileId });
        return result as SharedGroupsResponse;
      } catch (error) {
        console.warn('getSharedGroups error:', error);
        return { groups: [] };
      }
    },
    enabled: !!churchId && !!profileId,
    staleTime: 60 * 1000,
  });
}

/**
 * Get unread message count
 */
export function useUnreadCount() {
  const { church } = useAuthStore();
  const churchId = church?.id;

  return useQuery<{ unreadCount: number }>({
    queryKey: ['unreadCount', churchId],
    queryFn: async () => {
      if (!churchId) return { unreadCount: 0 };
      try {
        const result = await Parse.Cloud.run('getUnreadCount', { churchId });
        return result as { unreadCount: number };
      } catch (error) {
        console.warn('getUnreadCount error:', error);
        return { unreadCount: 0 };
      }
    },
    enabled: !!churchId,
    staleTime: 30 * 1000,
    refetchInterval: 30 * 1000,
  });
}

/**
 * Send a message
 */
export function useSendMessage(conversationId: string) {
  const { church } = useAuthStore();
  const churchId = church?.id;
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (text: string) => {
      if (!churchId) throw new Error('No church selected');
      return await Parse.Cloud.run('sendMessage', { churchId, conversationId, text });
    },
    onSuccess: () => {
      // Invalidate messages for this conversation
      queryClient.invalidateQueries({ queryKey: ['messages', churchId, conversationId] });
      // Also update conversation list
      queryClient.invalidateQueries({ queryKey: ['conversations', churchId] });
    },
  });
}

/**
 * Get or create a DM conversation
 */
export function useCreateDMConversation() {
  const { church } = useAuthStore();
  const churchId = church?.id;
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (recipientProfileId: string) => {
      if (!churchId) throw new Error('No church selected');
      return await Parse.Cloud.run('getOrCreateDMConversation', { churchId, recipientProfileId });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['conversations', churchId] });
    },
  });
}

/**
 * Get group conversation
 */
export function useGetGroupConversation() {
  const { church } = useAuthStore();
  const churchId = church?.id;
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (groupId: string) => {
      if (!churchId) throw new Error('No church selected');
      return await Parse.Cloud.run('getGroupConversation', { churchId, groupId });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['conversations', churchId] });
    },
  });
}

/**
 * Create a prayer request conversation
 */
export function useCreatePrayerConversation() {
  const { church } = useAuthStore();
  const churchId = church?.id;
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ text, isAnonymous = false }: { text: string; isAnonymous?: boolean }) => {
      if (!churchId) throw new Error('No church selected');
      return await Parse.Cloud.run('createPrayerConversation', { churchId, text, isAnonymous });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['conversations', churchId] });
    },
  });
}

/**
 * Refresh conversations
 */
export function useRefreshConversations() {
  const queryClient = useQueryClient();
  const { church } = useAuthStore();

  return async () => {
    await Promise.all([
      queryClient.refetchQueries({ queryKey: ['conversations', church?.id] }),
      queryClient.refetchQueries({ queryKey: ['unreadCount', church?.id] }),
    ]);
  };
}

/**
 * Initialize CometChat for real-time messaging
 * Call this once when the app loads and user is authenticated
 */
export function useCometChatInit() {
  const { church, user } = useAuthStore();
  const { initialize, isInitialized, isInitializing, initError } = useMessagingStore();

  useEffect(() => {
    if (church?.id && user && !isInitialized && !isInitializing) {
      initialize(church.id);
    }
  }, [church?.id, user, isInitialized, isInitializing, initialize]);

  return { isInitialized, isInitializing, initError };
}

/**
 * Real-time message listener for a specific conversation
 * Uses CometChat SDK for real-time updates
 */
export function useRealTimeMessages(
  conversationId: string | undefined,
  _receiverType: 'user' | 'group' = 'user'
) {
  const queryClient = useQueryClient();
  const { church } = useAuthStore();
  const { isInitialized } = useMessagingStore();

  useEffect(() => {
    if (!conversationId || !isInitialized) return;

    const listenerId = `conversation-${conversationId}`;

    CometChatService.addMessageListener(
      listenerId,
      (message) => {
        // Check if message is for this conversation
        const isForThisConversation =
          message.receiverId === conversationId ||
          message.sender.uid === conversationId;

        if (isForThisConversation) {
          // Invalidate messages query to refetch
          queryClient.invalidateQueries({
            queryKey: ['messages', church?.id, conversationId],
          });
        }

        // Always update conversations list
        queryClient.invalidateQueries({
          queryKey: ['conversations', church?.id],
        });
        queryClient.invalidateQueries({
          queryKey: ['unreadCount', church?.id],
        });
      },
      // Typing started
      (indicator) => {
        console.log('[CometChat] Typing started:', indicator.sender.name);
      },
      // Typing ended
      (indicator) => {
        console.log('[CometChat] Typing ended:', indicator.sender.name);
      }
    );

    return () => {
      CometChatService.removeMessageListener(listenerId);
    };
  }, [conversationId, isInitialized, queryClient, church?.id]);
}

/**
 * Typing indicator hook
 */
export function useTypingIndicator(
  receiverId: string | undefined,
  receiverType: 'user' | 'group' = 'user'
) {
  const { isInitialized } = useMessagingStore();

  const startTyping = useCallback(() => {
    if (receiverId && isInitialized) {
      CometChatService.startTyping(receiverId, receiverType);
    }
  }, [receiverId, receiverType, isInitialized]);

  const endTyping = useCallback(() => {
    if (receiverId && isInitialized) {
      CometChatService.endTyping(receiverId, receiverType);
    }
  }, [receiverId, receiverType, isInitialized]);

  return { startTyping, endTyping };
}

/**
 * Get CometChat unread count (real-time)
 */
export function useCometChatUnreadCount() {
  const { isInitialized, unreadCount, refreshUnreadCount } = useMessagingStore();

  useEffect(() => {
    if (isInitialized) {
      refreshUnreadCount();
    }
  }, [isInitialized, refreshUnreadCount]);

  return unreadCount;
}

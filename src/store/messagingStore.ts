/**
 * Messaging Store (Zustand)
 * Manages real-time messaging state with CometChat
 *
 * This store handles:
 * - CometChat initialization
 * - Real-time message listeners
 * - Conversation state
 * - Typing indicators
 * - Unread counts
 */

import { create } from 'zustand';
import * as CometChatService from '@/lib/cometchat';
import type {
  CometChatConversation,
  CometChatMessage,
  CometChatUser,
  CometChatAuthResponse,
} from '@/lib/cometchat';

interface TypingIndicator {
  sender: CometChatUser;
  receiverId: string;
  receiverType: string;
}

interface MessagingState {
  // State
  isInitialized: boolean;
  isInitializing: boolean;
  initError: string | null;
  authState: CometChatAuthResponse | null;

  // Conversations
  conversations: CometChatConversation[];
  activeConversationId: string | null;
  activeMessages: CometChatMessage[];

  // Real-time
  typingIndicators: Map<string, TypingIndicator>;
  unreadCount: { users: number; groups: number; total: number };

  // Actions
  initialize: (churchId: string) => Promise<boolean>;
  logout: () => Promise<void>;
  loadConversations: () => Promise<void>;
  loadMessages: (receiverId: string, receiverType: 'user' | 'group') => Promise<void>;
  sendMessage: (receiverId: string, receiverType: 'user' | 'group', text: string) => Promise<CometChatMessage | null>;
  setActiveConversation: (conversationId: string | null) => void;
  startTyping: (receiverId: string, receiverType: 'user' | 'group') => void;
  endTyping: (receiverId: string, receiverType: 'user' | 'group') => void;
  refreshUnreadCount: () => Promise<void>;
}

export const useMessagingStore = create<MessagingState>()((set, get) => ({
  // Initial state
  isInitialized: false,
  isInitializing: false,
  initError: null,
  authState: null,
  conversations: [],
  activeConversationId: null,
  activeMessages: [],
  typingIndicators: new Map(),
  unreadCount: { users: 0, groups: 0, total: 0 },

  // Initialize CometChat
  initialize: async (churchId: string) => {
    if (get().isInitialized || get().isInitializing) {
      return get().isInitialized;
    }

    set({ isInitializing: true, initError: null });

    try {
      // Get auth credentials from backend
      const auth = await CometChatService.getCometChatAuth(churchId);
      set({ authState: auth });

      // Initialize CometChat SDK
      const success = await CometChatService.initializeCometChat(auth);

      if (success) {
        // Set up message listener
        await CometChatService.addMessageListener(
          'global-listener',
          (message) => {
            // Add new message to active conversation if it matches
            const state = get();
            if (state.activeConversationId) {
              const isForActiveConversation =
                message.receiverId === state.activeConversationId ||
                message.sender.uid === state.activeConversationId;

              if (isForActiveConversation) {
                set({ activeMessages: [...state.activeMessages, message] });
              }
            }
            // Refresh conversations to update last message
            get().loadConversations();
            get().refreshUnreadCount();
          },
          (indicator) => {
            // Typing started
            const indicators = new Map(get().typingIndicators);
            indicators.set(indicator.sender.uid, indicator);
            set({ typingIndicators: indicators });
          },
          (indicator) => {
            // Typing ended
            const indicators = new Map(get().typingIndicators);
            indicators.delete(indicator.sender.uid);
            set({ typingIndicators: indicators });
          }
        );

        set({ isInitialized: true, isInitializing: false });

        // Load initial data
        await get().loadConversations();
        await get().refreshUnreadCount();

        return true;
      } else {
        set({ initError: 'Failed to initialize CometChat', isInitializing: false });
        return false;
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      console.error('[MessagingStore] Initialize failed:', message);
      set({ initError: message, isInitializing: false });
      return false;
    }
  },

  // Logout
  logout: async () => {
    await CometChatService.removeMessageListener('global-listener');
    await CometChatService.logout();
    set({
      isInitialized: false,
      authState: null,
      conversations: [],
      activeConversationId: null,
      activeMessages: [],
      typingIndicators: new Map(),
      unreadCount: { users: 0, groups: 0, total: 0 },
    });
  },

  // Load conversations
  loadConversations: async () => {
    if (!get().isInitialized) return;
    const conversations = await CometChatService.getConversations();
    set({ conversations });
  },

  // Load messages for a conversation
  loadMessages: async (receiverId: string, receiverType: 'user' | 'group') => {
    if (!get().isInitialized) return;
    const messages = await CometChatService.getMessages(receiverId, receiverType);
    set({ activeMessages: messages, activeConversationId: receiverId });
  },

  // Send a message
  sendMessage: async (receiverId: string, receiverType: 'user' | 'group', text: string) => {
    if (!get().isInitialized) return null;
    const message = await CometChatService.sendMessage(receiverId, receiverType, text);
    if (message) {
      set({ activeMessages: [...get().activeMessages, message] });
    }
    return message;
  },

  // Set active conversation
  setActiveConversation: (conversationId: string | null) => {
    set({ activeConversationId: conversationId, activeMessages: [] });
  },

  // Start typing indicator
  startTyping: (receiverId: string, receiverType: 'user' | 'group') => {
    CometChatService.startTyping(receiverId, receiverType);
  },

  // End typing indicator
  endTyping: (receiverId: string, receiverType: 'user' | 'group') => {
    CometChatService.endTyping(receiverId, receiverType);
  },

  // Refresh unread count
  refreshUnreadCount: async () => {
    if (!get().isInitialized) return;
    const unreadCount = await CometChatService.getUnreadMessageCount();
    set({ unreadCount });
  },
}));


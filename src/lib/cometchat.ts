/**
 * CometChat Service for Gather App
 * Handles initialization, messaging, and conversations
 *
 * CometChat is used for all in-app messaging:
 * - Direct messages (1:1)
 * - Group chats
 * - Read receipts
 * - Typing indicators
 * - Reactions (future)
 */

import Parse from '@/lib/parse';

// Types
export interface CometChatAuthResponse {
  appId: string;
  region: string;
  uid: string;
  authToken: string;
  displayName: string;
}

export interface CometChatUser {
  uid: string;
  name: string;
  avatar?: string;
  status?: string;
  lastActiveAt?: number;
}

export interface CometChatMessage {
  id: string;
  sender: CometChatUser;
  receiverId: string;
  receiverType: 'user' | 'group';
  type: 'text' | 'media' | 'custom';
  text?: string;
  sentAt: Date;
  readAt?: Date;
  deliveredAt?: Date;
  editedAt?: Date;
  deletedAt?: Date;
  reactions?: Record<string, string[]>;
}

export interface CometChatConversation {
  conversationId: string;
  conversationType: 'user' | 'group';
  conversationWith: CometChatUser | CometChatGroup;
  lastMessage?: CometChatMessage;
  unreadMessageCount: number;
}

export interface CometChatGroup {
  guid: string;
  name: string;
  icon?: string;
  description?: string;
  membersCount?: number;
  type: 'public' | 'private' | 'password';
}

// State
let _authState: CometChatAuthResponse | null = null;
let _isInitialized = false;
let _isInitializing = false;
let _initPromise: Promise<boolean> | null = null;
let _messageListeners: Map<string, (message: CometChatMessage) => void> = new Map();

/**
 * Get CometChat authentication credentials from backend
 */
export async function getCometChatAuth(churchId: string): Promise<CometChatAuthResponse> {
  const result = await Parse.Cloud.run('getCometChatAuth', { churchId });
  _authState = result as CometChatAuthResponse;
  return _authState;
}

/**
 * Ensure the current user is registered in CometChat
 */
export async function ensureCometChatUser(churchId: string): Promise<{ success: boolean; uid?: string }> {
  try {
    const result = await Parse.Cloud.run('ensureCometChatUser', { churchId });
    return result;
  } catch (error) {
    console.error('Failed to ensure CometChat user:', error);
    return { success: false };
  }
}

/**
 * Initialize CometChat SDK
 * Call this after getting auth credentials
 */
export async function initializeCometChat(auth: CometChatAuthResponse): Promise<boolean> {
  // Already initialized
  if (_isInitialized) {
    return true;
  }

  // Already initializing - return the existing promise
  if (_isInitializing && _initPromise) {
    return _initPromise;
  }

  _isInitializing = true;

  _initPromise = (async () => {
    try {
      // Dynamic import to avoid issues if SDK not installed
      const { CometChat } = await import('@cometchat/chat-sdk-javascript');

      const appSetting = new CometChat.AppSettingsBuilder()
        .subscribePresenceForAllUsers()
        .setRegion(auth.region)
        .autoEstablishSocketConnection(true)
        .build();

      await CometChat.init(auth.appId, appSetting);

      // Login with auth token
      await CometChat.login(auth.authToken);

      _isInitialized = true;
      _isInitializing = false;
      console.log('[CometChat] Initialized successfully');
      return true;
    } catch (error: unknown) {
      const err = error as { code?: string; name?: string; message?: string };
      // Handle "already logged in" as success
      if (err.code === 'LOGIN_IN_PROGRESS' || err.name === 'LOGIN_IN_PROGRESS') {
        console.log('[CometChat] Login already in progress, waiting...');
        await new Promise(resolve => setTimeout(resolve, 1000));
        _isInitializing = false;
        return _isInitialized;
      }
      console.error('[CometChat] Initialization failed:', err);
      _isInitialized = false;
      _isInitializing = false;
      return false;
    }
  })();

  return _initPromise;
}

/**
 * Check if CometChat is initialized
 */
export function isInitialized(): boolean {
  return _isInitialized;
}

/**
 * Get current auth state
 */
export function getAuthState(): CometChatAuthResponse | null {
  return _authState;
}

// =============================================
// CONVERSATIONS
// =============================================

/**
 * Get all conversations (DMs and groups)
 */
export async function getConversations(limit = 50): Promise<CometChatConversation[]> {
  if (!_isInitialized) {
    console.warn('[CometChat] Not initialized, cannot get conversations');
    return [];
  }

  try {
    const { CometChat } = await import('@cometchat/chat-sdk-javascript');

    const conversationsRequest = new CometChat.ConversationsRequestBuilder()
      .setLimit(limit)
      .build();

    const conversations = await conversationsRequest.fetchNext();

    return conversations.map((conv: any) => ({
      conversationId: conv.getConversationId(),
      conversationType: conv.getConversationType(),
      conversationWith: mapConversationWith(conv),
      lastMessage: conv.getLastMessage() ? mapMessage(conv.getLastMessage()) : undefined,
      unreadMessageCount: conv.getUnreadMessageCount(),
    }));
  } catch (error) {
    console.error('[CometChat] Get conversations failed:', error);
    return [];
  }
}

/**
 * Get conversations of a specific type
 */
export async function getConversationsByType(
  type: 'user' | 'group',
  limit = 50
): Promise<CometChatConversation[]> {
  if (!_isInitialized) {
    return [];
  }

  try {
    const { CometChat } = await import('@cometchat/chat-sdk-javascript');

    const builder = new CometChat.ConversationsRequestBuilder()
      .setLimit(limit)
      .setConversationType(type);

    const conversationsRequest = builder.build();
    const conversations = await conversationsRequest.fetchNext();

    return conversations.map((conv: any) => ({
      conversationId: conv.getConversationId(),
      conversationType: conv.getConversationType(),
      conversationWith: mapConversationWith(conv),
      lastMessage: conv.getLastMessage() ? mapMessage(conv.getLastMessage()) : undefined,
      unreadMessageCount: conv.getUnreadMessageCount(),
    }));
  } catch (error) {
    console.error('[CometChat] Get conversations by type failed:', error);
    return [];
  }
}

/**
 * Get a specific conversation
 */
export async function getConversation(
  conversationWith: string,
  conversationType: 'user' | 'group'
): Promise<CometChatConversation | null> {
  if (!_isInitialized) {
    return null;
  }

  try {
    const { CometChat } = await import('@cometchat/chat-sdk-javascript');

    const conversation = await CometChat.getConversation(conversationWith, conversationType);

    if (!conversation) return null;

    return {
      conversationId: conversation.getConversationId(),
      conversationType: conversation.getConversationType() as 'user' | 'group',
      conversationWith: mapConversationWith(conversation),
      lastMessage: conversation.getLastMessage() ? mapMessage(conversation.getLastMessage()) : undefined,
      unreadMessageCount: conversation.getUnreadMessageCount(),
    };
  } catch (error) {
    console.error('[CometChat] Get conversation failed:', error);
    return null;
  }
}

// =============================================
// MESSAGES
// =============================================

/**
 * Get messages for a conversation
 */
export async function getMessages(
  receiverId: string,
  receiverType: 'user' | 'group',
  limit = 50
): Promise<CometChatMessage[]> {
  if (!_isInitialized) {
    return [];
  }

  try {
    const { CometChat } = await import('@cometchat/chat-sdk-javascript');

    let messagesRequest;
    if (receiverType === 'user') {
      messagesRequest = new CometChat.MessagesRequestBuilder()
        .setUID(receiverId)
        .setLimit(limit)
        .build();
    } else {
      messagesRequest = new CometChat.MessagesRequestBuilder()
        .setGUID(receiverId)
        .setLimit(limit)
        .build();
    }

    const messages = await messagesRequest.fetchPrevious();

    return messages
      .filter((msg: any) => msg.getType() === 'text')
      .map(mapMessage);
  } catch (error) {
    console.error('[CometChat] Get messages failed:', error);
    return [];
  }
}

/**
 * Send a text message
 */
export async function sendMessage(
  receiverId: string,
  receiverType: 'user' | 'group',
  text: string
): Promise<CometChatMessage | null> {
  if (!_isInitialized) {
    throw new Error('CometChat not initialized');
  }

  try {
    const { CometChat } = await import('@cometchat/chat-sdk-javascript');

    const textMessage = new CometChat.TextMessage(
      receiverId,
      text,
      receiverType === 'user' ? CometChat.RECEIVER_TYPE.USER : CometChat.RECEIVER_TYPE.GROUP
    );

    const sentMessage = await CometChat.sendMessage(textMessage);
    return mapMessage(sentMessage);
  } catch (error) {
    console.error('[CometChat] Send message failed:', error);
    throw error;
  }
}

/**
 * Mark messages as read
 */
export async function markAsRead(
  messageId: string,
  receiverId: string,
  receiverType: 'user' | 'group',
  senderId: string
): Promise<void> {
  if (!_isInitialized) return;

  try {
    const { CometChat } = await import('@cometchat/chat-sdk-javascript');
    CometChat.markAsRead(messageId, receiverId, receiverType, senderId);
  } catch (error) {
    console.error('[CometChat] Mark as read failed:', error);
  }
}

// =============================================
// REAL-TIME LISTENERS
// =============================================

/**
 * Add message listener for real-time messages
 */
export async function addMessageListener(
  listenerId: string,
  onMessageReceived: (message: CometChatMessage) => void,
  onTypingStarted?: (typingIndicator: { sender: CometChatUser; receiverId: string; receiverType: string }) => void,
  onTypingEnded?: (typingIndicator: { sender: CometChatUser; receiverId: string; receiverType: string }) => void
): Promise<void> {
  if (!_isInitialized) return;

  try {
    const { CometChat } = await import('@cometchat/chat-sdk-javascript');

    CometChat.addMessageListener(
      listenerId,
      new CometChat.MessageListener({
        onTextMessageReceived: (message: any) => {
          onMessageReceived(mapMessage(message));
        },
        onTypingStarted: (typingIndicator: CometChat.TypingIndicator) => {
          if (onTypingStarted) {
            onTypingStarted({
              sender: mapUser(typingIndicator.getSender()),
              receiverId: typingIndicator.getReceiverId(),
              receiverType: typingIndicator.getReceiverType(),
            });
          }
        },
        onTypingEnded: (typingIndicator: CometChat.TypingIndicator) => {
          if (onTypingEnded) {
            onTypingEnded({
              sender: mapUser(typingIndicator.getSender()),
              receiverId: typingIndicator.getReceiverId(),
              receiverType: typingIndicator.getReceiverType(),
            });
          }
        },
        onMessagesRead: (messageReceipt: any) => {
          // Handle read receipts
          console.log('[CometChat] Messages read:', messageReceipt);
        },
        onMessagesDelivered: (messageReceipt: any) => {
          // Handle delivery receipts
          console.log('[CometChat] Messages delivered:', messageReceipt);
        },
      })
    );

    _messageListeners.set(listenerId, onMessageReceived);
  } catch (error) {
    console.error('[CometChat] Add message listener failed:', error);
  }
}

/**
 * Remove message listener
 */
export async function removeMessageListener(listenerId: string): Promise<void> {
  if (!_isInitialized) return;

  try {
    const { CometChat } = await import('@cometchat/chat-sdk-javascript');
    CometChat.removeMessageListener(listenerId);
    _messageListeners.delete(listenerId);
  } catch (error) {
    console.error('[CometChat] Remove message listener failed:', error);
  }
}

/**
 * Start typing indicator
 */
export async function startTyping(receiverId: string, receiverType: 'user' | 'group'): Promise<void> {
  if (!_isInitialized) return;

  try {
    const { CometChat } = await import('@cometchat/chat-sdk-javascript');
    const typingNotification = new CometChat.TypingIndicator(
      receiverId,
      receiverType === 'user' ? CometChat.RECEIVER_TYPE.USER : CometChat.RECEIVER_TYPE.GROUP
    );
    CometChat.startTyping(typingNotification);
  } catch (error) {
    console.error('[CometChat] Start typing failed:', error);
  }
}

/**
 * End typing indicator
 */
export async function endTyping(receiverId: string, receiverType: 'user' | 'group'): Promise<void> {
  if (!_isInitialized) return;

  try {
    const { CometChat } = await import('@cometchat/chat-sdk-javascript');
    const typingNotification = new CometChat.TypingIndicator(
      receiverId,
      receiverType === 'user' ? CometChat.RECEIVER_TYPE.USER : CometChat.RECEIVER_TYPE.GROUP
    );
    CometChat.endTyping(typingNotification);
  } catch (error) {
    console.error('[CometChat] End typing failed:', error);
  }
}

// =============================================
// HELPERS
// =============================================

function mapUser(user: any): CometChatUser {
  return {
    uid: user.getUid(),
    name: user.getName(),
    avatar: user.getAvatar(),
    status: user.getStatus?.(),
    lastActiveAt: user.getLastActiveAt?.(),
  };
}

function mapGroup(group: any): CometChatGroup {
  return {
    guid: group.getGuid(),
    name: group.getName(),
    icon: group.getIcon(),
    description: group.getDescription?.(),
    membersCount: group.getMembersCount?.(),
    type: group.getType(),
  };
}

function mapConversationWith(conversation: any): CometChatUser | CometChatGroup {
  const conversationWith = conversation.getConversationWith();
  const type = conversation.getConversationType();

  if (type === 'user') {
    return mapUser(conversationWith);
  }
  return mapGroup(conversationWith);
}

function mapMessage(message: any): CometChatMessage {
  return {
    id: message.getId().toString(),
    sender: mapUser(message.getSender()),
    receiverId: message.getReceiverId(),
    receiverType: message.getReceiverType(),
    type: message.getType(),
    text: message.getText?.(),
    sentAt: new Date(message.getSentAt() * 1000),
    readAt: message.getReadAt() ? new Date(message.getReadAt() * 1000) : undefined,
    deliveredAt: message.getDeliveredAt() ? new Date(message.getDeliveredAt() * 1000) : undefined,
    editedAt: message.getEditedAt() ? new Date(message.getEditedAt() * 1000) : undefined,
    deletedAt: message.getDeletedAt() ? new Date(message.getDeletedAt() * 1000) : undefined,
  };
}

/**
 * Get unread message count
 */
export async function getUnreadMessageCount(): Promise<{ users: number; groups: number; total: number }> {
  if (!_isInitialized) {
    return { users: 0, groups: 0, total: 0 };
  }

  try {
    const { CometChat } = await import('@cometchat/chat-sdk-javascript');
    const counts = await CometChat.getUnreadMessageCount() as { users?: Record<string, number>; groups?: Record<string, number> };

    let userCount = 0;
    let groupCount = 0;

    if (counts.users) {
      userCount = Object.values(counts.users).reduce((a, b) => a + b, 0);
    }
    if (counts.groups) {
      groupCount = Object.values(counts.groups).reduce((a, b) => a + b, 0);
    }

    return { users: userCount, groups: groupCount, total: userCount + groupCount };
  } catch (error) {
    console.error('[CometChat] Get unread count failed:', error);
    return { users: 0, groups: 0, total: 0 };
  }
}

/**
 * Get user by UID
 */
export async function getUser(uid: string): Promise<CometChatUser | null> {
  if (!_isInitialized) {
    return null;
  }

  try {
    const { CometChat } = await import('@cometchat/chat-sdk-javascript');
    const user = await CometChat.getUser(uid);
    return mapUser(user);
  } catch (error) {
    console.error('[CometChat] Get user failed:', error);
    return null;
  }
}

/**
 * Logout from CometChat
 */
export async function logout(): Promise<void> {
  if (!_isInitialized) return;

  try {
    const { CometChat } = await import('@cometchat/chat-sdk-javascript');
    await CometChat.logout();
    _isInitialized = false;
    _authState = null;
    _messageListeners.clear();
    console.log('[CometChat] Logged out');
  } catch (error) {
    console.error('[CometChat] Logout failed:', error);
  }
}

/**
 * Conversation Detail Page
 * Chat view for viewing and sending messages
 * Uses CometChat for real-time messaging
 */

import { useState, useRef, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Box, VStack, HStack, Text, Spinner, Input } from '@chakra-ui/react';
import { ArrowLeft, Send, Users, Info } from 'lucide-react';
import {
  useMessages,
  useConversationDetails,
  useSendMessage,
  useRealTimeMessages,
  useTypingIndicator,
} from '@/hooks/useMessages';
import type { Message } from '@/types';

function formatMessageTime(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function formatMessageDate(dateString: string): string {
  const date = new Date(dateString);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  if (date.toDateString() === today.toDateString()) return 'Today';
  if (date.toDateString() === yesterday.toDateString()) return 'Yesterday';
  return date.toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' });
}

interface MessageBubbleProps {
  message: Message;
  showAvatar: boolean;
}

function MessageBubble({ message, showAvatar }: MessageBubbleProps) {
  const isMe = message.isMe;
  const isPrayer = message.type === 'prayer_request';

  return (
    <HStack
      w="100%"
      justify={isMe ? 'flex-end' : 'flex-start'}
      align="flex-end"
      gap={2}
    >
      {/* Avatar for other users */}
      {!isMe && (
        <Box
          w="28px"
          h="28px"
          borderRadius="full"
          bg="rgba(255, 255, 255, 0.1)"
          display="flex"
          alignItems="center"
          justifyContent="center"
          flexShrink={0}
          visibility={showAvatar ? 'visible' : 'hidden'}
          overflow="hidden"
        >
          {message.sender.photoUrl ? (
            <img src={message.sender.photoUrl} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          ) : (
            <Text fontSize="xs" fontWeight="600" color="white">
              {message.sender.firstName?.charAt(0) || '?'}
            </Text>
          )}
        </Box>
      )}

      <VStack align={isMe ? 'flex-end' : 'flex-start'} gap={0.5} maxW="75%">
        {/* Sender name for group chats */}
        {!isMe && showAvatar && (
          <Text fontSize="xs" color="rgba(255, 255, 255, 0.5)" px={2}>
            {message.sender.firstName} {message.sender.lastName}
          </Text>
        )}
        
        <Box
          px={4}
          py={2.5}
          borderRadius="2xl"
          bg={isMe 
            ? 'var(--church-primary)'
            : isPrayer 
            ? 'linear-gradient(135deg, rgba(236, 72, 153, 0.2) 0%, rgba(244, 63, 94, 0.2) 100%)'
            : 'rgba(255, 255, 255, 0.08)'}
          border={isPrayer && !isMe ? '1px solid rgba(236, 72, 153, 0.3)' : 'none'}
          borderTopRightRadius={isMe ? 'md' : '2xl'}
          borderTopLeftRadius={isMe ? '2xl' : 'md'}
        >
          <Text 
            fontSize="sm" 
            color={isMe ? 'white' : '#f5f0eb'}
            whiteSpace="pre-wrap"
            wordBreak="break-word"
          >
            {message.text}
          </Text>
        </Box>
        
        <Text fontSize="2xs" color="rgba(255, 255, 255, 0.35)" px={2}>
          {formatMessageTime(message.createdAt)}
        </Text>
      </VStack>
    </HStack>
  );
}

export default function ConversationDetail() {
  const { conversationId } = useParams<{ conversationId: string }>();
  const navigate = useNavigate();
  const [newMessage, setNewMessage] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const { data: detailsData, isLoading: loadingDetails } = useConversationDetails(conversationId);
  const { data: messagesData, isLoading: loadingMessages } = useMessages(conversationId);
  const sendMessageMutation = useSendMessage(conversationId || '');

  // Determine receiver type based on conversation type
  const receiverType = detailsData?.type === 'group' ? 'group' : 'user';

  // Enable real-time message updates via CometChat
  useRealTimeMessages(conversationId, receiverType);

  // Typing indicator
  const { startTyping, endTyping } = useTypingIndicator(conversationId, receiverType);

  const messages = messagesData?.messages || [];
  const conversation = detailsData;

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    const text = newMessage.trim();
    if (!text || sendMessageMutation.isPending) return;

    endTyping(); // Stop typing indicator when sending
    setNewMessage('');
    try {
      await sendMessageMutation.mutateAsync(text);
    } catch (error) {
      console.error('Failed to send message:', error);
      setNewMessage(text); // Restore on error
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // Handle typing indicator on input change
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setNewMessage(e.target.value);
    if (e.target.value.trim()) {
      startTyping();
    } else {
      endTyping();
    }
  };

  // Group messages by date
  const messagesByDate = messages.reduce((acc, msg) => {
    const dateKey = new Date(msg.createdAt).toDateString();
    if (!acc[dateKey]) acc[dateKey] = [];
    acc[dateKey].push(msg);
    return acc;
  }, {} as Record<string, Message[]>);

  const isLoading = loadingDetails || loadingMessages;

  return (
    <Box minH="100vh" bg="#0c0a0f" display="flex" flexDirection="column">
      {/* Header */}
      <Box
        pt={10}
        px={4}
        pb={3}
        bg="rgba(12, 10, 15, 0.95)"
        backdropFilter="blur(20px)"
        borderBottom="1px solid rgba(255, 255, 255, 0.06)"
        position="sticky"
        top={0}
        zIndex={100}
      >
        <HStack justify="space-between">
          <HStack gap={3}>
            <Box
              as="button"
              p={2}
              color="rgba(255, 255, 255, 0.6)"
              borderRadius="lg"
              transition="all 0.2s"
              _hover={{ color: '#f5f0eb', bg: 'rgba(255, 255, 255, 0.05)' }}
              onClick={() => navigate('/messages')}
            >
              <ArrowLeft size={20} />
            </Box>

            {/* Conversation info */}
            <HStack gap={3}>
              <Box
                w="40px"
                h="40px"
                borderRadius="full"
                bg={conversation?.type === 'prayer'
                  ? 'linear-gradient(135deg, #ec4899 0%, #f43f5e 100%)'
                  : conversation?.type === 'group'
                  ? 'linear-gradient(135deg, var(--church-primary) 0%, var(--church-accent) 100%)'
                  : 'rgba(255, 255, 255, 0.1)'}
                display="flex"
                alignItems="center"
                justifyContent="center"
                overflow="hidden"
              >
                {conversation?.imageUrl ? (
                  <img src={conversation.imageUrl} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : conversation?.type === 'group' ? (
                  <Users size={18} color="white" />
                ) : conversation?.type === 'prayer' ? (
                  <Text fontSize="lg">🙏</Text>
                ) : (
                  <Text fontSize="md" fontWeight="700" color="white">
                    {conversation?.name?.charAt(0) || '?'}
                  </Text>
                )}
              </Box>

              <VStack align="start" gap={0}>
                <Text fontSize="sm" fontWeight="600" color="#f5f0eb">
                  {conversation?.name || 'Conversation'}
                </Text>
                {conversation?.type === 'group' && (
                  <Text fontSize="xs" color="rgba(255, 255, 255, 0.45)">
                    {conversation.participants?.length || 0} members
                  </Text>
                )}
              </VStack>
            </HStack>
          </HStack>

          {conversation?.groupId && (
            <Box
              as="button"
              p={2}
              color="rgba(255, 255, 255, 0.5)"
              borderRadius="lg"
              transition="all 0.2s"
              _hover={{ color: 'var(--church-primary)', bg: 'rgba(255, 255, 255, 0.05)' }}
              onClick={() => navigate(`/groups/${conversation.groupId}`)}
            >
              <Info size={18} />
            </Box>
          )}
        </HStack>
      </Box>

      {/* Messages */}
      <Box flex={1} overflowY="auto" px={4} py={4}>
        {isLoading ? (
          <VStack py={16}>
            <Spinner size="lg" color="var(--church-primary)" />
          </VStack>
        ) : messages.length === 0 ? (
          <VStack py={16} gap={4}>
            <Text color="rgba(255, 255, 255, 0.4)" fontSize="sm" textAlign="center">
              No messages yet. Start the conversation!
            </Text>
          </VStack>
        ) : (
          <VStack gap={4} align="stretch">
            {Object.entries(messagesByDate).map(([dateKey, dateMessages]) => (
              <VStack key={dateKey} gap={3} align="stretch">
                {/* Date separator */}
                <HStack justify="center" py={2}>
                  <Box
                    px={3}
                    py={1}
                    bg="rgba(255, 255, 255, 0.05)"
                    borderRadius="full"
                  >
                    <Text fontSize="xs" color="rgba(255, 255, 255, 0.5)">
                      {formatMessageDate(dateMessages[0].createdAt)}
                    </Text>
                  </Box>
                </HStack>

                {/* Messages for this date */}
                {dateMessages.map((msg, idx) => {
                  const prevMsg = idx > 0 ? dateMessages[idx - 1] : null;
                  const showAvatar = !prevMsg || prevMsg.sender.id !== msg.sender.id || prevMsg.isMe !== msg.isMe;

                  return (
                    <MessageBubble
                      key={msg.id}
                      message={msg}
                      showAvatar={showAvatar}
                    />
                  );
                })}
              </VStack>
            ))}
            <div ref={messagesEndRef} />
          </VStack>
        )}
      </Box>

      {/* Input */}
      <Box
        px={4}
        py={3}
        bg="rgba(12, 10, 15, 0.95)"
        backdropFilter="blur(20px)"
        borderTop="1px solid rgba(255, 255, 255, 0.06)"
        pb="calc(env(safe-area-inset-bottom, 0px) + 12px)"
      >
        <HStack gap={3}>
          <Input
            ref={inputRef}
            placeholder="Type a message..."
            value={newMessage}
            onChange={handleInputChange}
            onKeyDown={handleKeyPress}
            bg="rgba(255, 255, 255, 0.06)"
            border="1px solid rgba(255, 255, 255, 0.1)"
            borderRadius="xl"
            px={4}
            py={3}
            color="#f5f0eb"
            _placeholder={{ color: 'rgba(255, 255, 255, 0.35)' }}
            _focus={{ borderColor: 'var(--church-primary)', outline: 'none' }}
            flex={1}
          />
          <Box
            as="button"
            p={3}
            bg={newMessage.trim() ? 'var(--church-primary)' : 'rgba(255, 255, 255, 0.1)'}
            color={newMessage.trim() ? 'white' : 'rgba(255, 255, 255, 0.4)'}
            borderRadius="xl"
            transition="all 0.2s"
            _hover={newMessage.trim() ? { opacity: 0.9 } : {}}
            onClick={handleSend}
            aria-disabled={!newMessage.trim() || sendMessageMutation.isPending}
          >
            {sendMessageMutation.isPending ? (
              <Spinner size="sm" />
            ) : (
              <Send size={20} />
            )}
          </Box>
        </HStack>
      </Box>
    </Box>
  );
}

/**
 * Messages Tab
 * Direct messages and group chats
 * Users can only message members they share groups with
 * Leadership tab shows DMs with users who have leader/admin roles
 */

import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, VStack, HStack, Text, Spinner, Input } from '@chakra-ui/react';
import { MessageCircle, Users, Shield, Plus, RefreshCw, Search, ChevronRight } from 'lucide-react';
import { useConversations, useRefreshConversations } from '@/hooks/useMessages';
import PrayerButton from '@/components/PrayerButton';
import type { Conversation } from '@/types';

type TabType = 'all' | 'direct' | 'groups' | 'leadership';

function getTimeAgo(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'now';
  if (diffMins < 60) return `${diffMins}m`;
  if (diffHours < 24) return `${diffHours}h`;
  if (diffDays < 7) return `${diffDays}d`;
  return date.toLocaleDateString();
}

function ConversationItem({ conversation, onClick }: { conversation: Conversation; onClick: () => void }) {
  const getDisplayInfo = () => {
    if (conversation.type === 'direct' && conversation.otherParticipant) {
      const name = `${conversation.otherParticipant.firstName} ${conversation.otherParticipant.lastName}`.trim();
      return {
        name: name || 'Unknown',
        imageUrl: conversation.otherParticipant.photoUrl,
        initial: name.charAt(0) || '?'
      };
    }
    if (conversation.type === 'group') {
      return {
        name: conversation.groupName || conversation.name || 'Group Chat',
        imageUrl: conversation.groupImageUrl,
        initial: (conversation.groupName || conversation.name || 'G').charAt(0)
      };
    }

    return { name: 'Conversation', imageUrl: null, initial: '?' };
  };

  const { name, imageUrl, initial } = getDisplayInfo();
  const hasUnread = conversation.unreadCount > 0;

  return (
    <Box
      as="button"
      w="100%"
      p={4}
      bg={hasUnread ? 'rgba(255, 255, 255, 0.06)' : 'rgba(255, 255, 255, 0.03)'}
      borderRadius="xl"
      border="1px solid"
      borderColor={hasUnread ? 'var(--church-primary)' : 'rgba(255, 255, 255, 0.06)'}
      transition="all 0.2s"
      _hover={{ bg: 'rgba(255, 255, 255, 0.08)', borderColor: 'rgba(255, 255, 255, 0.1)' }}
      onClick={onClick}
      textAlign="left"
    >
      <HStack justify="space-between">
        <HStack gap={3} flex={1} minW={0}>
          {/* Avatar */}
          <Box
            w="48px"
            h="48px"
            borderRadius="xl"
            bg={conversation.type === 'group'
              ? 'linear-gradient(135deg, var(--church-primary) 0%, var(--church-accent) 100%)'
              : 'rgba(255, 255, 255, 0.1)'}
            display="flex"
            alignItems="center"
            justifyContent="center"
            overflow="hidden"
            flexShrink={0}
          >
            {imageUrl ? (
              <img src={imageUrl} alt={name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
              <Text fontSize="lg" fontWeight="700" color="white">
                {initial}
              </Text>
            )}
          </Box>

          {/* Content */}
          <VStack align="start" gap={0.5} flex={1} minW={0}>
            <HStack w="100%" justify="space-between">
              <Text
                color={hasUnread ? '#f5f0eb' : 'rgba(255, 255, 255, 0.8)'}
                fontSize="sm"
                fontWeight={hasUnread ? '700' : '600'}
              >
                {name}
              </Text>
              {conversation.lastMessage && (
                <Text fontSize="xs" color="rgba(255, 255, 255, 0.4)">
                  {getTimeAgo(conversation.lastMessage.createdAt)}
                </Text>
              )}
            </HStack>

            {conversation.lastMessage && (
              <Text
                color={hasUnread ? 'rgba(255, 255, 255, 0.7)' : 'rgba(255, 255, 255, 0.4)'}
                fontSize="xs"
                fontWeight={hasUnread ? '500' : '400'}
              >
                {conversation.lastMessage.text}
              </Text>
            )}
          </VStack>
        </HStack>

        <HStack gap={2}>
          {hasUnread && (
            <Box
              bg="var(--church-primary)"
              borderRadius="full"
              px={2}
              py={0.5}
              minW="20px"
              textAlign="center"
            >
              <Text fontSize="xs" fontWeight="700" color="white">
                {conversation.unreadCount > 99 ? '99+' : conversation.unreadCount}
              </Text>
            </Box>
          )}
          <ChevronRight size={16} color="rgba(255, 255, 255, 0.3)" />
        </HStack>
      </HStack>
    </Box>
  );
}

export default function Messages() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<TabType>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isRefreshing, setIsRefreshing] = useState(false);

  // For leadership tab, we fetch all conversations and filter on frontend
  const typeFilter = activeTab === 'all' || activeTab === 'leadership' ? undefined :
    activeTab === 'groups' ? 'group' : 'direct';

  const { data, isLoading } = useConversations(typeFilter);
  const refreshConversations = useRefreshConversations();

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await refreshConversations();
    } finally {
      setIsRefreshing(false);
    }
  };

  const allConversations = data?.conversations || [];

  // Filter conversations based on active tab and search
  const filteredConversations = useMemo(() => {
    let filtered = allConversations;

    // For leadership tab, filter DMs where other participant is a leader
    // We check the role by looking at the otherParticipant's isLeader flag
    if (activeTab === 'leadership') {
      filtered = filtered.filter(c =>
        c.type === 'direct' && c.otherParticipant?.isLeader
      );
    }

    // Apply search filter
    if (searchQuery) {
      const searchLower = searchQuery.toLowerCase();
      filtered = filtered.filter(c => {
        const name = c.type === 'direct'
          ? `${c.otherParticipant?.firstName} ${c.otherParticipant?.lastName}`
          : c.groupName || c.name || '';
        return name.toLowerCase().includes(searchLower);
      });
    }

    return filtered;
  }, [allConversations, activeTab, searchQuery]);

  const handleConversationClick = (conversation: Conversation) => {
    navigate(`/messages/${conversation.id}`);
  };

  return (
    <Box minH="100vh" bg="#0c0a0f" position="relative" overflow="hidden">
      {/* Ambient glow */}
      <Box
        position="absolute"
        top="-20%"
        left="-20%"
        width="70%"
        height="50%"
        background="radial-gradient(ellipse at center, var(--church-primary) 0%, transparent 60%)"
        opacity={0.08}
        pointerEvents="none"
        filter="blur(40px)"
      />
      <Box
        position="absolute"
        bottom="20%"
        right="-30%"
        width="60%"
        height="40%"
        background="radial-gradient(ellipse at center, var(--church-accent) 0%, transparent 60%)"
        opacity={0.05}
        pointerEvents="none"
        filter="blur(50px)"
      />

      {/* Header */}
      <Box mt={5} pt={10} px={4} pb={3} mb={3} position="relative" zIndex={10}>
        <Box
          bg="rgba(255, 255, 255, 0.04)"
          backdropFilter="blur(20px)"
          css={{ WebkitBackdropFilter: 'blur(20px)' }}
          borderRadius="2xl"
          border="1px solid rgba(255, 255, 255, 0.08)"
          boxShadow="0 4px 24px rgba(0, 0, 0, 0.2)"
          overflow="hidden"
          position="relative"
        >
          {/* Top glow accent */}
          <Box
            position="absolute"
            top={0}
            left="15%"
            right="15%"
            height="1px"
            background="linear-gradient(90deg, transparent 0%, var(--church-primary) 50%, transparent 100%)"
            opacity={0.5}
          />

          <HStack px={4} py={3} justify="space-between">
            <HStack gap={3}>
              <Box position="relative">
                <Box
                  position="absolute"
                  inset="-3px"
                  borderRadius="xl"
                  background="var(--church-primary)"
                  opacity={0.25}
                  filter="blur(8px)"
                />
                <Box
                  w="42px"
                  h="42px"
                  borderRadius="xl"
                  bg="rgba(255, 255, 255, 0.05)"
                  border="1px solid rgba(255, 255, 255, 0.1)"
                  display="flex"
                  alignItems="center"
                  justifyContent="center"
                  position="relative"
                >
                  <MessageCircle size={22} color="var(--church-primary)" />
                </Box>
              </Box>

              <VStack align="start" gap={0}>
                <Text fontSize="md" fontWeight="700" color="#f5f0eb" letterSpacing="-0.02em">
                  Messages
                </Text>
                <Text fontSize="xs" color="rgba(255, 255, 255, 0.45)">
                  {filteredConversations.length} {filteredConversations.length === 1 ? 'conversation' : 'conversations'}
                </Text>
              </VStack>
            </HStack>

            <HStack gap={2}>
              <PrayerButton />
              <Box
                as="button"
                p={2}
                color="rgba(255, 255, 255, 0.5)"
                borderRadius="lg"
                transition="all 0.2s"
                _hover={{ color: 'var(--church-primary)', bg: 'rgba(255, 255, 255, 0.05)' }}
                onClick={handleRefresh}
                opacity={isRefreshing ? 0.5 : 1}
                pointerEvents={isRefreshing ? 'none' : 'auto'}
              >
                <Box
                  animation={isRefreshing ? 'spin 1s linear infinite' : undefined}
                  css={{
                    '@keyframes spin': {
                      from: { transform: 'rotate(0deg)' },
                      to: { transform: 'rotate(360deg)' },
                    },
                  }}
                >
                  <RefreshCw size={18} />
                </Box>
              </Box>
              <Box
                as="button"
                p={2}
                bg="var(--church-primary)"
                color="white"
                borderRadius="lg"
                transition="all 0.2s"
                _hover={{ opacity: 0.9 }}
                onClick={() => navigate('/messages/new')}
              >
                <Plus size={18} />
              </Box>
            </HStack>
          </HStack>
        </Box>
      </Box>

      {/* Search */}
      <Box px={4} pb={4}>
        <Box position="relative">
          <Box
            position="absolute"
            left={4}
            top="50%"
            transform="translateY(-50%)"
            zIndex={1}
            pointerEvents="none"
          >
            <Search size={18} color="rgba(255, 255, 255, 0.4)" />
          </Box>
          <Input
            placeholder="Search conversations..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            bg="rgba(255, 255, 255, 0.04)"
            border="1px solid rgba(255, 255, 255, 0.08)"
            borderRadius="xl"
            pl={12}
            pr={4}
            py={3}
            color="#f5f0eb"
            _placeholder={{ color: 'rgba(255, 255, 255, 0.35)' }}
            _focus={{ borderColor: 'var(--church-primary)', outline: 'none' }}
          />
        </Box>
      </Box>

      {/* Tab Navigation */}
      <Box px={4} pb={4}>
        <HStack
          bg="rgba(255, 255, 255, 0.03)"
          borderRadius="xl"
          p={1}
          gap={1}
          overflowX="auto"
          css={{
            '&::-webkit-scrollbar': { display: 'none' },
            scrollbarWidth: 'none',
          }}
        >
          {[
            { id: 'all' as TabType, label: 'All', icon: MessageCircle },
            { id: 'direct' as TabType, label: 'Direct', icon: MessageCircle },
            { id: 'groups' as TabType, label: 'Groups', icon: Users },
            { id: 'leadership' as TabType, label: 'Leadership', icon: Shield },
          ].map((tab) => (
            <Box
              key={tab.id}
              as="button"
              flex={1}
              py={2.5}
              px={3}
              borderRadius="lg"
              bg={activeTab === tab.id ? 'var(--church-primary)' : 'transparent'}
              color={activeTab === tab.id ? 'white' : 'rgba(255, 255, 255, 0.5)'}
              fontSize="sm"
              fontWeight="600"
              transition="all 0.2s"
              whiteSpace="nowrap"
              _hover={activeTab !== tab.id ? { color: 'rgba(255, 255, 255, 0.8)' } : {}}
              onClick={() => setActiveTab(tab.id)}
            >
              <HStack gap={1.5} justify="center">
                <tab.icon size={14} />
                <Text>{tab.label}</Text>
              </HStack>
            </Box>
          ))}
        </HStack>
      </Box>

      {/* Content */}
      <Box px={4} py={2} position="relative" pb={32}>
        {/* Loading */}
        {isLoading && (
          <VStack py={16}>
            <Spinner size="lg" color="var(--church-primary)" />
          </VStack>
        )}

        {/* Empty state */}
        {!isLoading && filteredConversations.length === 0 && (
          <VStack py={16} gap={6}>
            <Box position="relative">
              <Box
                position="absolute"
                inset="-15px"
                borderRadius="full"
                background="radial-gradient(circle, var(--church-primary) 0%, transparent 70%)"
                opacity={0.15}
                filter="blur(15px)"
              />
              <Box
                p={5}
                borderRadius="2xl"
                bg="rgba(255, 255, 255, 0.03)"
                border="1px solid rgba(255, 255, 255, 0.08)"
                position="relative"
              >
                <MessageCircle size={36} color="var(--church-primary)" strokeWidth={1.5} />
              </Box>
            </Box>
            <VStack gap={2}>
              <Text color="#f5f0eb" fontWeight="600" fontSize="lg">
                {searchQuery ? 'No matches found' : 'No messages yet'}
              </Text>
              <Text
                color="rgba(255, 255, 255, 0.5)"
                fontSize="sm"
                textAlign="center"
                maxW="280px"
                lineHeight="1.6"
              >
                {searchQuery
                  ? 'Try a different search term'
                  : 'Start a conversation with someone in your groups'}
              </Text>
            </VStack>
            {!searchQuery && (
              <Box
                as="button"
                px={6}
                py={3}
                bg="var(--church-primary)"
                borderRadius="xl"
                color="white"
                fontSize="sm"
                fontWeight="600"
                transition="all 0.2s"
                _hover={{ opacity: 0.9, transform: 'scale(1.02)' }}
                onClick={() => navigate('/messages/new')}
              >
                <HStack gap={2}>
                  <Plus size={16} />
                  <Text>New Conversation</Text>
                </HStack>
              </Box>
            )}
          </VStack>
        )}

        {/* Conversations list */}
        {!isLoading && filteredConversations.length > 0 && (
          <VStack gap={3} align="stretch">
            {filteredConversations.map((conversation) => (
              <ConversationItem
                key={conversation.id}
                conversation={conversation}
                onClick={() => handleConversationClick(conversation)}
              />
            ))}
          </VStack>
        )}
      </Box>
    </Box>
  );
}
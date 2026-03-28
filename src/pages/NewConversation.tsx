/**
 * New Conversation Page
 * Start a new DM or group chat
 * Users can only message members they share groups with
 */

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, VStack, HStack, Text, Spinner, Input } from '@chakra-ui/react';
import { ArrowLeft, Search, MessageCircle, Users, ChevronRight, X } from 'lucide-react';
import { useMessageableUsers, useCreateDMConversation, useGetGroupConversation } from '@/hooks/useMessages';
import { useMyGroups } from '@/hooks/useGroups';
import type { MessageableUser, Group } from '@/types';

type Mode = 'select' | 'direct' | 'group';

function UserItem({ user, onSelect }: { user: MessageableUser; onSelect: () => void }) {
  const name = `${user.firstName} ${user.lastName}`.trim() || user.displayName || 'Unknown';
  
  return (
    <Box
      as="button"
      w="100%"
      p={4}
      bg="rgba(255, 255, 255, 0.03)"
      borderRadius="xl"
      border="1px solid rgba(255, 255, 255, 0.06)"
      transition="all 0.2s"
      _hover={{ bg: 'rgba(255, 255, 255, 0.08)', borderColor: 'rgba(255, 255, 255, 0.1)' }}
      onClick={onSelect}
      textAlign="left"
    >
      <HStack justify="space-between">
        <HStack gap={3}>
          <Box
            w="44px"
            h="44px"
            borderRadius="full"
            bg="rgba(255, 255, 255, 0.1)"
            display="flex"
            alignItems="center"
            justifyContent="center"
            overflow="hidden"
          >
            {user.photoUrl ? (
              <img src={user.photoUrl} alt={name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
              <Text fontSize="md" fontWeight="600" color="white">
                {name.charAt(0)}
              </Text>
            )}
          </Box>
          <Text color="#f5f0eb" fontSize="sm" fontWeight="500">
            {name}
          </Text>
        </HStack>
        <ChevronRight size={16} color="rgba(255, 255, 255, 0.3)" />
      </HStack>
    </Box>
  );
}

function GroupItem({ group, onSelect }: { group: Group; onSelect: () => void }) {
  return (
    <Box
      as="button"
      w="100%"
      p={4}
      bg="rgba(255, 255, 255, 0.03)"
      borderRadius="xl"
      border="1px solid rgba(255, 255, 255, 0.06)"
      transition="all 0.2s"
      _hover={{ bg: 'rgba(255, 255, 255, 0.08)', borderColor: 'rgba(255, 255, 255, 0.1)' }}
      onClick={onSelect}
      textAlign="left"
    >
      <HStack justify="space-between">
        <HStack gap={3}>
          <Box
            w="44px"
            h="44px"
            borderRadius="xl"
            background="linear-gradient(135deg, var(--church-primary) 0%, var(--church-accent) 100%)"
            display="flex"
            alignItems="center"
            justifyContent="center"
            overflow="hidden"
          >
            {group.imageUrl ? (
              <img src={group.imageUrl} alt={group.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
              <Text fontSize="md" fontWeight="700" color="white">
                {group.name.charAt(0)}
              </Text>
            )}
          </Box>
          <VStack align="start" gap={0}>
            <Text color="#f5f0eb" fontSize="sm" fontWeight="500">
              {group.name}
            </Text>
            <Text color="rgba(255, 255, 255, 0.4)" fontSize="xs">
              {group.memberCount} members
            </Text>
          </VStack>
        </HStack>
        <ChevronRight size={16} color="rgba(255, 255, 255, 0.3)" />
      </HStack>
    </Box>
  );
}

export default function NewConversation() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<Mode>('select');
  const [searchQuery, setSearchQuery] = useState('');

  const { data: usersData, isLoading: loadingUsers } = useMessageableUsers(searchQuery);
  const { data: groupsData, isLoading: loadingGroups } = useMyGroups();
  const createDM = useCreateDMConversation();
  const getGroupConv = useGetGroupConversation();

  const users = usersData?.users || [];
  const groups = groupsData?.groups || [];

  const handleSelectUser = async (user: MessageableUser) => {
    try {
      const result = await createDM.mutateAsync(user.id);
      navigate(`/messages/${result.conversationId}`);
    } catch (error) {
      console.error('Failed to create DM:', error);
    }
  };

  const handleSelectGroup = async (group: Group) => {
    try {
      const result = await getGroupConv.mutateAsync(group.id);
      navigate(`/messages/${result.conversationId}`);
    } catch (error) {
      console.error('Failed to get group conversation:', error);
    }
  };

  const isLoading = createDM.isPending || getGroupConv.isPending;

  return (
    <Box minH="100vh" bg="#0c0a0f" position="relative">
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
              onClick={() => mode === 'select' ? navigate('/messages') : setMode('select')}
            >
              {mode === 'select' ? <X size={20} /> : <ArrowLeft size={20} />}
            </Box>
            <Text fontSize="md" fontWeight="600" color="#f5f0eb">
              {mode === 'select' ? 'New Conversation' :
               mode === 'direct' ? 'New Message' : 'Group Chat'}
            </Text>
          </HStack>
        </HStack>
      </Box>

      {/* Loading overlay */}
      {isLoading && (
        <Box
          position="fixed"
          inset={0}
          bg="rgba(0, 0, 0, 0.5)"
          display="flex"
          alignItems="center"
          justifyContent="center"
          zIndex={200}
        >
          <Spinner size="xl" color="var(--church-primary)" />
        </Box>
      )}

      {/* Content */}
      <Box px={4} py={4} pb={32}>
        {/* Mode Selection */}
        {mode === 'select' && (
          <VStack gap={3} align="stretch">
            <Text color="rgba(255, 255, 255, 0.5)" fontSize="xs" fontWeight="600" textTransform="uppercase" letterSpacing="0.05em" px={1}>
              Start a conversation
            </Text>

            {[
              { id: 'direct' as Mode, icon: MessageCircle, label: 'Direct Message', desc: 'Message someone in your groups' },
              { id: 'group' as Mode, icon: Users, label: 'Group Chat', desc: 'Chat with your group members' },
            ].map((option) => (
              <Box
                key={option.id}
                as="button"
                w="100%"
                p={4}
                bg="rgba(255, 255, 255, 0.03)"
                borderRadius="xl"
                border="1px solid rgba(255, 255, 255, 0.06)"
                transition="all 0.2s"
                _hover={{ bg: 'rgba(255, 255, 255, 0.08)', borderColor: 'var(--church-primary)' }}
                onClick={() => setMode(option.id)}
                textAlign="left"
              >
                <HStack justify="space-between">
                  <HStack gap={4}>
                    <Box
                      w="44px"
                      h="44px"
                      borderRadius="xl"
                      bg="var(--church-primary)"
                      display="flex"
                      alignItems="center"
                      justifyContent="center"
                    >
                      <option.icon size={20} color="white" />
                    </Box>
                    <VStack align="start" gap={0.5}>
                      <Text color="#f5f0eb" fontSize="sm" fontWeight="600">
                        {option.label}
                      </Text>
                      <Text color="rgba(255, 255, 255, 0.4)" fontSize="xs">
                        {option.desc}
                      </Text>
                    </VStack>
                  </HStack>
                  <ChevronRight size={18} color="rgba(255, 255, 255, 0.3)" />
                </HStack>
              </Box>
            ))}
          </VStack>
        )}

        {/* Direct Message Selection */}
        {mode === 'direct' && (
          <VStack gap={4} align="stretch">
            {/* Search */}
            <Box position="relative">
              <Box position="absolute" left={4} top="50%" transform="translateY(-50%)" zIndex={1} pointerEvents="none">
                <Search size={18} color="rgba(255, 255, 255, 0.4)" />
              </Box>
              <Input
                placeholder="Search people..."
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

            <Text color="rgba(255, 255, 255, 0.5)" fontSize="xs" fontWeight="600" textTransform="uppercase" letterSpacing="0.05em" px={1}>
              People in your groups
            </Text>

            {loadingUsers ? (
              <VStack py={8}><Spinner color="var(--church-primary)" /></VStack>
            ) : users.length === 0 ? (
              <Text color="rgba(255, 255, 255, 0.4)" fontSize="sm" textAlign="center" py={8}>
                {searchQuery ? 'No matches found' : 'Join groups to find people to message'}
              </Text>
            ) : (
              <VStack gap={2} align="stretch">
                {users.map((user) => (
                  <UserItem key={user.id} user={user} onSelect={() => handleSelectUser(user)} />
                ))}
              </VStack>
            )}
          </VStack>
        )}

        {/* Group Chat Selection */}
        {mode === 'group' && (
          <VStack gap={4} align="stretch">
            <Text color="rgba(255, 255, 255, 0.5)" fontSize="xs" fontWeight="600" textTransform="uppercase" letterSpacing="0.05em" px={1}>
              Your groups
            </Text>

            {loadingGroups ? (
              <VStack py={8}><Spinner color="var(--church-primary)" /></VStack>
            ) : groups.length === 0 ? (
              <Text color="rgba(255, 255, 255, 0.4)" fontSize="sm" textAlign="center" py={8}>
                Join groups to start chatting
              </Text>
            ) : (
              <VStack gap={2} align="stretch">
                {groups.map((group) => (
                  <GroupItem key={group.id} group={group} onSelect={() => handleSelectGroup(group)} />
                ))}
              </VStack>
            )}
          </VStack>
        )}


      </Box>
    </Box>
  );
}

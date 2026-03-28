/**
 * Group Discovery Page
 * Browse and join available groups
 */

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, VStack, HStack, Text, Spinner } from '@chakra-ui/react';
import { ChevronLeft, Users, Search, UserPlus } from 'lucide-react';
import { useBrowseGroups, useJoinGroup } from '@/hooks/useGroups';
import type { Group } from '@/types';

export default function GroupDiscover() {
  const navigate = useNavigate();
  const { data, isLoading } = useBrowseGroups();
  const joinGroupMutation = useJoinGroup();
  const [joiningId, setJoiningId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const groups = data?.groups || [];
  
  // Simple client-side filtering
  const filteredGroups = searchQuery
    ? groups.filter(g => 
        g.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        g.description?.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : groups;

  const handleJoin = async (group: Group, e: React.MouseEvent) => {
    e.stopPropagation();
    setJoiningId(group.id);
    try {
      await joinGroupMutation.mutateAsync(group.id);
      // Navigate to the group after joining
      navigate(`/groups/${group.id}`);
    } catch (error) {
      console.error('Failed to join group:', error);
    } finally {
      setJoiningId(null);
    }
  };

  return (
    <Box minH="100vh" bg="#0c0a0f" position="relative" overflow="hidden">
      {/* Ambient glow */}
      <Box
        position="absolute"
        top="-10%"
        right="-20%"
        width="60%"
        height="40%"
        background="radial-gradient(ellipse at center, var(--church-primary) 0%, transparent 60%)"
        opacity={0.08}
        pointerEvents="none"
        filter="blur(40px)"
      />

      {/* Header */}
      <Box pt={14} px={4} pb={3}>
        <HStack justify="space-between" mb={4}>
          <Box
            as="button"
            p={2}
            ml={-2}
            color="rgba(255, 255, 255, 0.6)"
            onClick={() => navigate('/groups')}
          >
            <ChevronLeft size={24} />
          </Box>
          <Text fontSize="lg" fontWeight="700" color="#f5f0eb">
            Discover Groups
          </Text>
          <Box w="40px" /> {/* Spacer */}
        </HStack>

        {/* Search */}
        <Box
          bg="rgba(255, 255, 255, 0.05)"
          borderRadius="xl"
          border="1px solid rgba(255, 255, 255, 0.08)"
          px={4}
          py={3}
        >
          <HStack gap={3}>
            <Search size={18} color="rgba(255, 255, 255, 0.4)" />
            <input
              type="text"
              placeholder="Search groups..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                background: 'transparent',
                border: 'none',
                outline: 'none',
                color: '#f5f0eb',
                fontSize: '14px',
                width: '100%',
              }}
            />
          </HStack>
        </Box>
      </Box>

      {/* Content */}
      <Box px={4} py={4} pb={32}>
        {/* Loading */}
        {isLoading && (
          <VStack py={20} gap={5}>
            <Spinner size="lg" color="var(--church-primary)" borderWidth="2px" />
            <Text color="rgba(255, 255, 255, 0.5)" fontSize="sm">
              Finding groups...
            </Text>
          </VStack>
        )}

        {/* Empty state */}
        {!isLoading && filteredGroups.length === 0 && (
          <VStack py={16} gap={4}>
            <Box
              p={4}
              borderRadius="2xl"
              bg="rgba(255, 255, 255, 0.03)"
              border="1px solid rgba(255, 255, 255, 0.08)"
            >
              <Users size={32} color="var(--church-primary)" />
            </Box>
            <Text color="rgba(255, 255, 255, 0.5)" fontSize="sm" textAlign="center">
              {searchQuery ? 'No groups match your search' : 'No groups available to join'}
            </Text>
          </VStack>
        )}

        {/* Groups list */}
        {!isLoading && filteredGroups.length > 0 && (
          <VStack gap={3} align="stretch">
            {filteredGroups.map((group) => (
              <Box
                key={group.id}
                p={4}
                bg="rgba(255, 255, 255, 0.03)"
                borderRadius="xl"
                border="1px solid rgba(255, 255, 255, 0.06)"
                cursor="pointer"
                transition="all 0.2s"
                _hover={{ bg: 'rgba(255, 255, 255, 0.06)' }}
                onClick={() => navigate(`/groups/${group.id}`)}
              >
                <HStack justify="space-between" align="start">
                  <HStack gap={3} flex={1}>
                    <Box
                      w="48px"
                      h="48px"
                      borderRadius="lg"
                      bg="linear-gradient(135deg, var(--church-primary) 0%, var(--church-accent) 100%)"
                      display="flex"
                      alignItems="center"
                      justifyContent="center"
                      flexShrink={0}
                    >
                      <Text fontSize="lg" fontWeight="700" color="white">
                        {group.name.charAt(0)}
                      </Text>
                    </Box>
                    <VStack align="start" gap={1} flex={1}>
                      <Text color="#f5f0eb" fontSize="sm" fontWeight="600">
                        {group.name}
                      </Text>
                      {group.description && (
                        <Text
                          color="rgba(255, 255, 255, 0.5)"
                          fontSize="xs"
                          lineHeight="1.4"
                          lineClamp={2}
                        >
                          {group.description}
                        </Text>
                      )}
                      <Text color="rgba(255, 255, 255, 0.35)" fontSize="xs">
                        {group.memberCount} {group.memberCount === 1 ? 'member' : 'members'}
                      </Text>
                    </VStack>
                  </HStack>

                  <Box
                    as="button"
                    px={3}
                    py={1.5}
                    bg="var(--church-primary)"
                    borderRadius="lg"
                    color="white"
                    fontSize="xs"
                    fontWeight="600"
                    display="flex"
                    alignItems="center"
                    gap={1}
                    transition="all 0.2s"
                    opacity={joiningId === group.id ? 0.7 : 1}
                    _hover={{ opacity: 0.9 }}
                    onClick={(e: React.MouseEvent) => handleJoin(group, e)}
                    aria-disabled={joiningId === group.id}
                    pointerEvents={joiningId === group.id ? 'none' : 'auto'}
                  >
                    {joiningId === group.id ? (
                      <Spinner size="xs" />
                    ) : (
                      <>
                        <UserPlus size={14} />
                        Join
                      </>
                    )}
                  </Box>
                </HStack>
              </Box>
            ))}
          </VStack>
        )}
      </Box>
    </Box>
  );
}


/**
 * Group Detail Page
 * View a specific group's posts and members
 * Shows join CTA for non-members, full content for members
 */

import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Box, VStack, HStack, Text, Spinner } from '@chakra-ui/react';
import { ChevronLeft, Users, Settings, Plus, LogOut, UserPlus, Crown, Calendar } from 'lucide-react';
import { useGroupDetails, useGroupPosts, useLeaveGroup, useMyGroups, useJoinGroup, useGroupMembers } from '@/hooks/useGroups';
import { useGroupEvents, useRefreshGroupEvents } from '@/hooks/useEvents';
import { useQueryClient } from '@tanstack/react-query';
import GroupPostCard from '@/components/groups/GroupPostCard';
import EventCard from '@/components/groups/EventCard';
import GroupActionSheet from '@/components/groups/GroupActionSheet';
import GroupPostComposer from '@/components/groups/GroupPostComposer';
import EventComposer from '@/components/groups/EventComposer';

type TabType = 'posts' | 'events' | 'members' | 'about';

export default function GroupDetail() {
  const { groupId } = useParams<{ groupId: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<TabType>('posts');
  const [isJoining, setIsJoining] = useState(false);
  const [showActionSheet, setShowActionSheet] = useState(false);
  const [showPostComposer, setShowPostComposer] = useState(false);
  const [showEventComposer, setShowEventComposer] = useState(false);

  const { data: detailsData, isLoading: loadingDetails } = useGroupDetails(groupId);
  const { data: postsData, isLoading: loadingPosts } = useGroupPosts(groupId);
  const { data: membersData, isLoading: loadingMembers } = useGroupMembers(groupId);
  const { data: eventsData, isLoading: loadingEvents } = useGroupEvents(groupId);
  const { data: myGroupsData, isLoading: loadingMyGroups } = useMyGroups();
  const leaveGroupMutation = useLeaveGroup();
  const joinGroupMutation = useJoinGroup();
  const refreshGroupEvents = useRefreshGroupEvents(groupId);

  const group = detailsData;
  // Add groupId and groupName to each post for navigation
  const posts = (postsData?.posts || []).map(p => ({
    ...p,
    groupId,
    groupName: group?.name,
  }));
  const members = membersData?.members || [];
  const events = eventsData?.events || [];

  // Check if user is a member
  const myGroups = myGroupsData?.groups || [];
  const membership = myGroups.find(g => g.id === groupId);
  const isMember = !!membership;
  const isLeader = membership?.role === 'leader';

  // Refresh posts after creating a new one
  const handlePostCreated = () => {
    queryClient.invalidateQueries({ queryKey: ['groupPosts', undefined, groupId] });
  };

  // Refresh events after creating a new one
  const handleEventCreated = () => {
    refreshGroupEvents();
    setActiveTab('events'); // Switch to events tab to show the new event
  };

  const handleLeave = async () => {
    if (!groupId) return;
    if (confirm('Are you sure you want to leave this group?')) {
      await leaveGroupMutation.mutateAsync(groupId);
      navigate('/groups');
    }
  };

  const handleJoin = async () => {
    if (!groupId) return;
    setIsJoining(true);
    try {
      await joinGroupMutation.mutateAsync(groupId);
    } catch (error) {
      console.error('Failed to join group:', error);
    } finally {
      setIsJoining(false);
    }
  };

  if (loadingDetails) {
    return (
      <Box minH="100vh" bg="#0c0a0f" display="flex" alignItems="center" justifyContent="center">
        <VStack gap={4}>
          <Spinner size="lg" color="var(--church-primary)" />
          <Text color="rgba(255, 255, 255, 0.5)" fontSize="sm">Loading group...</Text>
        </VStack>
      </Box>
    );
  }

  if (!group) {
    return (
      <Box minH="100vh" bg="#0c0a0f" display="flex" alignItems="center" justifyContent="center">
        <VStack gap={4}>
          <Text color="#f5f0eb" fontSize="lg">Group not found</Text>
          <Box
            as="button"
            px={4}
            py={2}
            bg="var(--church-primary)"
            borderRadius="lg"
            color="white"
            fontSize="sm"
            onClick={() => navigate('/groups')}
          >
            Back to Groups
          </Box>
        </VStack>
      </Box>
    );
  }

  return (
    <Box minH="100vh" bg="#0c0a0f" position="relative" overflow="hidden">
      {/* Ambient glow */}
      <Box
        position="absolute"
        top="-15%"
        left="-10%"
        width="60%"
        height="40%"
        background="radial-gradient(ellipse at center, var(--church-primary) 0%, transparent 60%)"
        opacity={0.1}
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
          <HStack gap={2}>
            {isLeader && (
              <Box
                as="button"
                p={2}
                color="rgba(255, 255, 255, 0.5)"
                onClick={() => navigate(`/groups/${groupId}/settings`)}
              >
                <Settings size={20} />
              </Box>
            )}
            {isMember && (
              <Box
                as="button"
                p={2}
                color="rgba(255, 255, 255, 0.5)"
                onClick={handleLeave}
              >
                <LogOut size={20} />
              </Box>
            )}
          </HStack>
        </HStack>

        {/* Group Header */}
        <VStack gap={3} align="center" mb={4}>
          <Box
            w="72px"
            h="72px"
            borderRadius="2xl"
            bg="linear-gradient(135deg, var(--church-primary) 0%, var(--church-accent) 100%)"
            display="flex"
            alignItems="center"
            justifyContent="center"
            boxShadow="0 8px 32px rgba(0, 0, 0, 0.3)"
          >
            <Text fontSize="2xl" fontWeight="700" color="white">
              {group.name.charAt(0)}
            </Text>
          </Box>
          <VStack gap={1}>
            <Text fontSize="xl" fontWeight="700" color="#f5f0eb">
              {group.name}
            </Text>
            <HStack gap={3}>
              <HStack gap={1}>
                <Users size={14} color="rgba(255, 255, 255, 0.4)" />
                <Text fontSize="sm" color="rgba(255, 255, 255, 0.5)">
                  {group.memberCount} members
                </Text>
              </HStack>
              {isLeader && (
                <Text fontSize="sm" color="var(--church-primary)" fontWeight="500">
                  Leader
                </Text>
              )}
              {isMember && !isLeader && (
                <Text fontSize="sm" color="rgba(255, 255, 255, 0.4)" fontWeight="500">
                  Member
                </Text>
              )}
            </HStack>
          </VStack>

          {/* Join button for non-members */}
          {!loadingMyGroups && !isMember && (
            <Box
              as="button"
              mt={2}
              px={6}
              py={3}
              bg="var(--church-primary)"
              borderRadius="xl"
              color="white"
              fontSize="sm"
              fontWeight="600"
              display="flex"
              alignItems="center"
              gap={2}
              transition="all 0.2s"
              opacity={isJoining ? 0.7 : 1}
              _hover={{ opacity: 0.9, transform: 'scale(1.02)' }}
              onClick={handleJoin}
              aria-disabled={isJoining}
              pointerEvents={isJoining ? 'none' : 'auto'}
            >
              {isJoining ? (
                <Spinner size="sm" />
              ) : (
                <>
                  <UserPlus size={18} />
                  Join Group
                </>
              )}
            </Box>
          )}
        </VStack>

        {/* Tabs - only show for members */}
        {isMember && (
          <HStack gap={0} bg="rgba(255, 255, 255, 0.03)" borderRadius="xl" p={1}>
            {(['posts', 'events', 'members', 'about'] as TabType[]).map((tab) => (
              <Box
                key={tab}
                as="button"
                flex={1}
                py={2}
                borderRadius="lg"
                bg={activeTab === tab ? 'var(--church-primary)' : 'transparent'}
                color={activeTab === tab ? 'white' : 'rgba(255, 255, 255, 0.5)'}
                fontSize="sm"
                fontWeight="500"
                textTransform="capitalize"
                transition="all 0.2s"
                onClick={() => setActiveTab(tab)}
              >
                {tab}
              </Box>
            ))}
          </HStack>
        )}
      </Box>

      {/* Content */}
      <Box px={4} py={4} pb={32}>
        {/* Non-member preview */}
        {!isMember && (
          <VStack gap={4} align="stretch">
            {/* About section for non-members */}
            {group.description && (
              <Box
                p={4}
                bg="rgba(255, 255, 255, 0.03)"
                borderRadius="xl"
                border="1px solid rgba(255, 255, 255, 0.06)"
              >
                <Text color="rgba(255, 255, 255, 0.4)" fontSize="xs" fontWeight="600" mb={2} textTransform="uppercase">
                  About
                </Text>
                <Text color="rgba(255, 255, 255, 0.7)" fontSize="sm" lineHeight="1.6">
                  {group.description}
                </Text>
              </Box>
            )}

            {/* Teaser for posts */}
            <Box
              p={5}
              bg="rgba(255, 255, 255, 0.02)"
              borderRadius="xl"
              border="1px dashed rgba(255, 255, 255, 0.1)"
              textAlign="center"
            >
              <VStack gap={3}>
                <Box
                  p={3}
                  borderRadius="full"
                  bg="rgba(255, 255, 255, 0.03)"
                >
                  <Users size={24} color="rgba(255, 255, 255, 0.3)" />
                </Box>
                <Text color="rgba(255, 255, 255, 0.5)" fontSize="sm">
                  Join this group to see posts and connect with members
                </Text>
              </VStack>
            </Box>
          </VStack>
        )}

        {/* Member content - Posts Tab */}
        {isMember && activeTab === 'posts' && (
          <VStack gap={4} align="stretch">
            {loadingPosts ? (
              <VStack py={12}>
                <Spinner size="md" color="var(--church-primary)" />
              </VStack>
            ) : posts.length === 0 ? (
              <VStack py={12} gap={4}>
                <Text color="rgba(255, 255, 255, 0.4)" fontSize="sm" textAlign="center">
                  No posts yet. Be the first to share!
                </Text>
              </VStack>
            ) : (
              posts.map((post) => (
                <GroupPostCard key={post.id} post={post} />
              ))
            )}
          </VStack>
        )}

        {/* Member content - Events Tab */}
        {isMember && activeTab === 'events' && (
          <VStack gap={4} align="stretch">
            {loadingEvents ? (
              <VStack py={12}>
                <Spinner size="md" color="var(--church-primary)" />
              </VStack>
            ) : events.length === 0 ? (
              <VStack py={12} gap={4}>
                <Calendar size={32} color="rgba(255, 255, 255, 0.3)" />
                <Text color="rgba(255, 255, 255, 0.4)" fontSize="sm" textAlign="center">
                  No upcoming events
                </Text>
                {isLeader && (
                  <Text color="rgba(255, 255, 255, 0.3)" fontSize="xs" textAlign="center">
                    Create an event for your group!
                  </Text>
                )}
              </VStack>
            ) : (
              events.map((event) => (
                <EventCard key={event.id} event={event} groupId={groupId!} />
              ))
            )}
          </VStack>
        )}

        {/* Member content - Members Tab */}
        {isMember && activeTab === 'members' && (
          <VStack gap={3} align="stretch">
            {loadingMembers ? (
              <VStack py={12}>
                <Spinner size="md" color="var(--church-primary)" />
              </VStack>
            ) : members.length === 0 ? (
              <VStack py={12} gap={4}>
                <Users size={32} color="rgba(255, 255, 255, 0.3)" />
                <Text color="rgba(255, 255, 255, 0.4)" fontSize="sm" textAlign="center">
                  No members yet
                </Text>
              </VStack>
            ) : (
              <>
                {/* Leaders first */}
                {members.filter(m => m.role === 'leader').length > 0 && (
                  <Box mb={2}>
                    <Text fontSize="xs" color="rgba(255, 255, 255, 0.4)" fontWeight="600" textTransform="uppercase" mb={3}>
                      Leaders
                    </Text>
                    <VStack gap={2} align="stretch">
                      {members.filter(m => m.role === 'leader').map((member) => (
                        <HStack
                          key={member.id}
                          as="button"
                          p={3}
                          bg="rgba(255, 255, 255, 0.03)"
                          borderRadius="xl"
                          border="1px solid rgba(255, 255, 255, 0.06)"
                          gap={3}
                          onClick={() => navigate(`/profile/${member.profileId}`)}
                          cursor="pointer"
                          transition="all 0.2s"
                          _hover={{ bg: 'rgba(255, 255, 255, 0.06)' }}
                          textAlign="left"
                        >
                          <Box
                            position="relative"
                            w="44px"
                            h="44px"
                            borderRadius="full"
                            background="linear-gradient(135deg, var(--church-primary) 0%, var(--church-accent) 100%)"
                            display="flex"
                            alignItems="center"
                            justifyContent="center"
                            overflow="hidden"
                            flexShrink={0}
                          >
                            {member.photoUrl ? (
                              <img src={member.photoUrl} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            ) : (
                              <Text fontSize="md" fontWeight="600" color="white">
                                {member.firstName?.charAt(0)?.toUpperCase() || '?'}
                              </Text>
                            )}
                          </Box>
                          <VStack align="start" gap={0} flex={1}>
                            <HStack gap={2}>
                              <Text fontSize="sm" fontWeight="600" color="#f5f0eb">
                                {member.firstName} {member.lastName}
                              </Text>
                              <Crown size={14} color="var(--church-primary)" />
                            </HStack>
                            <Text fontSize="xs" color="rgba(255, 255, 255, 0.4)">
                              Leader
                            </Text>
                          </VStack>
                        </HStack>
                      ))}
                    </VStack>
                  </Box>
                )}

                {/* Regular members */}
                {members.filter(m => m.role === 'member').length > 0 && (
                  <Box>
                    <Text fontSize="xs" color="rgba(255, 255, 255, 0.4)" fontWeight="600" textTransform="uppercase" mb={3}>
                      Members ({members.filter(m => m.role === 'member').length})
                    </Text>
                    <VStack gap={2} align="stretch">
                      {members.filter(m => m.role === 'member').map((member) => (
                        <HStack
                          key={member.id}
                          as="button"
                          p={3}
                          bg="rgba(255, 255, 255, 0.02)"
                          borderRadius="xl"
                          border="1px solid rgba(255, 255, 255, 0.04)"
                          gap={3}
                          onClick={() => navigate(`/profile/${member.profileId}`)}
                          cursor="pointer"
                          transition="all 0.2s"
                          _hover={{ bg: 'rgba(255, 255, 255, 0.05)' }}
                          textAlign="left"
                        >
                          <Box
                            w="40px"
                            h="40px"
                            borderRadius="full"
                            background="linear-gradient(135deg, rgba(255, 255, 255, 0.1) 0%, rgba(255, 255, 255, 0.05) 100%)"
                            display="flex"
                            alignItems="center"
                            justifyContent="center"
                            overflow="hidden"
                            flexShrink={0}
                          >
                            {member.photoUrl ? (
                              <img src={member.photoUrl} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            ) : (
                              <Text fontSize="sm" fontWeight="600" color="rgba(255, 255, 255, 0.6)">
                                {member.firstName?.charAt(0)?.toUpperCase() || '?'}
                              </Text>
                            )}
                          </Box>
                          <Text fontSize="sm" fontWeight="500" color="rgba(255, 255, 255, 0.8)">
                            {member.firstName} {member.lastName}
                          </Text>
                        </HStack>
                      ))}
                    </VStack>
                  </Box>
                )}
              </>
            )}
          </VStack>
        )}

        {/* Member content - About Tab */}
        {isMember && activeTab === 'about' && (
          <VStack gap={4} align="stretch">
            {group.description ? (
              <Box
                p={4}
                bg="rgba(255, 255, 255, 0.03)"
                borderRadius="xl"
                border="1px solid rgba(255, 255, 255, 0.06)"
              >
                <Text color="rgba(255, 255, 255, 0.7)" fontSize="sm" lineHeight="1.6">
                  {group.description}
                </Text>
              </Box>
            ) : (
              <Text color="rgba(255, 255, 255, 0.4)" fontSize="sm" textAlign="center" py={8}>
                No description available
              </Text>
            )}
          </VStack>
        )}
      </Box>

      {/* FAB for new post/event (members only, on posts or events tab) */}
      {isMember && (activeTab === 'posts' || activeTab === 'events') && (
        <Box
          as="button"
          position="fixed"
          bottom="100px"
          right="20px"
          w="56px"
          h="56px"
          borderRadius="full"
          bg="var(--church-primary)"
          color="white"
          display="flex"
          alignItems="center"
          justifyContent="center"
          boxShadow="0 4px 20px rgba(0, 0, 0, 0.3)"
          transition="all 0.2s"
          _hover={{ transform: 'scale(1.05)' }}
          onClick={() => {
            // Leaders see action sheet with options, members go straight to post composer
            if (isLeader) {
              setShowActionSheet(true);
            } else {
              setShowPostComposer(true);
            }
          }}
        >
          <Plus size={24} />
        </Box>
      )}

      {/* Action Sheet (leaders only) */}
      <GroupActionSheet
        isOpen={showActionSheet}
        onClose={() => setShowActionSheet(false)}
        isLeader={isLeader}
        onCreatePost={() => setShowPostComposer(true)}
        onCreateEvent={() => setShowEventComposer(true)}
      />

      {/* Post Composer */}
      {groupId && group && (
        <GroupPostComposer
          isOpen={showPostComposer}
          onClose={() => setShowPostComposer(false)}
          groupId={groupId}
          groupName={group.name}
          onPostCreated={handlePostCreated}
        />
      )}

      {/* Event Composer (leaders only) */}
      {groupId && group && isLeader && (
        <EventComposer
          isOpen={showEventComposer}
          onClose={() => setShowEventComposer(false)}
          groupId={groupId}
          groupName={group.name}
          onEventCreated={handleEventCreated}
        />
      )}
    </Box>
  );
}


/**
 * Groups Tab
 * The relational backbone of the Virtual Campus
 * 3 tabs: Your Groups, Discover, My Events (hidden if no events)
 * Stained-glass aesthetic with engaging tile layout
 */

import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, VStack, HStack, Text, Spinner, SimpleGrid } from '@chakra-ui/react';
import { Users, Compass, UserPlus, Crown, Sparkles, MessageCircle, Calendar, MapPin, Check, HelpCircle } from 'lucide-react';
import { useMyGroups, useRefreshGroups, useBrowseGroups, useJoinGroup } from '@/hooks/useGroups';
import { useMyRSVPedEvents, useRefreshMyRSVPedEvents } from '@/hooks/useEvents';
import PrayerButton from '@/components/PrayerButton';
import NotificationBell from '@/components/notifications/NotificationBell';
import type { Group } from '@/types';

type TabType = 'your-groups' | 'discover' | 'my-events';

// Stained-glass gradient presets for group tiles
const glassGradients = [
  'linear-gradient(135deg, rgba(102, 126, 234, 0.8) 0%, rgba(118, 75, 162, 0.8) 100%)',
  'linear-gradient(135deg, rgba(240, 147, 251, 0.8) 0%, rgba(245, 87, 108, 0.8) 100%)',
  'linear-gradient(135deg, rgba(79, 172, 254, 0.8) 0%, rgba(0, 242, 254, 0.8) 100%)',
  'linear-gradient(135deg, rgba(67, 233, 123, 0.8) 0%, rgba(56, 249, 215, 0.8) 100%)',
  'linear-gradient(135deg, rgba(250, 112, 154, 0.8) 0%, rgba(254, 225, 64, 0.8) 100%)',
  'linear-gradient(135deg, rgba(161, 140, 209, 0.8) 0%, rgba(251, 194, 235, 0.8) 100%)',
];

const getGradient = (id: string) => {
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = ((hash << 5) - hash) + id.charCodeAt(i);
    hash |= 0;
  }
  return glassGradients[Math.abs(hash) % glassGradients.length];
};

export default function Groups() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<TabType>('your-groups');
  const [joiningGroupId, setJoiningGroupId] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Pull-to-refresh state
  const [pullDistance, setPullDistance] = useState(0);
  const [isPulling, setIsPulling] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);
  const startY = useRef(0);
  const PULL_THRESHOLD = 80;

  const { data: myGroupsData, isLoading: loadingGroups } = useMyGroups();
  const { data: browseData, isLoading: loadingBrowse } = useBrowseGroups();
  const { data: myEventsData, isLoading: loadingMyEvents } = useMyRSVPedEvents();
  const refreshGroups = useRefreshGroups();
  const refreshMyEvents = useRefreshMyRSVPedEvents();
  const joinGroupMutation = useJoinGroup();

  const myGroups = myGroupsData?.groups || [];
  const browseGroups = browseData?.groups || [];
  const myEvents = myEventsData?.events || [];
  const hasMyEvents = myEvents.length > 0;

  // Track if we've done the initial tab selection
  const hasSetInitialTab = useRef(false);

  // Set default tab to my-events if user has events (only on initial load)
  useEffect(() => {
    if (!loadingMyEvents && !hasSetInitialTab.current) {
      hasSetInitialTab.current = true;
      if (hasMyEvents) {
        setActiveTab('my-events');
      }
    }
  }, [loadingMyEvents, hasMyEvents]);

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    try {
      await refreshGroups();
      refreshMyEvents();
    } finally {
      setIsRefreshing(false);
    }
  }, [refreshGroups, refreshMyEvents]);

  // Pull-to-refresh handlers
  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    if (contentRef.current && contentRef.current.scrollTop === 0) {
      startY.current = e.touches[0].clientY;
      setIsPulling(true);
    }
  }, []);

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    if (!isPulling || isRefreshing) return;
    const currentY = e.touches[0].clientY;
    const diff = currentY - startY.current;
    if (diff > 0) {
      setPullDistance(Math.min(diff * 0.5, PULL_THRESHOLD * 1.5));
    }
  }, [isPulling, isRefreshing]);

  const handleTouchEnd = useCallback(() => {
    if (pullDistance >= PULL_THRESHOLD && !isRefreshing) {
      handleRefresh();
    }
    setPullDistance(0);
    setIsPulling(false);
  }, [pullDistance, isRefreshing, handleRefresh]);

  // Groups user hasn't joined yet
  const myGroupIds = new Set(myGroups.map(g => g.id));
  const discoverGroups = browseGroups.filter(g => !myGroupIds.has(g.id));

  // Format event date nicely
  const formatEventDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const isToday = date.toDateString() === now.toDateString();
    const isTomorrow = date.toDateString() === tomorrow.toDateString();

    if (isToday) {
      return `Today at ${date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}`;
    }
    if (isTomorrow) {
      return `Tomorrow at ${date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}`;
    }
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit'
    });
  };

  const handleGroupClick = (group: Group) => {
    navigate(`/groups/${group.id}`);
  };

  const handleJoinGroup = async (groupId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setJoiningGroupId(groupId);
    try {
      await joinGroupMutation.mutateAsync(groupId);
    } catch (error) {
      console.error('Failed to join group:', error);
    } finally {
      setJoiningGroupId(null);
    }
  };

  return (
    <Box minH="100vh" bg="#0c0a0f" position="relative" overflow="hidden">
      {/* Animated ambient glows */}
      <Box
        position="absolute"
        top="-10%"
        left="-20%"
        width="80%"
        height="60%"
        background="radial-gradient(ellipse at center, var(--church-primary) 0%, transparent 50%)"
        opacity={0.12}
        pointerEvents="none"
        filter="blur(60px)"
        animation="pulse 8s ease-in-out infinite"
      />
      <Box
        position="absolute"
        bottom="10%"
        right="-25%"
        width="70%"
        height="50%"
        background="radial-gradient(ellipse at center, var(--church-accent) 0%, transparent 50%)"
        opacity={0.08}
        pointerEvents="none"
        filter="blur(60px)"
        animation="pulse 10s ease-in-out infinite reverse"
      />
      <Box
        position="absolute"
        top="40%"
        left="50%"
        transform="translateX(-50%)"
        width="40%"
        height="30%"
        background="radial-gradient(ellipse at center, #f093fb 0%, transparent 60%)"
        opacity={0.04}
        pointerEvents="none"
        filter="blur(80px)"
      />

      {/* Header - Simplified and elegant */}
      <Box pt="env(safe-area-inset-top)" px={5} pb={4} position="relative" zIndex={10}>
        <HStack justify="space-between" pt={8} pb={2}>
          <VStack align="start" gap={1}>
            <HStack gap={2}>
              <Text fontSize="2xl" fontWeight="800" color="#f5f0eb" letterSpacing="-0.03em">
                Communities
              </Text>
              <Sparkles size={20} color="var(--church-primary)" />
            </HStack>
            <Text fontSize="sm" color="rgba(255, 255, 255, 0.5)">
              {myGroups.length} {myGroups.length === 1 ? 'group' : 'groups'} you're part of
            </Text>
          </VStack>

          <HStack gap={2}>
            <PrayerButton />
            <NotificationBell />
          </HStack>
        </HStack>
      </Box>

      {/* Tab Navigation - Pill style */}
      <Box px={5} pb={5}>
        <HStack
          bg="rgba(255, 255, 255, 0.04)"
          backdropFilter="blur(20px)"
          borderRadius="2xl"
          p={1.5}
          gap={2}
          border="1px solid rgba(255, 255, 255, 0.06)"
        >
          {[
            // My Events tab comes first if user has RSVPed events
            ...(hasMyEvents ? [{ id: 'my-events' as TabType, label: 'My Events', icon: Calendar }] : []),
            { id: 'your-groups' as TabType, label: 'Groups', icon: Users },
            { id: 'discover' as TabType, label: 'Discover', icon: Compass },
          ].map((tab) => (
            <Box
              key={tab.id}
              as="button"
              flex={1}
              py={3}
              borderRadius="xl"
              bg={activeTab === tab.id ? 'var(--church-primary)' : 'transparent'}
              color={activeTab === tab.id ? 'white' : 'rgba(255, 255, 255, 0.5)'}
              fontSize="sm"
              fontWeight="600"
              transition="all 0.25s cubic-bezier(0.4, 0, 0.2, 1)"
              transform={activeTab === tab.id ? 'scale(1)' : 'scale(0.98)'}
              boxShadow={activeTab === tab.id ? '0 4px 20px rgba(var(--church-primary-rgb), 0.3)' : 'none'}
              _hover={activeTab !== tab.id ? { color: 'rgba(255, 255, 255, 0.8)', bg: 'rgba(255, 255, 255, 0.05)' } : {}}
              _active={{ transform: 'scale(0.96)' }}
              onClick={() => setActiveTab(tab.id)}
            >
              <HStack justify="center" gap={2}>
                <tab.icon size={16} />
                <Text>{tab.label}</Text>
              </HStack>
            </Box>
          ))}
        </HStack>
      </Box>

      {/* Content with Pull-to-Refresh */}
      <Box
        ref={contentRef}
        px={5}
        position="relative"
        pb={32}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        style={{
          transform: `translateY(${pullDistance}px)`,
          transition: isPulling ? 'none' : 'transform 0.3s ease-out',
        }}
      >
        {/* Pull-to-refresh indicator */}
        {(pullDistance > 0 || isRefreshing) && (
          <Box
            position="absolute"
            top={-60}
            left="50%"
            transform="translateX(-50%)"
            display="flex"
            alignItems="center"
            justifyContent="center"
            h="50px"
          >
            <Box
              animation={isRefreshing ? 'spin 1s linear infinite' : undefined}
              transform={`rotate(${pullDistance * 2}deg)`}
              transition="transform 0.1s"
              css={{
                '@keyframes spin': {
                  from: { transform: 'rotate(0deg)' },
                  to: { transform: 'rotate(360deg)' },
                },
              }}
            >
              <Spinner
                size="sm"
                color="var(--church-primary)"
                borderWidth="2px"
              />
            </Box>
            <Text
              ml={2}
              fontSize="xs"
              color="rgba(255, 255, 255, 0.5)"
              fontWeight="500"
            >
              {isRefreshing ? 'Refreshing...' : pullDistance >= PULL_THRESHOLD ? 'Release to refresh' : 'Pull to refresh'}
            </Text>
          </Box>
        )}

        {/* ============ YOUR GROUPS TAB ============ */}
        {activeTab === 'your-groups' && (
          <>
            {loadingGroups && (
              <VStack py={20}>
                <Box position="relative">
                  <Box
                    position="absolute"
                    inset="-10px"
                    background="var(--church-primary)"
                    opacity={0.2}
                    filter="blur(20px)"
                    borderRadius="full"
                  />
                  <Spinner size="xl" color="var(--church-primary)" />
                </Box>
              </VStack>
            )}

            {!loadingGroups && myGroups.length === 0 && (
              <VStack py={16} gap={8}>
                <Box position="relative">
                  <Box
                    position="absolute"
                    inset="-20px"
                    background="linear-gradient(135deg, var(--church-primary), var(--church-accent))"
                    opacity={0.15}
                    filter="blur(30px)"
                    borderRadius="full"
                  />
                  <Box
                    p={6}
                    borderRadius="3xl"
                    bg="rgba(255, 255, 255, 0.04)"
                    border="1px solid rgba(255, 255, 255, 0.1)"
                    backdropFilter="blur(10px)"
                  >
                    <Users size={48} color="var(--church-primary)" strokeWidth={1.5} />
                  </Box>
                </Box>
                <VStack gap={3}>
                  <Text color="#f5f0eb" fontWeight="700" fontSize="xl" letterSpacing="-0.02em">
                    Find Your People
                  </Text>
                  <Text color="rgba(255, 255, 255, 0.5)" fontSize="sm" textAlign="center" maxW="280px" lineHeight="tall">
                    Join groups to connect with others who share your interests and journey
                  </Text>
                </VStack>
                <Box
                  as="button"
                  px={8}
                  py={4}
                  background="linear-gradient(135deg, var(--church-primary), var(--church-accent))"
                  borderRadius="2xl"
                  color="white"
                  fontSize="md"
                  fontWeight="700"
                  transition="all 0.3s"
                  boxShadow="0 8px 30px rgba(var(--church-primary-rgb), 0.3)"
                  _hover={{ transform: 'translateY(-2px)', boxShadow: '0 12px 40px rgba(var(--church-primary-rgb), 0.4)' }}
                  _active={{ transform: 'scale(0.98)' }}
                  onClick={() => setActiveTab('discover')}
                >
                  <HStack gap={2}>
                    <Compass size={18} />
                    <Text>Discover Groups</Text>
                  </HStack>
                </Box>
              </VStack>
            )}

            {!loadingGroups && myGroups.length > 0 && (
              <SimpleGrid columns={2} gap={4}>
                {myGroups.map((group, index) => (
                  <Box
                    key={group.id}
                    as="button"
                    position="relative"
                    borderRadius="2xl"
                    overflow="hidden"
                    transition="all 0.3s cubic-bezier(0.4, 0, 0.2, 1)"
                    transform="translateY(0)"
                    _hover={{ transform: 'translateY(-4px)' }}
                    _active={{ transform: 'scale(0.98)' }}
                    onClick={() => handleGroupClick(group)}
                    style={{ aspectRatio: index === 0 && myGroups.length > 1 ? 'auto' : '1' }}
                    gridColumn={index === 0 && myGroups.length > 2 ? 'span 2' : 'span 1'}
                    minH={index === 0 && myGroups.length > 2 ? '180px' : '160px'}
                  >
                    {/* Background gradient or image */}
                    <Box
                      position="absolute"
                      inset={0}
                      background={group.imageUrl ? `url(${group.imageUrl})` : getGradient(group.id)}
                      backgroundSize="cover"
                      backgroundPosition="center"
                    />

                    {/* Overlay gradient */}
                    <Box
                      position="absolute"
                      inset={0}
                      background="linear-gradient(180deg, rgba(0,0,0,0.1) 0%, rgba(0,0,0,0.7) 100%)"
                    />

                    {/* Shimmer effect on hover */}
                    <Box
                      position="absolute"
                      inset={0}
                      background="linear-gradient(135deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.1) 50%, rgba(255,255,255,0) 100%)"
                      opacity={0}
                      transition="opacity 0.3s"
                      _groupHover={{ opacity: 1 }}
                    />

                    {/* Content */}
                    <VStack
                      position="relative"
                      h="100%"
                      justify="flex-end"
                      align="flex-start"
                      p={4}
                      gap={2}
                    >
                      {/* Leader badge */}
                      {group.role === 'leader' && (
                        <HStack
                          position="absolute"
                          top={3}
                          right={3}
                          px={2}
                          py={1}
                          bg="rgba(255, 215, 0, 0.2)"
                          borderRadius="full"
                          border="1px solid rgba(255, 215, 0, 0.3)"
                        >
                          <Crown size={12} color="#ffd700" />
                          <Text fontSize="2xs" color="#ffd700" fontWeight="600">Leader</Text>
                        </HStack>
                      )}

                      <Text
                        color="white"
                        fontSize={index === 0 && myGroups.length > 2 ? 'lg' : 'md'}
                        fontWeight="700"
                        letterSpacing="-0.02em"
                        textAlign="left"
                        lineClamp={2}
                        textShadow="0 2px 8px rgba(0,0,0,0.5)"
                      >
                        {group.name}
                      </Text>

                      <HStack gap={2}>
                        <HStack gap={1} bg="rgba(255,255,255,0.15)" px={2} py={1} borderRadius="full">
                          <Users size={12} color="rgba(255,255,255,0.9)" />
                          <Text fontSize="xs" color="rgba(255,255,255,0.9)" fontWeight="500">
                            {group.memberCount}
                          </Text>
                        </HStack>
                        <Box
                          px={2}
                          py={1}
                          bg="rgba(255,255,255,0.15)"
                          borderRadius="full"
                        >
                          <MessageCircle size={12} color="rgba(255,255,255,0.9)" />
                        </Box>
                      </HStack>
                    </VStack>
                  </Box>
                ))}
              </SimpleGrid>
            )}
          </>
        )}

        {/* ============ DISCOVER TAB ============ */}
        {activeTab === 'discover' && (
          <>
            {loadingBrowse && (
              <VStack py={20}>
                <Box position="relative">
                  <Box
                    position="absolute"
                    inset="-10px"
                    background="var(--church-primary)"
                    opacity={0.2}
                    filter="blur(20px)"
                    borderRadius="full"
                  />
                  <Spinner size="xl" color="var(--church-primary)" />
                </Box>
              </VStack>
            )}

            {!loadingBrowse && discoverGroups.length === 0 && (
              <VStack py={16} gap={6}>
                <Box position="relative">
                  <Box
                    position="absolute"
                    inset="-15px"
                    background="var(--church-accent)"
                    opacity={0.1}
                    filter="blur(25px)"
                    borderRadius="full"
                  />
                  <Box
                    p={5}
                    borderRadius="2xl"
                    bg="rgba(255, 255, 255, 0.04)"
                    border="1px solid rgba(255, 255, 255, 0.08)"
                  >
                    <Sparkles size={40} color="var(--church-primary)" />
                  </Box>
                </Box>
                <Text color="rgba(255, 255, 255, 0.6)" fontSize="md" textAlign="center" fontWeight="500">
                  {myGroups.length > 0
                    ? "You're in all available groups!"
                    : 'No groups available yet'}
                </Text>
              </VStack>
            )}

            {!loadingBrowse && discoverGroups.length > 0 && (
              <VStack gap={4} align="stretch">
                {discoverGroups.map((group) => (
                  <Box
                    key={group.id}
                    position="relative"
                    borderRadius="2xl"
                    overflow="hidden"
                    bg="rgba(255, 255, 255, 0.03)"
                    border="1px solid rgba(255, 255, 255, 0.06)"
                    transition="all 0.3s"
                    _hover={{ bg: 'rgba(255, 255, 255, 0.05)', borderColor: 'rgba(255, 255, 255, 0.1)' }}
                    onClick={() => handleGroupClick(group)}
                    cursor="pointer"
                  >
                    {/* Top gradient bar */}
                    <Box
                      h="4px"
                      background={getGradient(group.id)}
                    />

                    <Box p={4}>
                      <HStack justify="space-between" align="start">
                        <HStack gap={4} flex={1}>
                          <Box
                            w="56px"
                            h="56px"
                            borderRadius="xl"
                            background={group.imageUrl ? `url(${group.imageUrl})` : getGradient(group.id)}
                            backgroundSize="cover"
                            backgroundPosition="center"
                            display="flex"
                            alignItems="center"
                            justifyContent="center"
                            flexShrink={0}
                            boxShadow="0 4px 12px rgba(0,0,0,0.2)"
                          >
                            {!group.imageUrl && (
                              <Text fontSize="xl" fontWeight="800" color="white" textShadow="0 2px 4px rgba(0,0,0,0.2)">
                                {group.name.charAt(0)}
                              </Text>
                            )}
                          </Box>
                          <VStack align="start" gap={1} flex={1}>
                            <Text color="#f5f0eb" fontSize="md" fontWeight="700" letterSpacing="-0.01em">
                              {group.name}
                            </Text>
                            {group.description && (
                              <Text color="rgba(255, 255, 255, 0.5)" fontSize="sm" lineClamp={2}>
                                {group.description}
                              </Text>
                            )}
                            <HStack gap={1} mt={1}>
                              <Users size={14} color="rgba(255, 255, 255, 0.4)" />
                              <Text color="rgba(255, 255, 255, 0.4)" fontSize="sm">
                                {group.memberCount} {group.memberCount === 1 ? 'member' : 'members'}
                              </Text>
                            </HStack>
                          </VStack>
                        </HStack>
                        <Box
                          as="button"
                          px={5}
                          py={2.5}
                          background="linear-gradient(135deg, var(--church-primary), var(--church-accent))"
                          borderRadius="xl"
                          color="white"
                          fontSize="sm"
                          fontWeight="700"
                          transition="all 0.2s"
                          boxShadow="0 4px 15px rgba(var(--church-primary-rgb), 0.3)"
                          _hover={{ transform: 'scale(1.05)', boxShadow: '0 6px 20px rgba(var(--church-primary-rgb), 0.4)' }}
                          _active={{ transform: 'scale(0.98)' }}
                          aria-disabled={joiningGroupId === group.id}
                          onClick={(e) => joiningGroupId !== group.id && handleJoinGroup(group.id, e)}
                        >
                          {joiningGroupId === group.id ? (
                            <Spinner size="sm" />
                          ) : (
                            <HStack gap={2}>
                              <UserPlus size={16} />
                              <Text>Join</Text>
                            </HStack>
                          )}
                        </Box>
                      </HStack>
                    </Box>
                  </Box>
                ))}
              </VStack>
            )}
          </>
        )}

        {/* ============ MY EVENTS TAB ============ */}
        {activeTab === 'my-events' && (
          <>
            {loadingMyEvents && (
              <VStack py={20}>
                <Box position="relative">
                  <Box
                    position="absolute"
                    inset="-10px"
                    background="var(--church-primary)"
                    opacity={0.2}
                    filter="blur(20px)"
                    borderRadius="full"
                  />
                  <Spinner size="xl" color="var(--church-primary)" />
                </Box>
              </VStack>
            )}

            {!loadingMyEvents && myEvents.length > 0 && (
              <VStack gap={4} align="stretch">
                {myEvents.map((event) => (
                  <Box
                    key={event.id}
                    position="relative"
                    borderRadius="2xl"
                    overflow="hidden"
                    bg="rgba(255, 255, 255, 0.03)"
                    border="1px solid rgba(255, 255, 255, 0.06)"
                    transition="all 0.3s"
                    _hover={{ bg: 'rgba(255, 255, 255, 0.05)', borderColor: 'rgba(255, 255, 255, 0.1)' }}
                    onClick={() => event.group && navigate(`/groups/${event.group.id}/events/${event.id}`)}
                    cursor="pointer"
                  >
                    {/* Event poster or gradient */}
                    {event.posterUrl ? (
                      <Box
                        h="120px"
                        background={`url(${event.posterUrl})`}
                        backgroundSize="cover"
                        backgroundPosition="center"
                      />
                    ) : (
                      <Box
                        h="80px"
                        background="linear-gradient(135deg, var(--church-primary) 0%, var(--church-accent) 100%)"
                        display="flex"
                        alignItems="center"
                        justifyContent="center"
                      >
                        <Calendar size={32} color="rgba(255,255,255,0.5)" />
                      </Box>
                    )}

                    <Box p={4}>
                      <VStack align="start" gap={2}>
                        {/* RSVP status badge */}
                        <HStack gap={2}>
                          <Box
                            px={2}
                            py={0.5}
                            borderRadius="full"
                            bg={event.userRsvpStatus === 'going' ? 'rgba(72, 187, 120, 0.2)' : 'rgba(236, 201, 75, 0.2)'}
                            border={`1px solid ${event.userRsvpStatus === 'going' ? 'rgba(72, 187, 120, 0.4)' : 'rgba(236, 201, 75, 0.4)'}`}
                          >
                            <HStack gap={1}>
                              {event.userRsvpStatus === 'going' ? (
                                <Check size={12} color="#48bb78" />
                              ) : (
                                <HelpCircle size={12} color="#ecc94b" />
                              )}
                              <Text fontSize="xs" color={event.userRsvpStatus === 'going' ? '#48bb78' : '#ecc94b'} fontWeight="600">
                                {event.userRsvpStatus === 'going' ? 'Going' : 'Maybe'}
                              </Text>
                            </HStack>
                          </Box>
                          {event.group && (
                            <Text fontSize="xs" color="rgba(255,255,255,0.4)">
                              {event.group.name}
                            </Text>
                          )}
                        </HStack>

                        <Text color="#f5f0eb" fontSize="md" fontWeight="700" letterSpacing="-0.01em">
                          {event.title}
                        </Text>

                        <HStack gap={4}>
                          <HStack gap={1.5}>
                            <Calendar size={14} color="var(--church-primary)" />
                            <Text fontSize="sm" color="rgba(255,255,255,0.6)">
                              {formatEventDate(event.eventDate)}
                            </Text>
                          </HStack>
                          {event.location && (
                            <HStack gap={1.5}>
                              <MapPin size={14} color="rgba(255,255,255,0.4)" />
                              <Text fontSize="sm" color="rgba(255,255,255,0.5)" lineClamp={1}>
                                {event.location}
                              </Text>
                            </HStack>
                          )}
                        </HStack>
                      </VStack>
                    </Box>
                  </Box>
                ))}
              </VStack>
            )}
          </>
        )}
      </Box>
    </Box>
  );
}


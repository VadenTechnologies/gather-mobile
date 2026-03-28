/**
 * Feed Tab
 * Warm, emotional design with stained-glass aesthetics
 */

import { useState } from 'react';
import { Box, VStack, HStack, Text, Spinner } from '@chakra-ui/react';
import { Plus, RefreshCw, Newspaper } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { useFeed, useRefreshFeed } from '@/hooks/useFeed';
import { useLiveStatus } from '@/hooks/useLiveStatus';
import PostCard from '@/components/feed/PostCard';
import PostComposer from '@/components/feed/PostComposer';
import PrayerButton from '@/components/PrayerButton';
import LiveBanner from '@/components/stream/LiveBanner';

// Get time-based greeting
function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function Feed() {
  const { church, branding, profile } = useAuthStore();
  const { data, isLoading, isError, error } = useFeed();
  const { isLive, liveItem, viewerCount } = useLiveStatus();
  const refreshFeed = useRefreshFeed();
  const [showComposer, setShowComposer] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const posts = data?.posts || [];

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await refreshFeed();
    } finally {
      setIsRefreshing(false);
    }
  };

  return (
    <Box minH="100vh" bg="#0c0a0f" position="relative" overflow="hidden">
      {/* Ambient glow - uses church primary color */}
      <Box
        position="absolute"
        top="-20%"
        left="-20%"
        width="70%"
        height="50%"
        background="radial-gradient(ellipse at center, var(--church-primary) 0%, transparent 60%)"
        opacity={0.1}
        pointerEvents="none"
        filter="blur(40px)"
      />
      <Box
        position="absolute"
        top="10%"
        right="-30%"
        width="60%"
        height="40%"
        background="radial-gradient(ellipse at center, var(--church-accent) 0%, transparent 60%)"
        opacity={0.06}
        pointerEvents="none"
        filter="blur(50px)"
      />

      {/* Header - Floating glass card */}
      <Box
      mt={5}
        pt={10}
        px={4}
        pb={4}
        position="relative"
        zIndex={10}
      >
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

          <HStack
            px={4}
            py={3}
            justify="space-between"
          >
            <HStack gap={3}>
              {/* Church logo with primary glow */}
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
                  overflow="hidden"
                  bg="rgba(255, 255, 255, 0.05)"
                  border="1px solid rgba(255, 255, 255, 0.1)"
                  position="relative"
                >
                  {branding?.logoUrl || church?.logoUrl ? (
                    <img
                      src={branding?.logoUrl || church?.logoUrl}
                      alt={church?.name}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  ) : (
                    <Box
                      w="100%"
                      h="100%"
                      background="linear-gradient(135deg, var(--church-primary) 0%, var(--church-accent) 100%)"
                      display="flex"
                      alignItems="center"
                      justifyContent="center"
                    >
                      <Text fontSize="md" fontWeight="700" color="white">
                        {church?.name?.charAt(0) || 'G'}
                      </Text>
                    </Box>
                  )}
                </Box>
              </Box>

              <VStack align="start" gap={0}>
                <Text
                  fontSize="md"
                  fontWeight="700"
                  color="#f5f0eb"
                  letterSpacing="-0.02em"
                >
                  {church?.name}
                </Text>
                <Text fontSize="xs" color="rgba(255, 255, 255, 0.45)">
                  {getGreeting()}, {profile?.firstName || 'friend'}
                </Text>
              </VStack>
            </HStack>

            <HStack gap={0}>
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
                color="rgba(255, 255, 255, 0.5)"
                borderRadius="lg"
                transition="all 0.2s"
                _hover={{ color: 'var(--church-primary)', bg: 'rgba(255, 255, 255, 0.05)' }}
                onClick={() => setShowComposer(true)}
              >
                <Plus size={18} />
              </Box>
            </HStack>
          </HStack>
        </Box>
      </Box>

      {/* Content */}
      <Box px={4} py={5} position="relative">
        {/* Live Banner - shows when church is live */}
        {isLive && liveItem && (
          <Box mb={5}>
            <LiveBanner liveItem={liveItem} viewerCount={viewerCount} />
          </Box>
        )}

        {/* Loading state */}
        {isLoading && (
          <VStack py={20} gap={5}>
            <Box position="relative">
              <Box
                position="absolute"
                inset="-10px"
                borderRadius="full"
                background="radial-gradient(circle, var(--church-primary) 0%, transparent 70%)"
                opacity={0.2}
                filter="blur(10px)"
              />
              <Spinner
                size="lg"
                color="var(--church-primary)"
                borderWidth="2px"
              />
            </Box>
            <Text color="rgba(255, 255, 255, 0.5)" fontSize="sm">
              Loading feed...
            </Text>
          </VStack>
        )}

        {/* Error state */}
        {isError && (
          <VStack py={20} gap={5}>
            <Text color="#e88080" fontSize="sm">
              {error instanceof Error ? error.message : 'Failed to load feed'}
            </Text>
            <Box
              as="button"
              px={5}
              py={2.5}
              bg="rgba(255, 255, 255, 0.05)"
              border="1px solid rgba(255, 255, 255, 0.1)"
              borderRadius="xl"
              color="#f5f0eb"
              fontSize="sm"
              fontWeight="500"
              transition="all 0.2s"
              _hover={{ bg: 'rgba(255, 255, 255, 0.08)', borderColor: 'var(--church-primary)' }}
              onClick={refreshFeed}
            >
              Try Again
            </Box>
          </VStack>
        )}

        {/* Empty state */}
        {!isLoading && !isError && posts.length === 0 && (
          <VStack py={20} gap={6}>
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
                <Newspaper size={36} color="var(--church-primary)" strokeWidth={1.5} />
              </Box>
            </Box>
            <VStack gap={2}>
              <Text color="#f5f0eb" fontWeight="600" fontSize="lg">
                No posts yet
              </Text>
              <Text
                color="rgba(255, 255, 255, 0.5)"
                fontSize="sm"
                textAlign="center"
                maxW="250px"
                lineHeight="1.6"
              >
                Church announcements and updates will appear here
              </Text>
            </VStack>
          </VStack>
        )}

        {/* Posts list */}
        {!isLoading && posts.length > 0 && (
          <VStack gap={5} align="stretch">
            {posts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                onComment={() => console.log('Comment:', post.id)}
                onShare={() => console.log('Share:', post.id)}
              />
            ))}
          </VStack>
        )}
      </Box>

      {/* Post Composer Modal */}
      <PostComposer
        isOpen={showComposer}
        onClose={() => setShowComposer(false)}
        onPostCreated={() => refreshFeed()}
      />
    </Box>
  );
}


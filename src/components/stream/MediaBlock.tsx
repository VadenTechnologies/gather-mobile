/**
 * Media Block Component
 *
 * Displays linked media (VOD/AOD) in feed posts.
 * Taps to open Stream app for playback.
 *
 * Enhanced styling to make VOD/AOD posts distinctive in the feed.
 */

import { Box, HStack, VStack, Text, Center } from '@chakra-ui/react';
import { Play, Music, ChevronRight, Tv } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { openStream } from '@/lib/streamLauncher';
import type { LinkedMedia } from '@/types';

interface MediaBlockProps {
  media: LinkedMedia;
  postId?: string;
}

// Format duration from seconds to mm:ss or hh:mm:ss
function formatDuration(seconds?: number): string {
  if (!seconds) return '';
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  
  if (hrs > 0) {
    return `${hrs}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export default function MediaBlock({ media, postId }: MediaBlockProps) {
  const { church } = useAuthStore();
  const isAudio = media.type === 'aod';

  const handleTap = async (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent post card navigation
    if (!church) return;

    await openStream(
      {
        type: media.type,
        id: media.id,
        churchId: church.id,
        churchSlug: church.slug,
        source: 'feed',
        postId,
      },
      media.title // Pass title for the install gate
    );
  };

  return (
    <Box
      as="button"
      w="calc(100% - 32px)"
      onClick={handleTap}
      mx={4}
      mb={4}
      position="relative"
      overflow="hidden"
      borderRadius="2xl"
      bg="linear-gradient(135deg, rgba(0, 0, 0, 0.4) 0%, rgba(0, 0, 0, 0.2) 100%)"
      border="1px solid"
      borderColor="color-mix(in srgb, var(--church-primary) 40%, transparent)"
      boxShadow="0 4px 20px var(--shadow-glow-primary), inset 0 1px 0 rgba(255, 255, 255, 0.05)"
      transition="all 0.25s ease"
      _hover={{
        borderColor: 'color-mix(in srgb, var(--church-primary) 60%, transparent)',
        boxShadow: '0 8px 30px var(--shadow-glow-primary), inset 0 1px 0 rgba(255, 255, 255, 0.08)',
        transform: 'translateY(-2px)',
      }}
      _active={{ transform: 'scale(0.98) translateY(0)' }}
    >
      {/* Top glow accent - uses church primary */}
      <Box
        position="absolute"
        top={0}
        left="20%"
        right="20%"
        height="1px"
        background="linear-gradient(90deg, transparent 0%, var(--church-primary) 50%, transparent 100%)"
        opacity={0.5}
        pointerEvents="none"
      />
      <HStack gap={0} align="stretch">
        {/* Thumbnail / Icon - Larger and more prominent */}
        <Box
          w="110px"
          minH="90px"
          position="relative"
          bg="linear-gradient(135deg, color-mix(in srgb, var(--church-primary) 30%, transparent) 0%, color-mix(in srgb, var(--church-primary) 40%, black) 100%)"
          flexShrink={0}
          borderRightRadius="none"
          borderLeftRadius="xl"
          overflow="hidden"
        >
          {media.artworkUrl ? (
            <Box
              position="absolute"
              inset={0}
              backgroundImage={`url(${media.artworkUrl})`}
              backgroundSize="cover"
              backgroundPosition="center"
            />
          ) : (
            <Center h="100%" bg="rgba(0, 0, 0, 0.2)">
              {isAudio ? (
                <Music size={28} color="var(--church-primary)" />
              ) : (
                <Play size={28} color="var(--church-primary)" />
              )}
            </Center>
          )}

          {/* Play button overlay - always visible */}
          <Center
            position="absolute"
            inset={0}
            bg="rgba(0, 0, 0, 0.25)"
          >
            <Box
              p={2.5}
              borderRadius="full"
              bg="color-mix(in srgb, var(--church-primary) 90%, black)"
              boxShadow="0 4px 15px var(--shadow-glow-primary)"
              backdropFilter="blur(4px)"
            >
              <Play size={18} color="white" fill="white" />
            </Box>
          </Center>

          {/* Duration badge */}
          {media.durationSeconds && (
            <Box
              position="absolute"
              bottom={2}
              right={2}
              px={2}
              py={0.5}
              bg="rgba(0, 0, 0, 0.8)"
              borderRadius="md"
              fontSize="xs"
              color="white"
              fontWeight="600"
              backdropFilter="blur(4px)"
            >
              {formatDuration(media.durationSeconds)}
            </Box>
          )}
        </Box>

        {/* Content */}
        <VStack flex={1} align="start" gap={1.5} p={3} minW={0}>
          {/* Type badge + Series */}
          <HStack gap={2} flexWrap="wrap">
            <Box
              px={2}
              py={0.5}
              bg="color-mix(in srgb, var(--church-primary) 25%, transparent)"
              borderRadius="md"
              fontSize="xs"
              fontWeight="700"
              color="var(--church-primary)"
              textTransform="uppercase"
              letterSpacing="0.05em"
            >
              {isAudio ? 'Listen' : 'Watch'}
            </Box>
            {media.seriesTitle && (
              <Text fontSize="xs" color="rgba(255, 255, 255, 0.5)" lineClamp={1}>
                {media.seriesTitle}
              </Text>
            )}
          </HStack>

          {/* Title */}
          <Text
            color="#f5f0eb"
            fontWeight="600"
            fontSize="md"
            lineClamp={2}
            textAlign="left"
            letterSpacing="-0.01em"
          >
            {media.title}
          </Text>

          {/* Open in Stream hint */}
          <HStack gap={1.5} color="rgba(255, 255, 255, 0.4)" fontSize="xs">
            <Tv size={12} />
            <Text>Open in Stream</Text>
          </HStack>
        </VStack>

        {/* Arrow with gradient background */}
        <Center
          px={3}
          bg="linear-gradient(90deg, transparent, color-mix(in srgb, var(--church-primary) 15%, transparent))"
        >
          <ChevronRight size={22} color="var(--church-primary)" />
        </Center>
      </HStack>
    </Box>
  );
}


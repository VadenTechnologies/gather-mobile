/**
 * Live Banner Component
 * 
 * Shows when church is live - taps to open Stream app.
 * Displays in Feed tab as a takeover banner.
 */

import { Box, HStack, VStack, Text } from '@chakra-ui/react';
import { Radio, Users, ChevronRight } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { openStream } from '@/lib/streamLauncher';
import type { LiveMediaPreview } from '@/types/stream';

interface LiveBannerProps {
  liveItem: LiveMediaPreview;
  viewerCount?: number;
  onOpenStream?: () => void;
}

export default function LiveBanner({ liveItem, viewerCount = 0, onOpenStream }: LiveBannerProps) {
  const { church } = useAuthStore();

  const handleTap = async () => {
    if (!church) return;

    const success = await openStream(
      {
        type: 'live',
        id: liveItem.id,
        churchId: church.id,
        churchSlug: church.slug,
        source: 'feed',
      },
      liveItem.title
    );

    if (success) {
      onOpenStream?.();
    }
  };

  return (
    <Box
      as="button"
      w="100%"
      onClick={handleTap}
      position="relative"
      overflow="hidden"
      borderRadius="2xl"
      bg="rgba(255, 255, 255, 0.04)"
      backdropFilter="blur(20px)"
      css={{ WebkitBackdropFilter: 'blur(20px)' }}
      border="1px solid rgba(255, 255, 255, 0.08)"
      boxShadow="0 4px 24px rgba(0, 0, 0, 0.2)"
      transition="all 0.2s"
      _hover={{ transform: 'scale(1.01)', borderColor: 'rgba(255, 255, 255, 0.15)' }}
      _active={{ transform: 'scale(0.99)' }}
    >
      {/* Live pulse glow */}
      <Box
        position="absolute"
        top={0}
        left={0}
        right={0}
        height="2px"
        background="linear-gradient(90deg, transparent 0%, #ef4444 50%, transparent 100%)"
        animation="pulse 2s ease-in-out infinite"
        css={{
          '@keyframes pulse': {
            '0%, 100%': { opacity: 0.5 },
            '50%': { opacity: 1 },
          },
        }}
      />

      {/* Thumbnail */}
      {liveItem.artworkUrl && (
        <Box
          position="absolute"
          inset={0}
          opacity={0.15}
          backgroundImage={`url(${liveItem.artworkUrl})`}
          backgroundSize="cover"
          backgroundPosition="center"
          filter="blur(20px)"
        />
      )}

      <HStack p={4} gap={4} position="relative">
        {/* Live indicator */}
        <Box
          position="relative"
          p={3}
          borderRadius="xl"
          bg="rgba(239, 68, 68, 0.15)"
          border="1px solid rgba(239, 68, 68, 0.3)"
        >
          <Box
            position="absolute"
            inset="-4px"
            borderRadius="xl"
            bg="rgba(239, 68, 68, 0.3)"
            filter="blur(8px)"
            animation="pulse 2s ease-in-out infinite"
          />
          <Radio size={24} color="#ef4444" />
        </Box>

        {/* Content */}
        <VStack flex={1} align="start" gap={1}>
          <HStack gap={2}>
            <Box
              px={2}
              py={0.5}
              bg="#ef4444"
              borderRadius="md"
              fontSize="xs"
              fontWeight="700"
              color="white"
              textTransform="uppercase"
              letterSpacing="0.05em"
            >
              Live Now
            </Box>
            {viewerCount > 0 && (
              <HStack gap={1} color="rgba(255, 255, 255, 0.5)" fontSize="xs">
                <Users size={12} />
                <Text>{viewerCount.toLocaleString()}</Text>
              </HStack>
            )}
          </HStack>
          <Text
            color="#f5f0eb"
            fontWeight="600"
            fontSize="md"
            lineClamp={1}
            textAlign="left"
          >
            {liveItem.title}
          </Text>
          {liveItem.description && (
            <Text
              color="rgba(255, 255, 255, 0.5)"
              fontSize="sm"
              lineClamp={1}
              textAlign="left"
            >
              {liveItem.description}
            </Text>
          )}
        </VStack>

        {/* Arrow */}
        <Box color="rgba(255, 255, 255, 0.4)">
          <ChevronRight size={24} />
        </Box>
      </HStack>
    </Box>
  );
}


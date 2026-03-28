/**
 * Live HQ Page
 * 
 * Full live experience page in Virtual Campus.
 * Shows current live stream, upcoming events, and recent broadcasts.
 */

import { Box, VStack, HStack, Text, Spinner, Center } from '@chakra-ui/react';
import { Radio, Play } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { useLiveHQData } from '@/hooks/useLiveStatus';
import { openStream } from '@/lib/streamLauncher';
import TakeNotesCTA from '@/components/stream/TakeNotesCTA';
import type { MediaPreview, ScheduledLiveEvent } from '@/types/stream';

export default function LiveHQ() {
  const { church } = useAuthStore();
  const { isLive, liveItem, isLoading } = useLiveHQData();

  const handleWatchLive = async () => {
    if (!church || !liveItem) return;
    await openStream(
      {
        type: 'live',
        id: liveItem.id,
        churchId: church.id,
        churchSlug: church.slug,
        source: 'live-page',
      },
      liveItem.title
    );
  };

  const handleWatchReplay = async (item: MediaPreview) => {
    if (!church) return;
    await openStream(
      {
        type: 'vod',
        id: item.id,
        churchId: church.id,
        churchSlug: church.slug,
        source: 'live-page',
      },
      item.title
    );
  };

  const handleViewScheduled = async (event: ScheduledLiveEvent) => {
    if (!church) return;
    await openStream(
      {
        type: 'live',
        id: event.id,
        churchId: church.id,
        churchSlug: church.slug,
        source: 'live-page',
      },
      event.title
    );
  };

  // Reserved for future sections
  void handleWatchReplay;
  void handleViewScheduled;

  if (isLoading) {
    return (
      <Center minH="100vh" bg="#0c0a0f">
        <Spinner size="lg" color="var(--church-primary)" />
      </Center>
    );
  }

  return (
    <Box minH="100vh" bg="#0c0a0f" position="relative" overflow="hidden">
      {/* Ambient glow */}
      <Box
        position="absolute"
        top="-20%"
        left="-20%"
        width="70%"
        height="50%"
        background={isLive 
          ? "radial-gradient(ellipse at center, #ef4444 0%, transparent 60%)"
          : "radial-gradient(ellipse at center, var(--church-primary) 0%, transparent 60%)"
        }
        opacity={0.1}
        pointerEvents="none"
        filter="blur(40px)"
      />

      {/* Header */}
      <Box pt={14} px={4} pb={4}>
        <HStack gap={3}>
          <Box
            p={2}
            borderRadius="xl"
            bg={isLive ? "rgba(239, 68, 68, 0.15)" : "rgba(255, 255, 255, 0.05)"}
            border={isLive ? "1px solid rgba(239, 68, 68, 0.3)" : "1px solid rgba(255, 255, 255, 0.1)"}
          >
            <Radio size={24} color={isLive ? "#ef4444" : "rgba(255, 255, 255, 0.5)"} />
          </Box>
          <VStack align="start" gap={0}>
            <Text fontSize="xl" fontWeight="700" color="#f5f0eb">
              Live
            </Text>
            <Text fontSize="sm" color="rgba(255, 255, 255, 0.5)">
              {isLive ? 'Streaming now' : 'No active stream'}
            </Text>
          </VStack>
        </HStack>
      </Box>

      {/* Live Now Section */}
      {isLive && liveItem && (
        <Box px={4} pb={6}>
          <Box
            as="button"
            w="100%"
            onClick={handleWatchLive}
            position="relative"
            overflow="hidden"
            borderRadius="2xl"
            bg="rgba(255, 255, 255, 0.04)"
            border="1px solid rgba(239, 68, 68, 0.3)"
            transition="all 0.2s"
            _hover={{ transform: 'scale(1.01)' }}
          >
            {/* Thumbnail */}
            <Box
              h="200px"
              bg="rgba(0, 0, 0, 0.3)"
              backgroundImage={liveItem.artworkUrl ? `url(${liveItem.artworkUrl})` : undefined}
              backgroundSize="cover"
              backgroundPosition="center"
              position="relative"
            >
              {/* Play overlay */}
              <Center position="absolute" inset={0} bg="rgba(0, 0, 0, 0.3)">
                <Box
                  p={4}
                  borderRadius="full"
                  bg="rgba(239, 68, 68, 0.9)"
                  boxShadow="0 4px 20px rgba(239, 68, 68, 0.5)"
                >
                  <Play size={32} color="white" fill="white" />
                </Box>
              </Center>
              {/* Live badge */}
              <Box position="absolute" top={3} left={3}>
                <Box
                  px={2}
                  py={1}
                  bg="#ef4444"
                  borderRadius="md"
                  fontSize="xs"
                  fontWeight="700"
                  color="white"
                  textTransform="uppercase"
                >
                  Live
                </Box>
              </Box>
            </Box>
            <Box p={4}>
              <Text color="#f5f0eb" fontWeight="600" fontSize="lg" textAlign="left">
                {liveItem.title}
              </Text>
              {liveItem.description && (
                <Text color="rgba(255, 255, 255, 0.5)" fontSize="sm" mt={1} textAlign="left">
                  {liveItem.description}
                </Text>
              )}
            </Box>
          </Box>

          {/* Take Notes CTA */}
          <Box mt={4}>
            <TakeNotesCTA
              mediaId={liveItem.id}
              mediaType="live"
              mediaTitle={liveItem.title}
            />
          </Box>
        </Box>
      )}
    </Box>
  );
}


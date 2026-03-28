/**
 * Take Notes CTA Component
 * 
 * A call-to-action button that opens the Stream app's notes panel.
 * Used in Live HQ and other places where users might want to take notes.
 */

import { Box, HStack, Text } from '@chakra-ui/react';
import { PenLine, ChevronRight } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { openStream } from '@/lib/streamLauncher';

interface TakeNotesCTAProps {
  /** The media item ID to attach notes to */
  mediaId?: string;
  /** The type of media (live, vod, aod) */
  mediaType?: 'live' | 'vod' | 'aod';
  /** Optional title for context */
  mediaTitle?: string;
  /** Variant: 'banner' for full-width, 'button' for compact */
  variant?: 'banner' | 'button';
}

export default function TakeNotesCTA({
  mediaId,
  mediaType: _mediaType = 'live',
  mediaTitle,
  variant = 'banner',
}: TakeNotesCTAProps) {
  // mediaType reserved for future use
  void _mediaType;
  const { church } = useAuthStore();

  const handleTap = async () => {
    if (!church) return;

    await openStream(
      {
        type: 'notes',
        id: mediaId,
        churchId: church.id,
        churchSlug: church.slug,
        source: 'live-page',
      },
      mediaTitle
    );
  };

  if (variant === 'button') {
    return (
      <Box
        as="button"
        onClick={handleTap}
        display="flex"
        alignItems="center"
        gap={2}
        px={4}
        py={2}
        bg="rgba(255, 255, 255, 0.05)"
        border="1px solid rgba(255, 255, 255, 0.1)"
        borderRadius="xl"
        transition="all 0.2s"
        _hover={{
          bg: 'rgba(255, 255, 255, 0.08)',
          borderColor: 'var(--church-primary)',
        }}
        _active={{ transform: 'scale(0.98)' }}
      >
        <PenLine size={18} color="var(--church-primary)" />
        <Text fontSize="sm" fontWeight="600" color="#f5f0eb">
          Take Notes
        </Text>
      </Box>
    );
  }

  return (
    <Box
      as="button"
      onClick={handleTap}
      w="100%"
      p={4}
      bg="rgba(255, 255, 255, 0.03)"
      border="1px solid rgba(255, 255, 255, 0.08)"
      borderRadius="xl"
      transition="all 0.2s"
      _hover={{
        bg: 'rgba(255, 255, 255, 0.05)',
        borderColor: 'var(--church-primary)',
      }}
      _active={{ transform: 'scale(0.99)' }}
    >
      <HStack justify="space-between">
        <HStack gap={3}>
          <Box
            p={2.5}
            borderRadius="lg"
            bg="rgba(255, 255, 255, 0.05)"
          >
            <PenLine size={20} color="var(--church-primary)" />
          </Box>
          <Box textAlign="left">
            <Text fontSize="sm" fontWeight="600" color="#f5f0eb">
              Take Notes
            </Text>
            <Text fontSize="xs" color="rgba(255, 255, 255, 0.5)">
              {mediaTitle 
                ? `Capture thoughts on "${mediaTitle}"`
                : 'Capture your thoughts in Stream'
              }
            </Text>
          </Box>
        </HStack>
        <ChevronRight size={20} color="rgba(255, 255, 255, 0.3)" />
      </HStack>
    </Box>
  );
}


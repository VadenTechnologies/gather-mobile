/**
 * Stream Gate Modal
 *
 * Shows when user tries to open Stream content.
 * Provides option to open Stream app or install it.
 */

import { Box, VStack, HStack, Text, Center } from '@chakra-ui/react';
import { X, Play, Music, Radio, ExternalLink } from 'lucide-react';
import { openStoreForStream, buildStreamWebUrl, buildStreamDeepLink, type StreamLaunchPayload } from '@/lib/streamLauncher';
import { Capacitor } from '@capacitor/core';
import { AppLauncher } from '@capacitor/app-launcher';

interface StreamInstallGateProps {
  isOpen: boolean;
  onClose: () => void;
  payload: StreamLaunchPayload;
  mediaTitle?: string;
  mediaType?: 'live' | 'vod' | 'aod';
}

export default function StreamInstallGate({
  isOpen,
  onClose,
  payload,
  mediaTitle,
  mediaType = 'vod',
}: StreamInstallGateProps) {
  if (!isOpen) return null;

  const isNative = Capacitor.isNativePlatform();

  const handleOpenStream = async () => {
    // Try to open Stream app with deep link using AppLauncher
    const deepLink = buildStreamDeepLink(payload);
    console.log('[StreamGate] Opening Stream via AppLauncher:', deepLink);

    try {
      const { completed } = await AppLauncher.openUrl({ url: deepLink });
      console.log('[StreamGate] AppLauncher.openUrl completed:', completed);
      if (completed) {
        onClose();
      } else {
        // App not installed - user can tap "Get Gather Stream"
        console.log('[StreamGate] Stream app not installed');
      }
    } catch (error) {
      console.error('[StreamGate] Failed to open Stream:', error);
    }
  };

  const handleInstall = async () => {
    await openStoreForStream();
    onClose();
  };

  const handleOpenWeb = () => {
    const webUrl = buildStreamWebUrl(payload);
    window.open(webUrl, '_blank');
    onClose();
  };

  // Mark as used
  void handleOpenWeb;

  const getIcon = () => {
    switch (mediaType) {
      case 'live':
        return <Radio size={32} color="var(--church-primary)" />;
      case 'aod':
        return <Music size={32} color="var(--church-primary)" />;
      default:
        return <Play size={32} color="var(--church-primary)" />;
    }
  };

  const getTypeLabel = () => {
    switch (mediaType) {
      case 'live':
        return 'live stream';
      case 'aod':
        return 'audio';
      default:
        return 'video';
    }
  };

  return (
    <Box
      position="fixed"
      inset={0}
      zIndex={1000}
      display="flex"
      alignItems="flex-end"
      justifyContent="center"
      onClick={onClose}
    >
      {/* Backdrop */}
      <Box
        position="absolute"
        inset={0}
        bg="rgba(0, 0, 0, 0.7)"
        backdropFilter="blur(4px)"
      />

      {/* Modal */}
      <Box
        position="relative"
        w="100%"
        maxW="500px"
        bg="#1a1a1f"
        borderTopRadius="3xl"
        overflow="hidden"
        onClick={(e: React.MouseEvent) => e.stopPropagation()}
        animation="slideUp 0.3s ease-out"
        css={{
          '@keyframes slideUp': {
            from: { transform: 'translateY(100%)' },
            to: { transform: 'translateY(0)' },
          },
        }}
      >
        {/* Handle */}
        <Center pt={3} pb={2}>
          <Box w="40px" h="4px" bg="rgba(255, 255, 255, 0.2)" borderRadius="full" />
        </Center>

        {/* Close button */}
        <Box
          as="button"
          position="absolute"
          top={3}
          right={3}
          p={2}
          color="rgba(255, 255, 255, 0.5)"
          borderRadius="full"
          transition="all 0.2s"
          _hover={{ color: 'white', bg: 'rgba(255, 255, 255, 0.1)' }}
          onClick={onClose}
        >
          <X size={20} />
        </Box>

        {/* Content */}
        <VStack gap={5} px={6} pb={8} pt={4}>
          {/* Icon */}
          <Box
            p={4}
            borderRadius="2xl"
            bg="rgba(255, 255, 255, 0.05)"
            border="1px solid rgba(255, 255, 255, 0.1)"
          >
            {getIcon()}
          </Box>

          {/* Title */}
          <VStack gap={2}>
            <Text fontSize="xl" fontWeight="700" color="#f5f0eb" textAlign="center">
              Open in Gather Stream
            </Text>
            <Text fontSize="sm" color="rgba(255, 255, 255, 0.6)" textAlign="center" maxW="280px">
              {mediaTitle 
                ? `Watch "${mediaTitle}" in the Gather Stream app for the best experience.`
                : `This ${getTypeLabel()} is available in the Gather Stream app.`
              }
            </Text>
          </VStack>

          {/* Actions */}
          <VStack gap={3} w="100%">
            {isNative && (
              <>
                {/* Primary: Open Stream App */}
                <Box
                  as="button"
                  w="100%"
                  py={4}
                  px={6}
                  bg="var(--church-primary)"
                  borderRadius="xl"
                  display="flex"
                  alignItems="center"
                  justifyContent="center"
                  gap={2}
                  transition="all 0.2s"
                  _hover={{ opacity: 0.9 }}
                  _active={{ transform: 'scale(0.98)' }}
                  onClick={handleOpenStream}
                >
                  <ExternalLink size={20} color="white" />
                  <Text fontWeight="600" color="white">
                    Open in Stream
                  </Text>
                </Box>

                {/* Secondary: Install if not installed */}
                <HStack gap={1} color="rgba(255, 255, 255, 0.5)" fontSize="sm">
                  <Text>Don't have it?</Text>
                  <Box
                    as="button"
                    color="var(--church-primary)"
                    fontWeight="600"
                    _hover={{ textDecoration: 'underline' }}
                    onClick={handleInstall}
                  >
                    Get Gather Stream
                  </Box>
                </HStack>
              </>
            )}
          </VStack>
        </VStack>
      </Box>
    </Box>
  );
}


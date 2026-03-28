/**
 * Giving Tab
 * Embeds the church's giving URL as a seamless WebView
 * Falls back to in-app browser if iframe is blocked
 */

import { useState, useEffect, useRef } from 'react';
import { Box, VStack, HStack, Text, Spinner, Center, Button } from '@chakra-ui/react';
import { Heart, ExternalLink } from 'lucide-react';
import { Browser } from '@capacitor/browser';
import { Capacitor } from '@capacitor/core';
import { useAuthStore } from '@/store/authStore';
import PrayerButton from '@/components/PrayerButton';

export default function Giving() {
  const { church, branding } = useAuthStore();
  const givingUrl = branding?.givingUrl;
  const [isLoading, setIsLoading] = useState(true);
  const [iframeBlocked, setIframeBlocked] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const loadTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Open in-app browser as fallback
  const openInBrowser = async () => {
    if (!givingUrl) return;

    if (Capacitor.isNativePlatform()) {
      await Browser.open({
        url: givingUrl,
        presentationStyle: 'fullscreen',
        toolbarColor: branding?.primaryColor || '#1a1a1a'
      });
    } else {
      window.open(givingUrl, '_blank');
    }
  };

  // Detect if iframe failed to load (blocked by X-Frame-Options)
  useEffect(() => {
    if (!givingUrl) return;

    // Set a timeout - if iframe hasn't loaded in 5 seconds, assume it's blocked
    loadTimeoutRef.current = setTimeout(() => {
      if (isLoading) {
        setIframeBlocked(true);
        setIsLoading(false);
      }
    }, 5000);

    return () => {
      if (loadTimeoutRef.current) {
        clearTimeout(loadTimeoutRef.current);
      }
    };
  }, [givingUrl, isLoading]);

  const handleIframeLoad = () => {
    // Clear the timeout since iframe loaded
    if (loadTimeoutRef.current) {
      clearTimeout(loadTimeoutRef.current);
    }
    setIsLoading(false);


  };

  const handleIframeError = () => {
    if (loadTimeoutRef.current) {
      clearTimeout(loadTimeoutRef.current);
    }
    setIframeBlocked(true);
    setIsLoading(false);
  };

  // If no giving URL configured, show placeholder
  if (!givingUrl) {
    return (
      <Box minH="100vh" bg="bg.canvas" position="relative">
        {/* Ambient glow */}
        <Box
          position="absolute"
          top="20%"
          left="50%"
          transform="translateX(-50%)"
          width="100%"
          height="40%"
          background="radial-gradient(ellipse at center, var(--church-primary) 0%, transparent 70%)"
          opacity={0.05}
          pointerEvents="none"
        />

        {/* Header */}
        <HStack
          pt="calc(var(--safe-area-top) + 1rem)"
          px={5}
          pb={4}
          justify="space-between"
          position="relative"
        >
          <Text fontSize="xl" fontWeight="700" color="text.primary">
            Giving
          </Text>
          <PrayerButton />
        </HStack>

        {/* Content */}
        <VStack px={5} pt={8} gap={6}>
          <Box
            p={5}
            borderRadius="full"
            bg="linear-gradient(135deg, var(--church-primary) 0%, var(--church-accent) 100%)"
            boxShadow="glow"
          >
            <Heart size={40} color="white" fill="white" />
          </Box>

          <VStack gap={2} textAlign="center" maxW="300px">
            <Text fontSize="2xl" fontWeight="700" color="text.primary">
              Give Generously
            </Text>
            <Text color="text.secondary" lineHeight="1.6">
              Your generosity helps {church?.name || 'our church'} continue its mission
              and serve our community.
            </Text>
          </VStack>

          <Box
            mt={4}
            p={4}
            bg="bg.surface"
            borderRadius="xl"
            border="1px solid"
            borderColor="border.subtle"
          >
            <Text color="text.muted" fontSize="sm" textAlign="center">
              Online giving is not yet configured
            </Text>
          </Box>
        </VStack>
      </Box>
    );
  }

  // If iframe is blocked, show fallback with browser button
  if (iframeBlocked) {
    return (
      <Box minH="100vh" bg="bg.canvas" position="relative">
        {/* Ambient glow */}
        <Box
          position="absolute"
          top="20%"
          left="50%"
          transform="translateX(-50%)"
          width="100%"
          height="40%"
          background="radial-gradient(ellipse at center, var(--church-primary) 0%, transparent 70%)"
          opacity={0.05}
          pointerEvents="none"
        />

        {/* Header */}
        <HStack
          pt="calc(var(--safe-area-top) + 1rem)"
          px={5}
          pb={4}
          justify="space-between"
          position="relative"
        >
          <Text fontSize="xl" fontWeight="700" color="text.primary">
            Giving
          </Text>
          <PrayerButton />
        </HStack>

        {/* Content */}
        <VStack px={5} pt={8} gap={6}>
          <Box
            p={5}
            borderRadius="full"
            bg="linear-gradient(135deg, var(--church-primary) 0%, var(--church-accent) 100%)"
            boxShadow="glow"
          >
            <Heart size={40} color="white" fill="white" />
          </Box>

          <VStack gap={2} textAlign="center" maxW="300px">
            <Text fontSize="2xl" fontWeight="700" color="text.primary">
              Give Generously
            </Text>
            <Text color="text.secondary" lineHeight="1.6">
              Your generosity helps {church?.name || 'our church'} continue its mission
              and serve our community.
            </Text>
          </VStack>

          <Button
            mt={4}
            size="lg"
            px={10}
            bg="linear-gradient(135deg, var(--church-primary) 0%, var(--church-primary-dark) 100%)"
            color="white"
            borderRadius="xl"
            boxShadow="glow"
            _hover={{
              transform: 'translateY(-1px)',
              boxShadow: 'glow-lg',
            }}
            onClick={openInBrowser}
          >
            <Box as={ExternalLink} mr={2} w={4} h={4} />
            Open Giving Page
          </Button>
        </VStack>
      </Box>
    );
  }

  // Embedded WebView for giving
  return (
    <Box
      minH="100vh"
      bg="bg.canvas"
      display="flex"
      flexDirection="column"
    >
      {/* Header */}
      <HStack
        pt="calc(var(--safe-area-top) + 1rem)"
        px={5}
        pb={3}
        justify="space-between"
        flexShrink={0}
      >
        <Text fontSize="xl" fontWeight="700" color="text.primary">
          Giving
        </Text>
        <PrayerButton />
      </HStack>

      {/* WebView Container */}
      <Box
        flex="1"
        position="relative"
        mx={0}
        mb="0"
        overflow="hidden"
      >
        {/* Loading spinner */}
        {isLoading && (
          <Center
            position="absolute"
            top={0}
            left={0}
            right={0}
            bottom={0}
            bg="bg.canvas"
            zIndex={1}
          >
            <VStack gap={4}>
              <Spinner size="xl" color="var(--church-primary)" />
              <Text color="text.muted">Loading giving page...</Text>
            </VStack>
          </Center>
        )}

        {/* Embedded iframe */}
        <iframe
          ref={iframeRef}
          src={givingUrl}
          title="Giving"
          width="100%"
          height="100%"
          style={{
            border: 'none',
            minHeight: 'calc(100vh - 140px)',
          }}
          onLoad={handleIframeLoad}
          onError={handleIframeError}
        />
      </Box>
    </Box>
  );
}


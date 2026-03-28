/**
 * Change Church Page
 * Warning and ability to enter new church ID/slug to switch churches
 */

import { useState } from 'react';
import { Box, VStack, HStack, Text, Input, Spinner, Dialog, Portal } from '@chakra-ui/react';
import { ChevronLeft, AlertTriangle, Building2, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import Parse from 'parse';

export default function ChangeChurch() {
  const { church, refreshUser } = useAuthStore();
  const navigate = useNavigate();
  
  const [churchIdOrSlug, setChurchIdOrSlug] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [showConfirm, setShowConfirm] = useState(false);

  const handleChange = async () => {
    if (!churchIdOrSlug.trim()) {
      setError('Please enter a church ID or slug');
      return;
    }
    
    setIsLoading(true);
    setError('');
    
    try {
      const result = await Parse.Cloud.run('changeChurch', {
        currentChurchId: church?.id,
        newChurchIdOrSlug: churchIdOrSlug.trim(),
      });
      
      if (result.success) {
        // Re-initialize the app with the new church
        // Note: In a white-label app, this would typically require an app restart
        // For now, we'll just refresh the user data and redirect
        await refreshUser();
        setShowConfirm(false);
        
        // Show success message and offer to restart/reload
        alert(`Successfully joined ${result.church.name}! The app will now reload.`);
        window.location.reload();
      }
    } catch (err) {
      console.error('Failed to change church:', err);
      setError(err instanceof Error ? err.message : 'Failed to change church');
      setShowConfirm(false);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Box minH="100vh" bg="#0c0a0f" position="relative" overflow="hidden">
      {/* Ambient glow */}
      <Box
        position="absolute"
        top="-15%"
        left="-10%"
        width="60%"
        height="40%"
        background="radial-gradient(ellipse at center, #f59e0b 0%, transparent 60%)"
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
            onClick={() => navigate('/profile/settings')}
          >
            <ChevronLeft size={24} />
          </Box>
          <Text fontSize="lg" fontWeight="600" color="#f5f0eb">
            Change Church
          </Text>
          <Box w="40px" />
        </HStack>
      </Box>

      {/* Content */}
      <VStack px={4} gap={6} align="stretch">
        {/* Warning Banner */}
        <Box
          p={4}
          bg="rgba(245, 158, 11, 0.1)"
          borderRadius="xl"
          border="1px solid rgba(245, 158, 11, 0.2)"
        >
          <HStack gap={3} align="start">
            <AlertTriangle size={20} color="#f59e0b" style={{ flexShrink: 0, marginTop: 2 }} />
            <VStack align="start" gap={1}>
              <Text fontSize="sm" fontWeight="600" color="#f59e0b">
                Important Information
              </Text>
              <Text fontSize="xs" color="rgba(255, 255, 255, 0.6)" lineHeight="1.5">
                Changing churches will switch your app to a different church community. 
                Your profile data will be copied to the new church, but your group 
                memberships and church-specific content will not transfer.
              </Text>
            </VStack>
          </HStack>
        </Box>

        {/* Current Church */}
        <VStack align="stretch" gap={2}>
          <Text fontSize="xs" color="rgba(255, 255, 255, 0.4)" fontWeight="600" textTransform="uppercase" px={1}>
            Current Church
          </Text>
          <HStack
            p={4}
            bg="rgba(255, 255, 255, 0.03)"
            borderRadius="xl"
            border="1px solid rgba(255, 255, 255, 0.06)"
            gap={3}
          >
            <Box p={2} borderRadius="lg" bg="var(--church-primary)" opacity={0.2}>
              <Building2 size={20} color="var(--church-primary)" />
            </Box>
            <VStack align="start" gap={0} flex={1}>
              <Text fontSize="sm" fontWeight="500" color="#f5f0eb">
                {church?.name || 'Unknown Church'}
              </Text>
              <Text fontSize="xs" color="rgba(255, 255, 255, 0.4)">
                ID: {church?.id || 'N/A'}
              </Text>
            </VStack>
          </HStack>
        </VStack>

        {/* New Church Input */}
        <VStack align="stretch" gap={2}>
          <Text fontSize="xs" color="rgba(255, 255, 255, 0.4)" fontWeight="600" textTransform="uppercase" px={1}>
            New Church ID or Slug
          </Text>
          <Input
            value={churchIdOrSlug}
            onChange={(e) => setChurchIdOrSlug(e.target.value)}
            placeholder="Enter church ID or slug..."
            p={4}
            h="auto"
            bg="rgba(255, 255, 255, 0.03)"
            border="1px solid rgba(255, 255, 255, 0.08)"
            borderRadius="xl"
            color="#f5f0eb"
            fontSize="sm"
            _placeholder={{ color: 'rgba(255, 255, 255, 0.3)' }}
            _focus={{
              outline: 'none',
              borderColor: 'var(--church-primary)',
              bg: 'rgba(255, 255, 255, 0.05)'
            }}
          />
        </VStack>

        {/* Error message */}
        {error && (
          <Box p={3} bg="rgba(239, 68, 68, 0.1)" borderRadius="xl">
            <Text color="#ef4444" fontSize="sm" textAlign="center">{error}</Text>
          </Box>
        )}

        {/* Change Button */}
        <Box
          as="button"
          p={4}
          bg="linear-gradient(135deg, #f59e0b 0%, #d97706 100%)"
          borderRadius="xl"
          display="flex"
          alignItems="center"
          justifyContent="center"
          gap={2}
          onClick={() => setShowConfirm(true)}
          opacity={!churchIdOrSlug.trim() || isLoading ? 0.5 : 1}
          pointerEvents={!churchIdOrSlug.trim() || isLoading ? 'none' : 'auto'}
          _hover={{ opacity: 0.9 }}
          transition="opacity 0.2s"
        >
          {isLoading ? (
            <Spinner size="sm" color="white" />
          ) : (
            <>
              <Text fontSize="sm" fontWeight="600" color="white">
                Change Church
              </Text>
              <ArrowRight size={16} color="white" />
            </>
          )}
        </Box>

        {/* Additional info */}
        <Text fontSize="xs" color="rgba(255, 255, 255, 0.3)" textAlign="center" px={4}>
          You can get the church ID or slug from your new church's administrator.
        </Text>
      </VStack>

      {/* Confirmation Dialog */}
      <Dialog.Root open={showConfirm} onOpenChange={(e) => !isLoading && setShowConfirm(e.open)}>
        <Portal>
          <Dialog.Backdrop bg="blackAlpha.800" backdropFilter="blur(4px)" />
          <Dialog.Positioner>
            <Dialog.Content
              bg="#1a1721"
              borderRadius="2xl"
              border="1px solid rgba(255, 255, 255, 0.1)"
              mx={4}
              maxW="400px"
              p={6}
            >
              <VStack gap={4} align="stretch">
                <VStack gap={2} align="center">
                  <Box
                    p={3}
                    borderRadius="full"
                    bg="rgba(245, 158, 11, 0.1)"
                  >
                    <AlertTriangle size={24} color="#f59e0b" />
                  </Box>
                  <Dialog.Title fontSize="lg" fontWeight="600" color="#f5f0eb" textAlign="center">
                    Confirm Church Change
                  </Dialog.Title>
                  <Dialog.Description fontSize="sm" color="rgba(255, 255, 255, 0.6)" textAlign="center">
                    Are you sure you want to leave "{church?.name}" and join a new church?
                    This action cannot be easily undone.
                  </Dialog.Description>
                </VStack>

                <HStack gap={3} pt={2}>
                  <Box
                    as="button"
                    flex={1}
                    p={3}
                    bg="rgba(255, 255, 255, 0.05)"
                    borderRadius="xl"
                    border="1px solid rgba(255, 255, 255, 0.1)"
                    onClick={() => setShowConfirm(false)}
                    opacity={isLoading ? 0.5 : 1}
                    pointerEvents={isLoading ? 'none' : 'auto'}
                  >
                    <Text fontSize="sm" fontWeight="500" color="rgba(255, 255, 255, 0.6)" textAlign="center">
                      Cancel
                    </Text>
                  </Box>
                  <Box
                    as="button"
                    flex={1}
                    p={3}
                    bg="linear-gradient(135deg, #f59e0b 0%, #d97706 100%)"
                    borderRadius="xl"
                    onClick={handleChange}
                    display="flex"
                    alignItems="center"
                    justifyContent="center"
                    gap={2}
                    opacity={isLoading ? 0.7 : 1}
                  >
                    {isLoading ? (
                      <Spinner size="sm" color="white" />
                    ) : (
                      <Text fontSize="sm" fontWeight="600" color="white" textAlign="center">
                        Change Church
                      </Text>
                    )}
                  </Box>
                </HStack>
              </VStack>
            </Dialog.Content>
          </Dialog.Positioner>
        </Portal>
      </Dialog.Root>
    </Box>
  );
}


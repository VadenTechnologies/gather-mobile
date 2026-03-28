/**
 * GroupActionSheet Component
 * Bottom sheet showing action options for group members
 * Leaders see: Create Post, Create Event
 * Members see: Create Post only
 */

import { Box, VStack, HStack, Text } from '@chakra-ui/react';
import { FileText, Calendar, X } from 'lucide-react';

interface GroupActionSheetProps {
  isOpen: boolean;
  onClose: () => void;
  isLeader: boolean;
  onCreatePost: () => void;
  onCreateEvent: () => void;
}

export default function GroupActionSheet({
  isOpen,
  onClose,
  isLeader,
  onCreatePost,
  onCreateEvent,
}: GroupActionSheetProps) {
  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <Box
        position="fixed"
        inset={0}
        bg="blackAlpha.700"
        zIndex={1000}
        onClick={onClose}
      />

      {/* Sheet */}
      <Box
        position="fixed"
        bottom={0}
        left={0}
        right={0}
        bg="#1a1a1a"
        borderTopRadius="2xl"
        zIndex={1001}
        pb="env(safe-area-inset-bottom)"
        animation="slideUp 0.3s ease-out"
        css={{
          '@keyframes slideUp': {
            from: { transform: 'translateY(100%)' },
            to: { transform: 'translateY(0)' },
          },
        }}
      >
        {/* Handle */}
        <Box display="flex" justifyContent="center" pt={3} pb={2}>
          <Box w={10} h={1} bg="whiteAlpha.300" borderRadius="full" />
        </Box>

        {/* Header */}
        <HStack px={5} py={3} justify="space-between" borderBottom="1px solid" borderColor="whiteAlpha.100">
          <Text fontSize="lg" fontWeight="600" color="white">
            Create
          </Text>
          <Box as="button" p={2} onClick={onClose}>
            <X size={20} color="rgba(255,255,255,0.6)" />
          </Box>
        </HStack>

        {/* Options */}
        <VStack gap={0} py={2}>
          {/* Create Post - Available to all members */}
          <HStack
            as="button"
            w="full"
            px={5}
            py={4}
            gap={4}
            _hover={{ bg: 'whiteAlpha.50' }}
            _active={{ bg: 'whiteAlpha.100' }}
            onClick={() => {
              onClose();
              onCreatePost();
            }}
          >
            <Box
              p={3}
              borderRadius="xl"
              bg="var(--church-primary)"
              color="white"
            >
              <FileText size={22} />
            </Box>
            <VStack align="start" gap={0}>
              <Text fontSize="md" fontWeight="600" color="white">
                New Post
              </Text>
              <Text fontSize="sm" color="whiteAlpha.600">
                Share an update with the group
              </Text>
            </VStack>
          </HStack>

          {/* Create Event - Leaders only */}
          {isLeader && (
            <HStack
              as="button"
              w="full"
              px={5}
              py={4}
              gap={4}
              _hover={{ bg: 'whiteAlpha.50' }}
              _active={{ bg: 'whiteAlpha.100' }}
              onClick={() => {
                onClose();
                onCreateEvent();
              }}
            >
              <Box
                p={3}
                borderRadius="xl"
                bg="linear-gradient(135deg, #667eea 0%, #764ba2 100%)"
                color="white"
              >
                <Calendar size={22} />
              </Box>
              <VStack align="start" gap={0}>
                <Text fontSize="md" fontWeight="600" color="white">
                  New Event
                </Text>
                <Text fontSize="sm" color="whiteAlpha.600">
                  Schedule a group gathering
                </Text>
              </VStack>
            </HStack>
          )}
        </VStack>

        {/* Cancel button */}
        <Box px={5} py={4}>
          <Box
            as="button"
            w="full"
            py={3}
            bg="whiteAlpha.100"
            borderRadius="xl"
            color="whiteAlpha.700"
            fontWeight="500"
            _hover={{ bg: 'whiteAlpha.150' }}
            onClick={onClose}
          >
            Cancel
          </Box>
        </Box>
      </Box>
    </>
  );
}


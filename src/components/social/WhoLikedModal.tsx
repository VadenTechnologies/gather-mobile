/**
 * Who Liked Modal
 * Shows list of users who liked a post
 */

import { useNavigate } from 'react-router-dom';
import { Box, VStack, HStack, Text, Spinner } from '@chakra-ui/react';
import { X, Heart, User } from 'lucide-react';
import { useWhoReacted, type TargetType } from '@/hooks/useReactions';

interface WhoLikedModalProps {
  isOpen: boolean;
  onClose: () => void;
  targetType: TargetType;
  targetId: string;
}

export default function WhoLikedModal({
  isOpen,
  onClose,
  targetType,
  targetId,
}: WhoLikedModalProps) {
  const navigate = useNavigate();
  const { data, isLoading } = useWhoReacted(targetType, targetId, 'like', isOpen);

  if (!isOpen) return null;

  const handleProfileClick = (profileId: string) => {
    onClose();
    navigate(`/profile/${profileId}`);
  };

  return (
    <Box
      position="fixed"
      inset={0}
      zIndex={1000}
      display="flex"
      alignItems="flex-end"
      justifyContent="center"
    >
      {/* Backdrop */}
      <Box
        position="absolute"
        inset={0}
        bg="rgba(0, 0, 0, 0.6)"
        backdropFilter="blur(4px)"
        onClick={onClose}
      />

      {/* Modal */}
      <Box
        position="relative"
        w="100%"
        maxW="500px"
        maxH="70vh"
        bg="#1a1a1f"
        borderTopRadius="3xl"
        overflow="hidden"
        animation="slideUp 0.3s ease"
        css={{
          '@keyframes slideUp': {
            from: { transform: 'translateY(100%)' },
            to: { transform: 'translateY(0)' },
          },
        }}
      >
        {/* Header */}
        <HStack
          px={5}
          py={4}
          justify="space-between"
          borderBottom="1px solid rgba(255, 255, 255, 0.1)"
        >
          <HStack gap={2}>
            <Heart size={18} color="#ff4757" fill="#ff4757" />
            <Text fontSize="lg" fontWeight="700" color="#f5f0eb">
              Likes
            </Text>
            {data && (
              <Text fontSize="sm" color="rgba(255, 255, 255, 0.5)">
                ({data.total})
              </Text>
            )}
          </HStack>
          <Box
            as="button"
            p={2}
            borderRadius="full"
            bg="rgba(255, 255, 255, 0.05)"
            color="rgba(255, 255, 255, 0.6)"
            _hover={{ bg: 'rgba(255, 255, 255, 0.1)' }}
            onClick={onClose}
          >
            <X size={20} />
          </Box>
        </HStack>

        {/* Content */}
        <Box overflowY="auto" maxH="calc(70vh - 70px)" px={4} py={3}>
          {isLoading && (
            <VStack py={10}>
              <Spinner color="var(--church-primary)" />
            </VStack>
          )}

          {!isLoading && data?.users.length === 0 && (
            <VStack py={10} gap={3}>
              <Heart size={32} color="rgba(255, 255, 255, 0.3)" />
              <Text color="rgba(255, 255, 255, 0.5)">No likes yet</Text>
            </VStack>
          )}

          {!isLoading && data?.users && (
            <VStack gap={2} align="stretch">
              {data.users.map((user) => (
                <HStack
                  key={user.id}
                  p={3}
                  bg="rgba(255, 255, 255, 0.03)"
                  borderRadius="xl"
                  cursor="pointer"
                  transition="all 0.2s"
                  _hover={{ bg: 'rgba(255, 255, 255, 0.06)' }}
                  onClick={() => handleProfileClick(user.id)}
                >
                  <Box
                    w="44px"
                    h="44px"
                    borderRadius="full"
                    bg="linear-gradient(135deg, var(--church-primary) 0%, var(--church-accent) 100%)"
                    display="flex"
                    alignItems="center"
                    justifyContent="center"
                    overflow="hidden"
                  >
                    {user.photoUrl ? (
                      <img
                        src={user.photoUrl}
                        alt={`${user.firstName} ${user.lastName}`}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    ) : (
                      <User size={20} color="white" />
                    )}
                  </Box>
                  <Text color="#f5f0eb" fontWeight="600">
                    {user.firstName} {user.lastName}
                  </Text>
                </HStack>
              ))}
            </VStack>
          )}
        </Box>
      </Box>
    </Box>
  );
}


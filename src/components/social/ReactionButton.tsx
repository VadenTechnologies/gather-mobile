/**
 * Reaction Button Component
 * Heart button with count and animation
 */

import { Box, HStack, Text } from '@chakra-ui/react';
import { Heart } from 'lucide-react';
import { useReactions, useToggleReaction, type TargetType } from '@/hooks/useReactions';
import { keyframes } from '@emotion/react';

interface ReactionButtonProps {
  targetType: TargetType;
  targetId: string;
  showCount?: boolean;
  size?: 'sm' | 'md';
  onCountClick?: () => void;
}

// Bounce animation for like
const bounceKeyframes = keyframes`
  0%, 100% { transform: scale(1); }
  25% { transform: scale(1.3); }
  50% { transform: scale(0.9); }
  75% { transform: scale(1.1); }
`;

export default function ReactionButton({
  targetType,
  targetId,
  showCount = true,
  size = 'md',
  onCountClick,
}: ReactionButtonProps) {
  const { data: reactions } = useReactions(targetType, targetId);
  const toggleReaction = useToggleReaction();

  const isLiked = reactions?.userReactions?.includes('like') ?? false;
  const likeCount = reactions?.counts?.['like'] ?? 0;

  const handleLike = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleReaction.mutate({ targetType, targetId, emoji: 'like' });
  };

  const handleCountClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (likeCount > 0 && onCountClick) {
      onCountClick();
    }
  };

  const iconSize = size === 'sm' ? 16 : 18;
  const fontSize = size === 'sm' ? 'xs' : 'sm';
  const padding = size === 'sm' ? 1.5 : 2.5;

  return (
    <HStack gap={1}>
      <Box
        as="button"
        display="flex"
        alignItems="center"
        justifyContent="center"
        gap={2}
        py={padding}
        px={3}
        color={isLiked ? '#ff4757' : 'text.muted'}
        borderRadius="xl"
        transition="all 0.2s ease"
        _hover={{
          color: '#ff4757',
          bg: 'rgba(255, 71, 87, 0.1)',
        }}
        _active={{
          transform: 'scale(0.95)',
        }}
        onClick={handleLike}
        aria-label={isLiked ? 'Unlike' : 'Like'}
      >
        <Box
          as="span"
          animation={isLiked && toggleReaction.isSuccess ? `${bounceKeyframes} 0.4s ease` : undefined}
        >
          <Heart
            size={iconSize}
            fill={isLiked ? '#ff4757' : 'none'}
            strokeWidth={isLiked ? 0 : 2}
          />
        </Box>
        {showCount && likeCount > 0 && (
          <Text
            fontSize={fontSize}
            fontWeight="600"
            cursor={onCountClick ? 'pointer' : 'default'}
            onClick={onCountClick ? handleCountClick : undefined}
            _hover={onCountClick ? { textDecoration: 'underline' } : {}}
          >
            {likeCount}
          </Text>
        )}
        {showCount && likeCount === 0 && (
          <Text fontSize={fontSize} fontWeight="500">
            Like
          </Text>
        )}
      </Box>
    </HStack>
  );
}


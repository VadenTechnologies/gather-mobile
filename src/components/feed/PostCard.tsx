/**
 * Post Card Component
 * Warm, glassy design with stained-glass aesthetics
 */

import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, HStack, VStack, Text } from '@chakra-ui/react';
import { MessageCircle, Share2, MoreHorizontal, Flag } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import type { FeedPost, PostAuthor } from '@/types';
import RichTextContent from '@/components/common/RichTextContent';
import ReactionButton from '@/components/social/ReactionButton';
import WhoLikedModal from '@/components/social/WhoLikedModal';
import ReportSheet from '@/components/reports/ReportSheet';
import MediaBlock from '@/components/stream/MediaBlock';

interface PostCardProps {
  post: FeedPost;
  onComment?: () => void;
  onShare?: () => void;
}

// Helper to format author name
const formatAuthorName = (author: PostAuthor): string => {
  if (author.firstName && author.lastName) {
    return `${author.firstName} ${author.lastName}`;
  }
  return author.firstName || 'Unknown';
};

export default function PostCard({ post, onComment, onShare }: PostCardProps) {
  const navigate = useNavigate();
  const [showWhoLiked, setShowWhoLiked] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [showReportSheet, setShowReportSheet] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const timeAgo = formatDistanceToNow(new Date(post.publishedAt), { addSuffix: true });

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowMenu(false);
      }
    };
    if (showMenu) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showMenu]);

  const handleCardClick = () => {
    // Navigate to post detail, passing the post data via state
    navigate(`/feed/${post.id}`, { state: { post } });
  };

  // Check if this is a media post (has linked VOD/AOD)
  const isMediaPost = !!post.linkedMedia;

  return (
    <Box
      position="relative"
      bg="rgba(255, 255, 255, 0.03)"
      backdropFilter="blur(20px)"
      borderRadius="2xl"
      border={isMediaPost ? '2px solid' : '1px solid'}
      borderColor={isMediaPost ? 'var(--church-primary)' : 'rgba(255, 255, 255, 0.06)'}
      overflow="hidden"
      boxShadow={isMediaPost
        ? '0 4px 30px var(--shadow-glow-primary), inset 0 1px 0 rgba(255, 255, 255, 0.03)'
        : '0 4px 30px rgba(0, 0, 0, 0.15), inset 0 1px 0 rgba(255, 255, 255, 0.03)'
      }
      transition="all 0.3s ease"
      cursor="pointer"
      onClick={handleCardClick}
      _hover={{
        borderColor: isMediaPost ? 'var(--church-accent)' : 'rgba(255, 255, 255, 0.12)',
        boxShadow: isMediaPost
          ? '0 8px 40px var(--shadow-glow-primary), inset 0 1px 0 rgba(255, 255, 255, 0.05)'
          : '0 8px 40px rgba(0, 0, 0, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.05)',
      }}
    >
      {/* Top glow accent using church primary */}
      <Box
        position="absolute"
        top={0}
        left={isMediaPost ? '0' : '10%'}
        right={isMediaPost ? '0' : '10%'}
        height={isMediaPost ? '2px' : '1px'}
        background="linear-gradient(90deg, transparent 0%, var(--church-primary) 50%, transparent 100%)"
        opacity={isMediaPost ? 0.8 : 0.4}
        pointerEvents="none"
      />

      {/* Header - Author info */}
      <HStack px={5} py={4} justify="space-between">
        <HStack
          gap={3}
          as="button"
          onClick={(e: React.MouseEvent) => {
            e.stopPropagation();
            if (post.author.id) {
              navigate(`/profile/${post.author.id}`);
            }
          }}
          cursor={post.author.id ? 'pointer' : 'default'}
          _hover={post.author.id ? { opacity: 0.8 } : {}}
          transition="opacity 0.2s"
        >
          {/* Avatar with warm glow */}
          <Box position="relative">
            <Box
              position="absolute"
              inset="-2px"
              borderRadius="full"
              background="linear-gradient(135deg, var(--church-primary) 0%, var(--church-accent) 100%)"
              opacity={0.3}
              filter="blur(4px)"
            />
            <Box
              w="44px"
              h="44px"
              borderRadius="full"
              background="linear-gradient(135deg, var(--church-primary) 0%, var(--church-accent) 100%)"
              display="flex"
              alignItems="center"
              justifyContent="center"
              overflow="hidden"
              position="relative"
              boxShadow="0 2px 10px var(--shadow-glow-primary)"
            >
              {post.author.photoUrl ? (
                <img
                  src={post.author.photoUrl}
                  alt={formatAuthorName(post.author)}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              ) : (
                <Text fontSize="md" fontWeight="600" color="white">
                  {post.author.firstName?.charAt(0)?.toUpperCase() || '?'}
                </Text>
              )}
            </Box>
          </Box>

          {/* Name & time */}
          <VStack align="start" gap={0.5}>
            <Text fontSize="sm" fontWeight="600" color="text.primary" letterSpacing="-0.01em">
              {formatAuthorName(post.author)}
            </Text>
            <Text fontSize="xs" color="text.muted" opacity={0.8}>
              {timeAgo}
            </Text>
          </VStack>
        </HStack>

        {/* More menu */}
        <Box position="relative" ref={menuRef}>
          <Box
            as="button"
            p={2}
            color="text.muted"
            borderRadius="lg"
            transition="all 0.2s"
            _hover={{ color: 'text.secondary', bg: 'rgba(255, 255, 255, 0.05)' }}
            onClick={(e: React.MouseEvent) => {
              e.stopPropagation();
              setShowMenu(!showMenu);
            }}
          >
            <MoreHorizontal size={18} />
          </Box>

          {/* Dropdown menu */}
          {showMenu && (
            <Box
              position="absolute"
              top="100%"
              right={0}
              mt={1}
              minW="140px"
              bg="#1a1a1f"
              borderRadius="xl"
              border="1px solid rgba(255, 255, 255, 0.1)"
              boxShadow="0 8px 32px rgba(0, 0, 0, 0.4)"
              overflow="hidden"
              zIndex={100}
            >
              <Box
                as="button"
                w="100%"
                px={4}
                py={3}
                display="flex"
                alignItems="center"
                gap={2}
                color="#f56565"
                fontSize="sm"
                fontWeight="500"
                transition="all 0.2s"
                _hover={{ bg: 'rgba(255, 255, 255, 0.05)' }}
                onClick={(e: React.MouseEvent) => {
                  e.stopPropagation();
                  setShowMenu(false);
                  setShowReportSheet(true);
                }}
              >
                <Flag size={16} />
                Report
              </Box>
            </Box>
          )}
        </Box>
      </HStack>

      {/* Pinned badge - warm accent */}
      {post.isPinned && (
        <Box px={5} pb={2}>
          <Box
            display="inline-flex"
            alignItems="center"
            gap={1.5}
            px={3}
            py={1}
            bg="rgba(255, 255, 255, 0.05)"
            borderRadius="full"
            border="1px solid rgba(255, 255, 255, 0.1)"
          >
            <Text fontSize="xs">📌</Text>
            <Text fontSize="xs" color="var(--church-primary)" fontWeight="600">
              Pinned
            </Text>
          </Box>
        </Box>
      )}

      {/* Title (if article/announcement) */}
      {post.title && (
        <Box px={5} pb={2}>
          <Text fontSize="lg" fontWeight="600" color="text.primary" letterSpacing="-0.02em">
            {post.title}
          </Text>
        </Box>
      )}

      {/* Text content - Rich text HTML */}
      {post.text && (
        <Box px={5} pb={4}>
          <RichTextContent
            html={post.text}
            truncate
            maxLines={5}
            fontSize="0.95rem"
            lineHeight="1.7"
            color="rgba(255, 255, 255, 0.9)"
          />
        </Box>
      )}

      {/* Image (single) - Don't show if we have linkedMedia since artwork is in the media card */}
      {post.imageUrl && !post.linkedMedia && (
        <Box mx={4} mb={4} borderRadius="xl" overflow="hidden">
          <img
            src={post.imageUrl}
            alt="Post image"
            style={{ width: '100%', maxHeight: '400px', objectFit: 'cover' }}
          />
        </Box>
      )}

      {/* Multiple images (gallery) */}
      {post.mediaUrls && post.mediaUrls.length > 0 && !post.imageUrl && !post.linkedMedia && (
        <Box mx={4} mb={4}>
          <ImageGallery images={post.mediaUrls} />
        </Box>
      )}

      {/* Link preview */}
      {post.linkUrl && post.linkMeta && (
        <LinkPreview url={post.linkUrl} meta={post.linkMeta} />
      )}

      {/* Linked Media (VOD/AOD from Stream) */}
      {post.linkedMedia && (
        <MediaBlock media={post.linkedMedia} postId={post.id} />
      )}

      {/* Action buttons - warm glass */}
      <HStack
        px={3}
        py={2}
        mx={4}
        mb={4}
        bg="rgba(255, 255, 255, 0.02)"
        borderRadius="xl"
        border="1px solid rgba(255, 255, 255, 0.05)"
        gap={1}
      >
        <Box flex={1}>
          <ReactionButton
            targetType="churchPost"
            targetId={post.id}
            onCountClick={() => setShowWhoLiked(true)}
          />
        </Box>
        <ActionButton
          icon={<MessageCircle size={18} />}
          label="Comment"
          onClick={onComment}
        />
        <ActionButton
          icon={<Share2 size={18} />}
          label="Share"
          onClick={onShare}
        />
      </HStack>

      {/* Who Liked Modal */}
      <WhoLikedModal
        isOpen={showWhoLiked}
        onClose={() => setShowWhoLiked(false)}
        targetType="churchPost"
        targetId={post.id}
      />

      {/* Report Sheet */}
      <ReportSheet
        isOpen={showReportSheet}
        onClose={() => setShowReportSheet(false)}
        targetType="churchPost"
        targetId={post.id}
        targetLabel="this post"
      />
    </Box>
  );
}

function ImageGallery({ images }: { images: string[] }) {
  const displayImages = images.slice(0, 4);
  const remaining = images.length - 4;

  if (displayImages.length === 1) {
    return (
      <Box borderRadius="xl" overflow="hidden">
        <img
          src={displayImages[0]}
          alt="Post image"
          style={{ width: '100%', maxHeight: '400px', objectFit: 'cover' }}
        />
      </Box>
    );
  }

  return (
    <Box display="grid" gridTemplateColumns="1fr 1fr" gap={2} borderRadius="xl" overflow="hidden">
      {displayImages.map((img, idx) => (
        <Box
          key={idx}
          position="relative"
          height={displayImages.length === 2 ? '180px' : '140px'}
          borderRadius="lg"
          overflow="hidden"
        >
          <img
            src={img}
            alt={`Post image ${idx + 1}`}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
          {idx === 3 && remaining > 0 && (
            <Box
              position="absolute"
              inset={0}
              bg="rgba(0, 0, 0, 0.5)"
              backdropFilter="blur(2px)"
              display="flex"
              alignItems="center"
              justifyContent="center"
            >
              <Text fontSize="2xl" fontWeight="600" color="white">
                +{remaining}
              </Text>
            </Box>
          )}
        </Box>
      ))}
    </Box>
  );
}

function LinkPreview({ url, meta }: { url: string; meta: { title?: string; description?: string; imageUrl?: string } }) {
  const handleClick = () => {
    window.open(url, '_blank');
  };

  return (
    <Box
      mx={5}
      mb={4}
      bg="rgba(255, 255, 255, 0.02)"
      border="1px solid rgba(255, 255, 255, 0.08)"
      borderRadius="xl"
      overflow="hidden"
      cursor="pointer"
      onClick={handleClick}
      transition="all 0.2s ease"
      _hover={{
        borderColor: 'rgba(255, 255, 255, 0.15)',
        bg: 'rgba(255, 255, 255, 0.04)',
      }}
    >
      {meta.imageUrl && (
        <Box position="relative">
          <img
            src={meta.imageUrl}
            alt={meta.title || 'Link preview'}
            style={{ width: '100%', height: '140px', objectFit: 'cover' }}
          />
          <Box
            position="absolute"
            bottom={0}
            left={0}
            right={0}
            height="40px"
            background="linear-gradient(transparent, rgba(0,0,0,0.4))"
          />
        </Box>
      )}
      <Box p={4}>
        <Text fontSize="sm" fontWeight="600" color="text.primary" lineClamp={2}>
          {meta.title || url}
        </Text>
        {meta.description && (
          <Text fontSize="xs" color="text.muted" mt={1.5} lineClamp={2} lineHeight="1.5">
            {meta.description}
          </Text>
        )}
      </Box>
    </Box>
  );
}

function ActionButton({
  icon,
  label,
  onClick,
  isActive = false
}: {
  icon: React.ReactNode;
  label: string;
  onClick?: () => void;
  isActive?: boolean;
}) {
  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent card navigation
    onClick?.();
  };

  return (
    <Box
      as="button"
      flex={1}
      display="flex"
      alignItems="center"
      justifyContent="center"
      gap={2}
      py={2.5}
      color={isActive ? 'var(--church-primary)' : 'text.muted'}
      borderRadius="xl"
      transition="all 0.2s ease"
      _hover={{
        color: 'var(--church-primary)',
        bg: 'rgba(255, 255, 255, 0.05)',
      }}
      _active={{
        transform: 'scale(0.98)',
      }}
      onClick={handleClick}
    >
      {icon}
      <Text fontSize="sm" fontWeight="500">{label}</Text>
    </Box>
  );
}


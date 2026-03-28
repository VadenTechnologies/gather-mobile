/**
 * Group Post Card Component
 * Displays a post from a group feed with warm, glassy design
 */

import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, HStack, VStack, Text } from '@chakra-ui/react';
import { MessageCircle, MoreHorizontal, Flag } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import type { GroupPost } from '@/types';
import RichTextContent from '@/components/common/RichTextContent';
import ReactionButton from '@/components/social/ReactionButton';
import WhoLikedModal from '@/components/social/WhoLikedModal';
import ReportSheet from '@/components/reports/ReportSheet';

interface GroupPostCardProps {
  post: GroupPost;
  showGroupName?: boolean;
  onComment?: () => void;
}

export default function GroupPostCard({ post, showGroupName = false }: GroupPostCardProps) {
  const navigate = useNavigate();
  const [showWhoLiked, setShowWhoLiked] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [showReportSheet, setShowReportSheet] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const timeAgo = formatDistanceToNow(new Date(post.createdAt), { addSuffix: true });

  // Build author name from firstName + lastName
  const authorName = [post.authorFirstName, post.authorLastName].filter(Boolean).join(' ') || 'Unknown';
  const authorInitial = post.authorFirstName?.charAt(0) || post.authorLastName?.charAt(0) || '?';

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
    if (post.groupId) {
      navigate(`/groups/${post.groupId}/posts/${post.id}`, { state: { post } });
    }
  };

  return (
    <Box
      position="relative"
      bg="rgba(255, 255, 255, 0.03)"
      backdropFilter="blur(20px)"
      borderRadius="2xl"
      border="1px solid"
      borderColor="rgba(255, 255, 255, 0.06)"
      overflow="hidden"
      boxShadow="0 4px 30px rgba(0, 0, 0, 0.15), inset 0 1px 0 rgba(255, 255, 255, 0.03)"
      transition="all 0.3s ease"
      cursor="pointer"
      onClick={handleCardClick}
      _hover={{
        borderColor: 'rgba(255, 255, 255, 0.12)',
        boxShadow: '0 8px 40px rgba(0, 0, 0, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.05)',
      }}
    >
      {/* Top glow accent */}
      <Box
        position="absolute"
        top={0}
        left="10%"
        right="10%"
        height="1px"
        background="linear-gradient(90deg, transparent 0%, var(--church-primary) 50%, transparent 100%)"
        opacity={0.3}
        pointerEvents="none"
      />

      {/* Header - Author info */}
      <HStack px={4} py={3} justify="space-between">
        <HStack gap={3}>
          {/* Avatar */}
          <Box position="relative">
            <Box
              position="absolute"
              inset="-2px"
              borderRadius="full"
              background="linear-gradient(135deg, var(--church-primary) 0%, var(--church-accent) 100%)"
              opacity={0.25}
              filter="blur(3px)"
            />
            <Box
              w="38px"
              h="38px"
              borderRadius="full"
              overflow="hidden"
              bg="rgba(255, 255, 255, 0.05)"
              border="1px solid rgba(255, 255, 255, 0.1)"
              display="flex"
              alignItems="center"
              justifyContent="center"
              position="relative"
            >
              {post.authorPhotoUrl ? (
                <img
                  src={post.authorPhotoUrl}
                  alt={authorName}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              ) : (
                <Text fontSize="sm" fontWeight="600" color="var(--church-primary)">
                  {authorInitial}
                </Text>
              )}
            </Box>
          </Box>

          <VStack align="start" gap={0}>
            <Text fontSize="sm" fontWeight="600" color="#f5f0eb">
              {authorName}
            </Text>
            <HStack gap={1}>
              {showGroupName && post.groupName && (
                <>
                  <Text fontSize="xs" color="var(--church-primary)">
                    {post.groupName}
                  </Text>
                  <Text fontSize="xs" color="rgba(255, 255, 255, 0.3)">·</Text>
                </>
              )}
              <Text fontSize="xs" color="rgba(255, 255, 255, 0.4)">
                {timeAgo}
              </Text>
            </HStack>
          </VStack>
        </HStack>

        {/* More menu */}
        <Box position="relative" ref={menuRef}>
          <Box
            as="button"
            p={1.5}
            color="rgba(255, 255, 255, 0.3)"
            borderRadius="md"
            transition="all 0.2s"
            _hover={{ color: 'rgba(255, 255, 255, 0.6)', bg: 'rgba(255, 255, 255, 0.05)' }}
            onClick={(e: React.MouseEvent) => {
              e.stopPropagation();
              setShowMenu(!showMenu);
            }}
          >
            <MoreHorizontal size={16} />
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

      {/* Content - Rich text HTML */}
      {post.text && (
        <Box px={4} pb={3}>
          <RichTextContent
            html={post.text}
            truncate
            maxLines={4}
            fontSize="sm"
            lineHeight="1.6"
            color="rgba(255, 255, 255, 0.85)"
          />
        </Box>
      )}

      {/* Image */}
      {post.imageUrl && (
        <Box px={4} pb={3}>
          <Box borderRadius="xl" overflow="hidden">
            <img
              src={post.imageUrl}
              alt="Post image"
              style={{ width: '100%', maxHeight: '300px', objectFit: 'cover' }}
            />
          </Box>
        </Box>
      )}

      {/* Actions */}
      <HStack px={4} py={3} gap={4} borderTop="1px solid rgba(255, 255, 255, 0.04)">
        <ReactionButton
          targetType="groupPost"
          targetId={post.id}
          size="sm"
          onCountClick={() => setShowWhoLiked(true)}
        />
        <HStack
          as="button"
          gap={1.5}
          color="rgba(255, 255, 255, 0.4)"
          transition="all 0.2s"
          _hover={{ color: 'var(--church-primary)' }}
          onClick={(e: React.MouseEvent) => { e.stopPropagation(); }}
        >
          <MessageCircle size={16} />
          <Text fontSize="xs">Comment</Text>
        </HStack>
      </HStack>

      {/* Who Liked Modal */}
      <WhoLikedModal
        isOpen={showWhoLiked}
        onClose={() => setShowWhoLiked(false)}
        targetType="groupPost"
        targetId={post.id}
      />

      {/* Report Sheet */}
      <ReportSheet
        isOpen={showReportSheet}
        onClose={() => setShowReportSheet(false)}
        targetType="groupPost"
        targetId={post.id}
        targetLabel="this post"
      />
    </Box>
  );
}


/**
 * Post Detail Page
 * Full post view with comments section
 * Handles both church posts (/feed/:postId) and group posts (/groups/:groupId/posts/:postId)
 */

import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { Box, VStack, HStack, Text, Spinner, Center } from '@chakra-ui/react';
import { ChevronLeft, MessageCircle, Share2, Send, MoreHorizontal } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { useAuthStore } from '@/store/authStore';
import Parse from '@/lib/parse';
import type { FeedPost, GroupPost, Comment, PostAuthor } from '@/types';
import RichTextContent from '@/components/common/RichTextContent';
import ReactionButton from '@/components/social/ReactionButton';
import WhoLikedModal from '@/components/social/WhoLikedModal';

// Helper to format author name
const formatAuthorName = (author: PostAuthor): string => {
  if (author.firstName && author.lastName) {
    return `${author.firstName} ${author.lastName}`;
  }
  return author.firstName || 'Unknown';
};

// Normalized post structure for display
interface DisplayPost {
  id: string;
  text?: string;
  title?: string;
  imageUrl?: string;
  authorName: string;
  authorInitial: string;
  authorPhotoUrl?: string;
  timeAgo: string;
  likeCount?: number;
}

export default function PostDetail() {
  const { postId, groupId } = useParams<{ postId: string; groupId?: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const { profile, church } = useAuthStore();
  const [commentText, setCommentText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [comments, setComments] = useState<Comment[]>([]);
  const [isLoadingComments, setIsLoadingComments] = useState(true);
  const [displayPost, setDisplayPost] = useState<DisplayPost | null>(null);
  const [isLoadingPost, setIsLoadingPost] = useState(false);
  const [showWhoLiked, setShowWhoLiked] = useState(false);

  // Determine if this is a group post
  const isGroupPost = !!groupId;
  const targetType = isGroupPost ? 'groupPost' : 'churchPost';

  // Get post from navigation state (for church posts)
  const statePost = location.state?.post as (FeedPost | GroupPost) | undefined;

  // Normalize post data for display
  useEffect(() => {
    const loadPost = async () => {
      // If we have a state post, use it
      if (statePost) {
        if (isGroupPost) {
          const gp = statePost as GroupPost;
          const authorName = [gp.authorFirstName, gp.authorLastName].filter(Boolean).join(' ') || 'Unknown';
          setDisplayPost({
            id: gp.id,
            text: gp.text,
            imageUrl: gp.imageUrl,
            authorName,
            authorInitial: gp.authorFirstName?.charAt(0) || gp.authorLastName?.charAt(0) || '?',
            authorPhotoUrl: gp.authorPhotoUrl || undefined,
            timeAgo: formatDistanceToNow(new Date(gp.createdAt), { addSuffix: true }),
          });
        } else {
          const fp = statePost as FeedPost;
          setDisplayPost({
            id: fp.id,
            text: fp.text,
            title: fp.title,
            imageUrl: fp.imageUrl,
            authorName: formatAuthorName(fp.author),
            authorInitial: fp.author.firstName?.charAt(0) || '?',
            authorPhotoUrl: fp.author.photoUrl,
            timeAgo: formatDistanceToNow(new Date(fp.publishedAt), { addSuffix: true }),
            likeCount: fp.likeCount,
          });
        }
        return;
      }

      // If no state post for group posts, fetch it
      if (isGroupPost && church?.id && groupId && postId) {
        setIsLoadingPost(true);
        try {
          const result = await Parse.Cloud.run('getGroupPosts', {
            churchId: church.id,
            groupId,
            limit: 100,
          });
          const foundPost = result.posts?.find((p: GroupPost) => p.id === postId);
          if (foundPost) {
            const authorName = [foundPost.authorFirstName, foundPost.authorLastName].filter(Boolean).join(' ') || 'Unknown';
            setDisplayPost({
              id: foundPost.id,
              text: foundPost.text,
              imageUrl: foundPost.imageUrl,
              authorName,
              authorInitial: foundPost.authorFirstName?.charAt(0) || foundPost.authorLastName?.charAt(0) || '?',
              authorPhotoUrl: foundPost.authorPhotoUrl || undefined,
              timeAgo: formatDistanceToNow(new Date(foundPost.createdAt), { addSuffix: true }),
            });
          }
        } catch (error) {
          console.error('Failed to fetch group post:', error);
        } finally {
          setIsLoadingPost(false);
        }
      }
    };
    loadPost();
  }, [statePost, isGroupPost, church?.id, groupId, postId]);

  // Fetch comments
  const fetchComments = useCallback(async () => {
    if (!church?.id || !postId) return;

    try {
      const result = await Parse.Cloud.run('getComments', {
        churchId: church.id,
        targetType,
        targetId: postId,
      });
      setComments(result.comments || []);
    } catch (error) {
      console.error('Failed to fetch comments:', error);
    } finally {
      setIsLoadingComments(false);
    }
  }, [church?.id, postId, targetType]);

  useEffect(() => {
    fetchComments();
  }, [fetchComments]);

  const handleBack = () => navigate(-1);

  const handleSubmitComment = async () => {
    if (!commentText.trim() || isSubmitting || !church?.id || !postId) return;

    setIsSubmitting(true);
    try {
      const result = await Parse.Cloud.run('createComment', {
        churchId: church.id,
        targetType,
        targetId: postId,
        text: commentText.trim(),
      });

      // Add new comment to the top of the list
      setComments(prev => [result.comment, ...prev]);
      setCommentText('');
    } catch (error) {
      console.error('Failed to create comment:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!displayPost && (isLoadingPost || !statePost)) {
    return (
      <Center minH="100vh" bg="bg.canvas">
        <Spinner size="lg" color="var(--church-primary)" />
      </Center>
    );
  }

  if (!displayPost) {
    return (
      <Center minH="100vh" bg="bg.canvas">
        <VStack gap={4}>
          <Text color="text.secondary">Post not found</Text>
          <Box as="button" color="var(--church-primary)" onClick={handleBack}>
            Go back
          </Box>
        </VStack>
      </Center>
    );
  }

  return (
    <Box minH="100vh" bg="#0c0a0f" position="relative" overflow="hidden">
      {/* Ambient glow - primary */}
      <Box
        position="absolute"
        top="-20%"
        left="-20%"
        width="70%"
        height="50%"
        background="radial-gradient(ellipse at center, var(--church-primary) 0%, transparent 60%)"
        opacity={0.1}
        pointerEvents="none"
        filter="blur(40px)"
      />
      {/* Ambient glow - accent */}
      <Box
        position="absolute"
        top="20%"
        right="-30%"
        width="60%"
        height="40%"
        background="radial-gradient(ellipse at center, var(--church-accent) 0%, transparent 60%)"
        opacity={0.06}
        pointerEvents="none"
        filter="blur(50px)"
      />

      {/* Header */}
      <HStack
        position="sticky"
        top={0}
        zIndex={20}
        pt="calc(var(--safe-area-top) + 0.5rem)"
        pb={3}
        px={4}
        bg="rgba(12, 10, 15, 0.85)"
        backdropFilter="blur(20px)"
        borderBottom="1px solid rgba(255, 255, 255, 0.06)"
      >
        <Box
          as="button"
          p={2}
          color="#c4b8aa"
          borderRadius="xl"
          bg="rgba(255, 255, 255, 0.05)"
          border="1px solid rgba(255, 255, 255, 0.08)"
          transition="all 0.2s"
          _hover={{ bg: 'rgba(255, 255, 255, 0.08)', borderColor: 'rgba(255, 255, 255, 0.15)' }}
          onClick={handleBack}
        >
          <ChevronLeft size={22} />
        </Box>
        <Text flex={1} fontSize="lg" fontWeight="600" color="#f5f0eb" textAlign="center">
          Post
        </Text>
        <Box
          as="button"
          p={2}
          color="#8a7f72"
          borderRadius="xl"
          bg="rgba(255, 255, 255, 0.03)"
          border="1px solid rgba(255, 255, 255, 0.06)"
          transition="all 0.2s"
          _hover={{ bg: 'rgba(255, 255, 255, 0.06)' }}
        >
          <MoreHorizontal size={20} />
        </Box>
      </HStack>

      {/* Post Content - Immersive (no card wrapper) */}
      <Box position="relative" zIndex={1}>
        {/* Author row */}
        <HStack gap={3} px={5} pt={5} pb={4}>
          <Box position="relative">
            {/* Avatar glow */}
            <Box
              position="absolute"
              inset="-3px"
              borderRadius="full"
              background="var(--church-primary)"
              opacity={0.35}
              filter="blur(8px)"
            />
            <Box
              w="52px"
              h="52px"
              borderRadius="full"
              background="linear-gradient(135deg, var(--church-primary) 0%, var(--church-accent) 100%)"
              display="flex"
              alignItems="center"
              justifyContent="center"
              overflow="hidden"
              position="relative"
              border="2px solid rgba(255, 255, 255, 0.15)"
              boxShadow="0 4px 20px rgba(0, 0, 0, 0.3)"
            >
              {displayPost.authorPhotoUrl ? (
                <img src={displayPost.authorPhotoUrl} alt={displayPost.authorName}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                <Text fontSize="xl" fontWeight="600" color="white">
                  {displayPost.authorInitial.toUpperCase()}
                </Text>
              )}
            </Box>
          </Box>
          <VStack align="start" gap={0} flex={1}>
            <Text fontSize="md" fontWeight="600" color="#f5f0eb">
              {displayPost.authorName}
            </Text>
            <Text fontSize="sm" color="#8a7f72">{displayPost.timeAgo}</Text>
          </VStack>
        </HStack>

        {/* Image - full bleed when present */}
        {displayPost.imageUrl && (
          <Box
            mx={4}
            mb={5}
            borderRadius="2xl"
            overflow="hidden"
            boxShadow="0 12px 40px rgba(0, 0, 0, 0.4)"
          >
            <img src={displayPost.imageUrl} alt="Post"
              style={{ width: '100%', maxHeight: '400px', objectFit: 'cover' }} />
          </Box>
        )}

        {/* Title */}
        {displayPost.title && (
          <Text
            fontSize="2xl"
            fontWeight="700"
            color="#f5f0eb"
            px={5}
            mb={3}
            lineHeight="1.3"
          >
            {displayPost.title}
          </Text>
        )}

        {/* Text content - Rich text HTML */}
        {displayPost.text && (
          <Box px={5} mb={5}>
            <RichTextContent
              html={displayPost.text}
              fontSize="md"
              lineHeight="1.9"
              color="#c4b8aa"
            />
          </Box>
        )}

        {/* Actions bar */}
        <HStack
          px={5}
          py={4}
          gap={8}
          borderTop="1px solid rgba(255, 255, 255, 0.06)"
          borderBottom="1px solid rgba(255, 255, 255, 0.06)"
          bg="rgba(255, 255, 255, 0.01)"
        >
          <ReactionButton
            targetType={targetType}
            targetId={displayPost.id}
            onCountClick={() => setShowWhoLiked(true)}
          />
          <HStack gap={2} color="var(--church-primary)">
            <MessageCircle size={22} />
            <Text fontSize="sm" fontWeight="600">{comments.length}</Text>
          </HStack>
          <HStack
            gap={2}
            color="#8a7f72"
            cursor="pointer"
            transition="all 0.2s"
            _hover={{ color: 'var(--church-primary)' }}
            ml="auto"
          >
            <Share2 size={22} />
            <Text fontSize="sm" fontWeight="600">Share</Text>
          </HStack>
        </HStack>

        {/* Who Liked Modal */}
        <WhoLikedModal
          isOpen={showWhoLiked}
          onClose={() => setShowWhoLiked(false)}
          targetType={targetType}
          targetId={displayPost.id}
        />

        {/* Comments Section */}
        <VStack align="stretch" gap={3} px={5} pt={6} pb={4}>
          <HStack justify="space-between" align="center" mb={2}>
            <Text fontSize="md" fontWeight="600" color="#f5f0eb">
              Comments
            </Text>
            <Text fontSize="sm" color="#8a7f72">
              {comments.length} {comments.length === 1 ? 'comment' : 'comments'}
            </Text>
          </HStack>

          {isLoadingComments ? (
            <Center py={8}>
              <Spinner size="sm" color="var(--church-primary)" />
            </Center>
          ) : comments.length === 0 ? (
            <Box
              bg="rgba(255, 255, 255, 0.02)"
              borderRadius="xl"
              border="1px solid rgba(255, 255, 255, 0.05)"
              py={8}
              textAlign="center"
            >
              <MessageCircle size={24} color="#8a7f72" style={{ margin: '0 auto 8px' }} />
              <Text fontSize="sm" color="#8a7f72">
                No comments yet. Be the first to comment!
              </Text>
            </Box>
          ) : (
            <VStack gap={3} align="stretch">
              {comments.map((comment) => (
                <Box
                  key={comment.id}
                  bg="rgba(255, 255, 255, 0.02)"
                  borderRadius="xl"
                  border="1px solid rgba(255, 255, 255, 0.05)"
                  p={4}
                  transition="all 0.2s"
                  _hover={{ borderColor: 'rgba(255, 255, 255, 0.1)' }}
                >
                  <HStack align="start" gap={3}>
                    <Box
                      w="36px"
                      h="36px"
                      borderRadius="full"
                      background="linear-gradient(135deg, var(--church-primary) 0%, var(--church-accent) 100%)"
                      display="flex"
                      alignItems="center"
                      justifyContent="center"
                      flexShrink={0}
                      boxShadow="0 2px 8px rgba(0, 0, 0, 0.2)"
                    >
                      <Text fontSize="sm" fontWeight="600" color="white">
                        {comment.author.firstName?.charAt(0)?.toUpperCase() || '?'}
                      </Text>
                    </Box>
                    <VStack align="start" gap={1} flex={1}>
                      <HStack gap={2}>
                        <Text fontSize="sm" fontWeight="600" color="#f5f0eb">
                          {formatAuthorName(comment.author)}
                        </Text>
                        <Text fontSize="xs" color="#8a7f72">
                          {formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}
                        </Text>
                      </HStack>
                      <Text fontSize="sm" color="#c4b8aa" lineHeight="1.6">
                        {comment.text}
                      </Text>
                    </VStack>
                  </HStack>
                </Box>
              ))}
            </VStack>
          )}
        </VStack>
      </Box>

      {/* Comment Input - Fixed at bottom */}
      <Box
        position="fixed"
        bottom={0}
        left={0}
        right={0}
        bg="rgba(12, 10, 15, 0.92)"
        backdropFilter="blur(24px)"
        borderTop="1px solid rgba(255, 255, 255, 0.08)"
        px={4}
        py={3}
        pb="calc(var(--safe-area-bottom) + 0.75rem)"
        zIndex={30}
      >
        {/* Top glow line */}
        <Box
          position="absolute"
          top={0}
          left="20%"
          right="20%"
          height="1px"
          background="linear-gradient(90deg, transparent 0%, var(--church-primary) 50%, transparent 100%)"
          opacity={0.3}
        />
        <HStack gap={3}>
          <Box
            w="40px"
            h="40px"
            borderRadius="full"
            background="linear-gradient(135deg, var(--church-primary) 0%, var(--church-accent) 100%)"
            display="flex"
            alignItems="center"
            justifyContent="center"
            flexShrink={0}
            boxShadow="0 2px 12px rgba(0, 0, 0, 0.3)"
          >
            <Text fontSize="sm" fontWeight="600" color="white">
              {profile?.firstName?.charAt(0)?.toUpperCase() || 'U'}
            </Text>
          </Box>
          <Box
            flex={1}
            bg="rgba(255, 255, 255, 0.04)"
            borderRadius="full"
            border="1px solid rgba(255, 255, 255, 0.08)"
            transition="all 0.2s"
            _focusWithin={{
              borderColor: 'var(--church-primary)',
              bg: 'rgba(255, 255, 255, 0.06)',
              boxShadow: '0 0 0 3px rgba(var(--church-primary), 0.1)',
            }}
          >
            <input
              type="text"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Write a comment..."
              style={{
                width: '100%',
                padding: '12px 18px',
                background: 'transparent',
                border: 'none',
                outline: 'none',
                color: '#f5f0eb',
                fontSize: '14px',
              }}
              onKeyDown={(e) => e.key === 'Enter' && handleSubmitComment()}
            />
          </Box>
          <Box
            as="button"
            w="40px"
            h="40px"
            display="flex"
            alignItems="center"
            justifyContent="center"
            color={commentText.trim() ? 'white' : '#8a7f72'}
            borderRadius="full"
            bg={commentText.trim() ? 'var(--church-primary)' : 'rgba(255, 255, 255, 0.05)'}
            border={commentText.trim() ? 'none' : '1px solid rgba(255, 255, 255, 0.08)'}
            transition="all 0.2s"
            opacity={commentText.trim() ? 1 : 0.6}
            boxShadow={commentText.trim() ? '0 4px 12px var(--shadow-glow-primary)' : 'none'}
            _hover={commentText.trim() ? { transform: 'scale(1.05)' } : {}}
            onClick={handleSubmitComment}
          >
            <Send size={18} />
          </Box>
        </HStack>
      </Box>

      {/* Bottom spacing for fixed input */}
      <Box h="100px" />
    </Box>
  );
}


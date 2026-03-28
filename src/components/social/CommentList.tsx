/**
 * Comment List Component
 * Displays comments with threading/replies support
 */

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, VStack, HStack, Text, Spinner, Input } from '@chakra-ui/react';
import { Send, MessageCircle, MoreHorizontal, Trash2, User, Flag } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import {
  useComments,
  useCommentReplies,
  useCreateComment,
  useDeleteComment,
  type TargetType,
  type Comment,
} from '@/hooks/useComments';
import ReportSheet from '@/components/reports/ReportSheet';

interface CommentListProps {
  targetType: TargetType;
  targetId: string;
}

export default function CommentList({ targetType, targetId }: CommentListProps) {
  const navigate = useNavigate();
  const [newComment, setNewComment] = useState('');
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');

  const { data, isLoading } = useComments(targetType, targetId);
  const createComment = useCreateComment();

  const handleSubmit = async () => {
    if (!newComment.trim()) return;
    try {
      await createComment.mutateAsync({ targetType, targetId, text: newComment });
      setNewComment('');
    } catch (error) {
      console.error('Failed to post comment:', error);
    }
  };

  const handleReply = async (parentCommentId: string) => {
    if (!replyText.trim()) return;
    try {
      await createComment.mutateAsync({ targetType, targetId, text: replyText, parentCommentId });
      setReplyText('');
      setReplyingTo(null);
    } catch (error) {
      console.error('Failed to post reply:', error);
    }
  };

  return (
    <VStack gap={4} align="stretch" w="100%">
      {/* Comment Input */}
      <HStack
        bg="rgba(255, 255, 255, 0.03)"
        borderRadius="xl"
        border="1px solid rgba(255, 255, 255, 0.08)"
        p={2}
      >
        <Input
          flex={1}
          placeholder="Write a comment..."
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
          border="none"
          bg="transparent"
          color="#f5f0eb"
          _placeholder={{ color: 'rgba(255, 255, 255, 0.4)' }}
          _focus={{ boxShadow: 'none' }}
        />
        <Box
          as="button"
          p={2}
          color={newComment.trim() ? 'var(--church-primary)' : 'rgba(255, 255, 255, 0.3)'}
          borderRadius="lg"
          transition="all 0.2s"
          _hover={newComment.trim() ? { bg: 'rgba(var(--church-primary-rgb), 0.1)' } : {}}
          onClick={handleSubmit}
          opacity={!newComment.trim() || createComment.isPending ? 0.5 : 1}
          pointerEvents={!newComment.trim() || createComment.isPending ? 'none' : 'auto'}
        >
          {createComment.isPending ? <Spinner size="sm" /> : <Send size={18} />}
        </Box>
      </HStack>

      {/* Loading State */}
      {isLoading && (
        <VStack py={6}>
          <Spinner color="var(--church-primary)" />
        </VStack>
      )}

      {/* Empty State */}
      {!isLoading && data?.comments.length === 0 && (
        <VStack py={6} gap={2}>
          <MessageCircle size={24} color="rgba(255, 255, 255, 0.3)" />
          <Text color="rgba(255, 255, 255, 0.5)" fontSize="sm">
            No comments yet. Be the first!
          </Text>
        </VStack>
      )}

      {/* Comments */}
      {data?.comments.map((comment) => (
        <CommentItem
          key={comment.id}
          comment={comment}
          targetType={targetType}
          targetId={targetId}
          isReplying={replyingTo === comment.id}
          replyText={replyText}
          onReplyClick={() => setReplyingTo(replyingTo === comment.id ? null : comment.id)}
          onReplyTextChange={setReplyText}
          onReplySubmit={() => handleReply(comment.id)}
          onProfileClick={(profileId) => navigate(`/profile/${profileId}`)}
        />
      ))}
    </VStack>
  );
}

interface CommentItemProps {
  comment: Comment;
  targetType: TargetType;
  targetId: string;
  isReplying: boolean;
  replyText: string;
  onReplyClick: () => void;
  onReplyTextChange: (text: string) => void;
  onReplySubmit: () => void;
  onProfileClick: (profileId: string) => void;
  isReply?: boolean;
}

function CommentItem({
  comment,
  targetType,
  targetId,
  isReplying,
  replyText,
  onReplyClick,
  onReplyTextChange,
  onReplySubmit,
  onProfileClick,
  isReply = false,
}: CommentItemProps) {
  const [showReplies, setShowReplies] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [showReportSheet, setShowReportSheet] = useState(false);
  const { data: repliesData } = useCommentReplies(comment.id, showReplies && comment.replyCount > 0);
  const deleteComment = useDeleteComment();
  const timeAgo = formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true });

  const handleDelete = async () => {
    if (confirm('Delete this comment?')) {
      await deleteComment.mutateAsync({ commentId: comment.id });
    }
    setShowMenu(false);
  };

  const handleReport = () => {
    setShowMenu(false);
    setShowReportSheet(true);
  };

  return (
    <Box pl={isReply ? 8 : 0}>
      <HStack align="start" gap={3}>
        {/* Avatar */}
        <Box
          w="36px"
          h="36px"
          borderRadius="full"
          bg="rgba(255, 255, 255, 0.05)"
          display="flex"
          alignItems="center"
          justifyContent="center"
          overflow="hidden"
          flexShrink={0}
          cursor="pointer"
          onClick={() => comment.author.id && onProfileClick(comment.author.id)}
        >
          {comment.author.photoUrl ? (
            <img
              src={comment.author.photoUrl}
              alt={`${comment.author.firstName} ${comment.author.lastName}`}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          ) : (
            <User size={16} color="rgba(255, 255, 255, 0.5)" />
          )}
        </Box>

        <VStack align="start" gap={1} flex={1}>
          {/* Comment bubble */}
          <Box
            bg="rgba(255, 255, 255, 0.04)"
            borderRadius="xl"
            px={3}
            py={2}
            position="relative"
          >
            <Text
              fontSize="sm"
              fontWeight="600"
              color="#f5f0eb"
              cursor="pointer"
              _hover={{ textDecoration: 'underline' }}
              onClick={() => comment.author.id && onProfileClick(comment.author.id)}
            >
              {comment.author.firstName} {comment.author.lastName}
            </Text>
            <Text fontSize="sm" color="rgba(255, 255, 255, 0.8)" mt={0.5}>
              {comment.text}
            </Text>
          </Box>

          {/* Actions */}
          <HStack gap={4} px={1}>
            <Text fontSize="xs" color="rgba(255, 255, 255, 0.4)">
              {timeAgo}
            </Text>
            {!isReply && (
              <Text
                as="button"
                fontSize="xs"
                color="rgba(255, 255, 255, 0.5)"
                fontWeight="600"
                _hover={{ color: 'var(--church-primary)' }}
                onClick={onReplyClick}
              >
                Reply
              </Text>
            )}
            {/* More menu - show for all comments */}
            <Box position="relative">
              <Text
                as="button"
                fontSize="xs"
                color="rgba(255, 255, 255, 0.4)"
                onClick={() => setShowMenu(!showMenu)}
              >
                <MoreHorizontal size={14} />
              </Text>
              {showMenu && (
                <Box
                  position="absolute"
                  top="100%"
                  left={0}
                  mt={1}
                  bg="#1a1a1f"
                  borderRadius="lg"
                  border="1px solid rgba(255, 255, 255, 0.1)"
                  py={1}
                  zIndex={10}
                  minW="100px"
                >
                  {comment.isOwn ? (
                    <HStack
                      as="button"
                      w="100%"
                      px={3}
                      py={2}
                      gap={2}
                      color="#ff4757"
                      _hover={{ bg: 'rgba(255, 71, 87, 0.1)' }}
                      onClick={handleDelete}
                    >
                      <Trash2 size={14} />
                      <Text fontSize="xs">Delete</Text>
                    </HStack>
                  ) : (
                    <HStack
                      as="button"
                      w="100%"
                      px={3}
                      py={2}
                      gap={2}
                      color="#f56565"
                      _hover={{ bg: 'rgba(255, 255, 255, 0.05)' }}
                      onClick={handleReport}
                    >
                      <Flag size={14} />
                      <Text fontSize="xs">Report</Text>
                    </HStack>
                  )}
                </Box>
              )}
            </Box>
          </HStack>

          {/* Report Sheet */}
          <ReportSheet
            isOpen={showReportSheet}
            onClose={() => setShowReportSheet(false)}
            targetType="comment"
            targetId={comment.id}
            targetLabel="this comment"
          />

          {/* Reply Input */}
          {isReplying && (
            <HStack w="100%" bg="rgba(255, 255, 255, 0.02)" borderRadius="lg" p={2} mt={1}>
              <Input
                flex={1}
                placeholder={`Reply to ${comment.author.firstName}...`}
                value={replyText}
                onChange={(e) => onReplyTextChange(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && onReplySubmit()}
                size="sm"
                border="none"
                bg="transparent"
                color="#f5f0eb"
                _placeholder={{ color: 'rgba(255, 255, 255, 0.4)' }}
                _focus={{ boxShadow: 'none' }}
              />
              <Box
                as="button"
                p={1.5}
                color={replyText.trim() ? 'var(--church-primary)' : 'rgba(255, 255, 255, 0.3)'}
                onClick={onReplySubmit}
              >
                <Send size={14} />
              </Box>
            </HStack>
          )}

          {/* Show replies */}
          {!isReply && comment.replyCount > 0 && (
            <Text
              as="button"
              fontSize="xs"
              color="var(--church-primary)"
              fontWeight="600"
              mt={1}
              onClick={() => setShowReplies(!showReplies)}
            >
              {showReplies ? 'Hide replies' : `View ${comment.replyCount} ${comment.replyCount === 1 ? 'reply' : 'replies'}`}
            </Text>
          )}

          {/* Replies */}
          {showReplies && repliesData?.replies && (
            <VStack gap={3} align="stretch" w="100%" mt={2}>
              {repliesData.replies.map((reply) => (
                <CommentItem
                  key={reply.id}
                  comment={reply}
                  targetType={targetType}
                  targetId={targetId}
                  isReplying={false}
                  replyText=""
                  onReplyClick={() => {}}
                  onReplyTextChange={() => {}}
                  onReplySubmit={() => {}}
                  onProfileClick={onProfileClick}
                  isReply
                />
              ))}
            </VStack>
          )}
        </VStack>
      </HStack>
    </Box>
  );
}


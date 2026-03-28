/**
 * Comments Hook
 * Manages comments and replies on posts and media items
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import Parse from '@/lib/parse';
import { useAuthStore } from '@/store/authStore';

// Types
export interface CommentAuthor {
  id: string;
  firstName: string;
  lastName: string;
  photoUrl?: string;
}

export interface Comment {
  id: string;
  text: string;
  author: CommentAuthor;
  replyCount: number;
  isOwn: boolean;
  parentCommentId?: string | null;
  createdAt: string;
}

export interface CommentsData {
  comments: Comment[];
  total: number;
  hasMore: boolean;
}

export type TargetType = 'churchPost' | 'groupPost' | 'mediaItem';

/**
 * Get comments for a target
 */
export function useComments(targetType: TargetType, targetId: string) {
  const { church } = useAuthStore();
  const churchId = church?.id;

  return useQuery<CommentsData>({
    queryKey: ['comments', targetType, targetId],
    queryFn: async () => {
      const result = await Parse.Cloud.run('getComments', {
        churchId,
        targetType,
        targetId,
      });
      return result as CommentsData;
    },
    enabled: !!churchId && !!targetId,
  });
}

/**
 * Get replies for a comment
 */
export function useCommentReplies(parentCommentId: string, enabled: boolean = false) {
  const { church } = useAuthStore();
  const churchId = church?.id;

  return useQuery<{ replies: Comment[] }>({
    queryKey: ['commentReplies', parentCommentId],
    queryFn: async () => {
      const result = await Parse.Cloud.run('getCommentReplies', {
        churchId,
        parentCommentId,
      });
      return result;
    },
    enabled: !!churchId && !!parentCommentId && enabled,
  });
}

/**
 * Create a comment
 */
export function useCreateComment() {
  const queryClient = useQueryClient();
  const { church } = useAuthStore();
  const churchId = church?.id;

  return useMutation({
    mutationFn: async ({
      targetType,
      targetId,
      text,
      parentCommentId,
    }: {
      targetType: TargetType;
      targetId: string;
      text: string;
      parentCommentId?: string;
    }) => {
      const result = await Parse.Cloud.run('createComment', {
        churchId,
        targetType,
        targetId,
        text,
        parentCommentId,
      });
      return result as { comment: Comment };
    },
    onSuccess: (_data, variables) => {
      // Invalidate comments list
      queryClient.invalidateQueries({ queryKey: ['comments', variables.targetType, variables.targetId] });
      // If it's a reply, invalidate replies
      if (variables.parentCommentId) {
        queryClient.invalidateQueries({ queryKey: ['commentReplies', variables.parentCommentId] });
      }
    },
  });
}

/**
 * Update a comment
 */
export function useUpdateComment() {
  const queryClient = useQueryClient();
  const { church } = useAuthStore();
  const churchId = church?.id;

  return useMutation({
    mutationFn: async ({ commentId, text }: { commentId: string; text: string }) => {
      const result = await Parse.Cloud.run('updateComment', {
        churchId,
        commentId,
        text,
      });
      return result as { comment: Comment };
    },
    onSuccess: () => {
      // Invalidate all comments
      queryClient.invalidateQueries({ queryKey: ['comments'] });
      queryClient.invalidateQueries({ queryKey: ['commentReplies'] });
    },
  });
}

/**
 * Delete a comment
 */
export function useDeleteComment() {
  const queryClient = useQueryClient();
  const { church } = useAuthStore();
  const churchId = church?.id;

  return useMutation({
    mutationFn: async ({ commentId }: { commentId: string }) => {
      const result = await Parse.Cloud.run('deleteComment', {
        churchId,
        commentId,
      });
      return result as { success: boolean; commentId: string };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comments'] });
      queryClient.invalidateQueries({ queryKey: ['commentReplies'] });
    },
  });
}


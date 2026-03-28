/**
 * Reactions Hook
 * Manages reactions (likes) on posts and media items
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import Parse from '@/lib/parse';
import { useAuthStore } from '@/store/authStore';

// Types
export interface ReactionCounts {
  [emoji: string]: number;
}

export interface ReactionsData {
  counts: ReactionCounts;
  total: number;
  userReactions: string[];
}

export interface WhoReactedUser {
  id: string;
  firstName: string;
  lastName: string;
  photoUrl?: string;
}

export interface WhoReactedData {
  users: WhoReactedUser[];
  total: number;
  hasMore: boolean;
}

export type TargetType = 'churchPost' | 'groupPost' | 'mediaItem';

/**
 * Get reactions for a target
 */
export function useReactions(targetType: TargetType, targetId: string) {
  const { church } = useAuthStore();
  const churchId = church?.id;

  return useQuery<ReactionsData>({
    queryKey: ['reactions', targetType, targetId],
    queryFn: async () => {
      const result = await Parse.Cloud.run('getReactions', {
        churchId,
        targetType,
        targetId,
      });
      return result as ReactionsData;
    },
    enabled: !!churchId && !!targetId,
    staleTime: 30 * 1000,
  });
}

/**
 * Toggle a reaction on a target
 */
export function useToggleReaction() {
  const queryClient = useQueryClient();
  const { church } = useAuthStore();
  const churchId = church?.id;

  return useMutation({
    mutationFn: async ({
      targetType,
      targetId,
      emoji = 'like',
    }: {
      targetType: TargetType;
      targetId: string;
      emoji?: string;
    }) => {
      const result = await Parse.Cloud.run('toggleReaction', {
        churchId,
        targetType,
        targetId,
        emoji,
      });
      return result as { action: 'added' | 'removed'; emoji: string };
    },
    // Optimistic update for instant UI feedback
    onMutate: async ({ targetType, targetId, emoji = 'like' }) => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({ queryKey: ['reactions', targetType, targetId] });

      // Snapshot the previous value
      const previousData = queryClient.getQueryData<ReactionsData>(['reactions', targetType, targetId]);

      // Optimistically update
      if (previousData) {
        const isCurrentlyReacted = previousData.userReactions.includes(emoji);
        const newCounts = { ...previousData.counts };
        const newUserReactions = [...previousData.userReactions];

        if (isCurrentlyReacted) {
          // Removing reaction
          newCounts[emoji] = Math.max(0, (newCounts[emoji] || 1) - 1);
          const idx = newUserReactions.indexOf(emoji);
          if (idx > -1) newUserReactions.splice(idx, 1);
        } else {
          // Adding reaction
          newCounts[emoji] = (newCounts[emoji] || 0) + 1;
          newUserReactions.push(emoji);
        }

        queryClient.setQueryData<ReactionsData>(['reactions', targetType, targetId], {
          ...previousData,
          counts: newCounts,
          total: Object.values(newCounts).reduce((a, b) => a + b, 0),
          userReactions: newUserReactions,
        });
      }

      return { previousData };
    },
    onError: (_err, variables, context) => {
      // Rollback on error
      if (context?.previousData) {
        queryClient.setQueryData(
          ['reactions', variables.targetType, variables.targetId],
          context.previousData
        );
      }
    },
    onSettled: (_data, _error, variables) => {
      // Refetch to ensure consistency
      queryClient.invalidateQueries({ queryKey: ['reactions', variables.targetType, variables.targetId] });
    },
  });
}

/**
 * Get list of users who reacted with a specific emoji
 */
export function useWhoReacted(
  targetType: TargetType,
  targetId: string,
  emoji: string = 'like',
  enabled: boolean = false
) {
  const { church } = useAuthStore();
  const churchId = church?.id;

  return useQuery<WhoReactedData>({
    queryKey: ['whoReacted', targetType, targetId, emoji],
    queryFn: async () => {
      const result = await Parse.Cloud.run('getWhoReacted', {
        churchId,
        targetType,
        targetId,
        emoji,
        limit: 20,
      });
      return result as WhoReactedData;
    },
    enabled: !!churchId && !!targetId && enabled,
  });
}


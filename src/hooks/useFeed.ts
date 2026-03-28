/**
 * Feed Hook
 * Fetches and manages the church feed
 */

import { useQuery, useQueryClient } from '@tanstack/react-query';
import Parse from '@/lib/parse';
import { useAuthStore } from '@/store/authStore';
import type { FeedPost } from '@/types';

interface FeedResponse {
  posts: FeedPost[];
}

export function useFeed(limit = 20) {
  const { church } = useAuthStore();
  const churchId = church?.id;

  return useQuery<FeedResponse>({
    queryKey: ['feed', churchId],
    queryFn: async () => {
      if (!churchId) throw new Error('No church selected');
      
      const result = await Parse.Cloud.run('getChurchFeed', {
        churchId,
        limit,
      });
      
      return result as FeedResponse;
    },
    enabled: !!churchId,
    staleTime: 30 * 1000, // 30 seconds
  });
}

export function useRefreshFeed() {
  const queryClient = useQueryClient();
  const { church } = useAuthStore();

  return async () => {
    await queryClient.refetchQueries({ queryKey: ['feed', church?.id] });
  };
}


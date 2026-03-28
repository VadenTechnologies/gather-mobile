/**
 * Live Status Hook
 * 
 * Polls for live status and provides real-time updates.
 */

import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '@/store/authStore';
import { getLiveStatus, getLiveHQData } from '@/services/liveStatus';
import type { LiveStatus, LiveHQData } from '@/types/stream';

// Poll interval when not live (30 seconds)
const POLL_INTERVAL_IDLE = 30 * 1000;

// Poll interval when live (10 seconds for viewer count updates)
const POLL_INTERVAL_LIVE = 10 * 1000;

/**
 * Hook to get current live status with polling
 */
export function useLiveStatus() {
  const { church } = useAuthStore();
  const churchId = church?.id;

  const query = useQuery<LiveStatus>({
    queryKey: ['liveStatus', churchId],
    queryFn: () => getLiveStatus(churchId!),
    enabled: !!churchId,
    refetchInterval: (query) => {
      // Poll more frequently when live
      const data = query.state.data;
      return data?.isLive ? POLL_INTERVAL_LIVE : POLL_INTERVAL_IDLE;
    },
    staleTime: 5000, // Consider data stale after 5 seconds
  });

  return {
    ...query,
    isLive: query.data?.isLive ?? false,
    liveItem: query.data?.liveItem,
    scheduledNext: query.data?.scheduledNext,
    viewerCount: query.data?.viewerCount ?? 0,
  };
}

/**
 * Hook to get full Live HQ data
 */
export function useLiveHQData() {
  const { church } = useAuthStore();
  const churchId = church?.id;

  const query = useQuery<LiveHQData>({
    queryKey: ['liveHQData', churchId],
    queryFn: () => getLiveHQData(churchId!),
    enabled: !!churchId,
    refetchInterval: (query) => {
      const data = query.state.data;
      return data?.status.isLive ? POLL_INTERVAL_LIVE : POLL_INTERVAL_IDLE;
    },
    staleTime: 5000,
  });

  return {
    ...query,
    status: query.data?.status,
    isLive: query.data?.status.isLive ?? false,
    liveItem: query.data?.status.liveItem,
    recentLive: query.data?.recentLive ?? [],
    upcomingEvents: query.data?.upcomingEvents ?? [],
  };
}


/**
 * Live Status Service
 * 
 * Fetches live status from the backend for Stream integration.
 */

import Parse from '@/lib/parse';
import type { LiveStatus, LiveHQData } from '@/types/stream';

/**
 * Get current live status for a church
 * Uses the lightweight getLiveStatusForCampus endpoint for efficient polling
 */
export async function getLiveStatus(churchId: string): Promise<LiveStatus> {
  try {
    const result = await Parse.Cloud.run('getLiveStatusForCampus', { churchId });
    return {
      isLive: result.isLive || false,
      status: result.isLive ? 'live' : 'offline',
      liveItem: result.liveItem || undefined,
      viewerCount: result.liveItem?.viewerCount || 0,
    };
  } catch (error) {
    console.error('Failed to fetch live status:', error);
    return {
      isLive: false,
      status: 'offline',
    };
  }
}

/**
 * Get full Live HQ data including recent and upcoming
 */
export async function getLiveHQData(churchId: string): Promise<LiveHQData> {
  try {
    const result = await Parse.Cloud.run('getLiveHQData', { churchId });
    return {
      status: {
        isLive: result.isLive || false,
        status: result.status || 'offline',
        liveItem: result.liveItem || undefined,
        scheduledNext: result.scheduledNext || undefined,
        viewerCount: result.viewerCount || 0,
      },
      recentLive: result.recentLive || [],
      upcomingEvents: result.upcomingEvents || [],
    };
  } catch (error) {
    console.error('Failed to fetch Live HQ data:', error);
    return {
      status: {
        isLive: false,
        status: 'offline',
      },
      recentLive: [],
      upcomingEvents: [],
    };
  }
}


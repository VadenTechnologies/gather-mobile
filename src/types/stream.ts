/**
 * Stream Integration Types
 * 
 * Types shared between Virtual Campus (gather-app) and Stream (gather-stream)
 * for media integration and deep linking.
 */

// ==========================================
// LIVE STATUS TYPES
// ==========================================

export type LiveStatusValue = 'offline' | 'live' | 'ended';

export interface LiveStatus {
  isLive: boolean;
  status: LiveStatusValue;
  liveItem?: LiveMediaPreview;
  scheduledNext?: ScheduledLiveEvent;
  viewerCount?: number;
}

export interface LiveMediaPreview {
  id: string;
  title: string;
  description?: string;
  artworkUrl?: string;
  hlsPlaybackUrl?: string;
  startedAt?: string;
}

export interface ScheduledLiveEvent {
  id: string;
  title: string;
  description?: string;
  artworkUrl?: string;
  scheduledAt: string;
}

// ==========================================
// MEDIA TYPES FOR FEED INTEGRATION
// ==========================================

export type MediaType = 'live' | 'vod' | 'aod';
export type MediaVisibility = 'public' | 'membersOnly';

export interface MediaPreview {
  id: string;
  type: MediaType;
  title: string;
  description?: string;
  artworkUrl?: string;
  durationSeconds?: number;
  publishedAt?: string;
  series?: {
    id: string;
    title: string;
  };
}

// ==========================================
// DEEP LINK PAYLOAD TYPES
// ==========================================

export type DeepLinkType = 'live' | 'vod' | 'aod' | 'series' | 'album' | 'notes' | 'home';

export interface StreamDeepLinkPayload {
  type: DeepLinkType;
  id?: string;
  churchId: string;
  churchSlug?: string;
  handoffToken?: string;
  source?: 'feed' | 'group' | 'event' | 'profile' | 'live-page';
  postId?: string;
}

// ==========================================
// HANDOFF TOKEN TYPES
// ==========================================

export interface HandoffTokenPayload {
  userId: string;
  churchId: string;
  sessionId: string;
  expiresAt: number;
  source: 'campus' | 'stream';
}

// ==========================================
// FEED POST MEDIA BLOCK
// ==========================================

export interface GatherMediaBlock {
  mediaId: string;
  mediaType: MediaType;
  title: string;
  description?: string;
  artworkUrl?: string;
  durationSeconds?: number;
  seriesTitle?: string;
}

// ==========================================
// LIVE PAGE TYPES
// ==========================================

export interface LiveHQData {
  status: LiveStatus;
  recentLive: MediaPreview[];
  upcomingEvents: ScheduledLiveEvent[];
}


/**
 * Stream Launcher Service
 *
 * Shows a modal to open Gather Stream app from Virtual Campus.
 * On native, we show the install/open gate immediately since deep linking
 * between apps is unreliable. On web, we open the Stream web app.
 */

import { Capacitor } from '@capacitor/core';
import { Browser } from '@capacitor/browser';
import { createHandoffToken } from './handoffToken';

export type MediaType = 'live' | 'vod' | 'aod' | 'series' | 'album' | 'notes';

export interface StreamLaunchPayload {
  type: MediaType;
  id?: string;
  churchId: string;
  churchSlug?: string;
  handoffToken?: string;
  source?: 'feed' | 'group' | 'event' | 'profile' | 'live-page';
  postId?: string;
}

// Callback to show the Stream gate modal
let showStreamGate: ((payload: StreamLaunchPayload, title?: string, type?: MediaType) => void) | null = null;

/**
 * Register callback for showing the Stream gate
 */
export function setStreamGateHandler(
  handler: (payload: StreamLaunchPayload, title?: string, type?: MediaType) => void
): void {
  showStreamGate = handler;
}

// App store URLs for Stream app
const STORE_URLS = {
  ios: 'https://apps.apple.com/app/gather-stream/id_placeholder',
  android: 'https://play.google.com/store/apps/details?id=com.gather.stream',
  web: 'https://stream.gather.app',
};

// Stream app URL scheme
const STREAM_SCHEME = 'gather://stream';

/**
 * Build a deep link URL for Stream app
 */
export function buildStreamDeepLink(payload: StreamLaunchPayload): string {
  let path = payload.id ? `/${payload.type}/${payload.id}` : `/${payload.type}`;
  
  const params = new URLSearchParams();
  params.set('churchId', payload.churchId);
  if (payload.churchSlug) params.set('slug', payload.churchSlug);
  if (payload.handoffToken) params.set('token', payload.handoffToken);
  if (payload.source) params.set('source', payload.source);
  if (payload.postId) params.set('postId', payload.postId);
  
  return `${STREAM_SCHEME}${path}?${params.toString()}`;
}

/**
 * Build web fallback URL (for when app is not installed on web)
 */
export function buildStreamWebUrl(payload: StreamLaunchPayload): string {
  const slug = payload.churchSlug || 'church';
  let path = '';
  
  switch (payload.type) {
    case 'live':
      path = payload.id ? `/c/${slug}/live/${payload.id}` : `/c/${slug}/live`;
      break;
    case 'vod':
      path = payload.id ? `/c/${slug}/watch/${payload.id}` : `/c/${slug}/watch`;
      break;
    case 'aod':
      path = payload.id ? `/c/${slug}/listen/${payload.id}` : `/c/${slug}/listen`;
      break;
    case 'series':
      path = payload.id ? `/c/${slug}/watch?series=${payload.id}` : `/c/${slug}/watch`;
      break;
    case 'album':
      path = payload.id ? `/c/${slug}/listen?album=${payload.id}` : `/c/${slug}/listen`;
      break;
    case 'notes':
      path = `/my-stuff/notes`;
      break;
    default:
      path = `/c/${slug}`;
  }
  
  return `${STORE_URLS.web}${path}`;
}

/**
 * Check if Stream app is installed (best effort)
 */
export async function isStreamInstalled(): Promise<boolean> {
  if (!Capacitor.isNativePlatform()) {
    // On web, we can't check - assume not installed
    return false;
  }
  
  // On native, we can try to open the URL scheme
  // This is a best-effort check - some platforms don't support querying
  try {
    // For iOS: Can use canOpenURL (requires LSApplicationQueriesSchemes in Info.plist)
    // For Android: Can check via intent resolution
    // For now, we'll just try to open and handle failure
    return true; // Assume installed on native, handle failure gracefully
  } catch {
    return false;
  }
}

/**
 * Open Stream app with media content
 * On web: opens Stream web app in new tab
 * On native: shows the Stream gate modal (since deep linking is unreliable)
 */
export async function openStream(
  payload: StreamLaunchPayload,
  mediaTitle?: string
): Promise<boolean> {
  // Create handoff token for session continuity
  const handoffToken = await createHandoffToken(payload.churchId);
  const payloadWithToken = handoffToken
    ? { ...payload, handoffToken }
    : payload;

  if (!Capacitor.isNativePlatform()) {
    // On web, open Stream web app in new tab
    window.open(buildStreamWebUrl(payloadWithToken), '_blank');
    return true;
  }

  // On native, show the Stream gate modal
  // Deep linking between apps is unreliable on Android/iOS
  // Better UX: show a clear modal with "Open Stream" button
  console.log('[Stream] Showing gate for:', payload.type, payload.id);

  if (showStreamGate) {
    showStreamGate(payloadWithToken, mediaTitle, payload.type);
  }

  return false; // Indicates we're showing the gate, not directly opening
}

/**
 * Get store URL for current platform
 */
export function getStoreUrl(): string {
  const platform = Capacitor.getPlatform();
  if (platform === 'ios') return STORE_URLS.ios;
  if (platform === 'android') return STORE_URLS.android;
  return STORE_URLS.web;
}

/**
 * Open app store to install Stream
 */
export async function openStoreForStream(): Promise<void> {
  const storeUrl = getStoreUrl();
  
  if (!Capacitor.isNativePlatform()) {
    window.open(storeUrl, '_blank');
    return;
  }
  
  try {
    await Browser.open({ url: storeUrl });
  } catch (error) {
    console.error('Failed to open store:', error);
    window.open(storeUrl, '_blank');
  }
}


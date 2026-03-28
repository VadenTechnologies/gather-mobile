/**
 * Handoff Token Service
 * 
 * Creates and validates handoff tokens for session continuity
 * between Virtual Campus and Stream apps.
 * 
 * Token flow:
 * 1. Campus creates a handoff token with user session info
 * 2. Token is passed via deep link to Stream
 * 3. Stream validates token and establishes session
 */

import Parse from '@/lib/parse';

export interface HandoffTokenPayload {
  userId: string;
  churchId: string;
  sessionToken: string;
  expiresAt: number;
  source: 'campus' | 'stream';
}

// Token expiry time (5 minutes)
const TOKEN_EXPIRY_MS = 5 * 60 * 1000;

/**
 * Create a handoff token for the current user session
 */
export async function createHandoffToken(churchId: string): Promise<string | null> {
  try {
    const currentUser = Parse.User.current();
    if (!currentUser) {
      console.warn('[Handoff] No current user, cannot create token');
      return null;
    }

    const sessionToken = currentUser.getSessionToken();
    if (!sessionToken) {
      console.warn('[Handoff] No session token available');
      return null;
    }

    // Create token payload
    const payload: HandoffTokenPayload = {
      userId: currentUser.id!,
      churchId,
      sessionToken,
      expiresAt: Date.now() + TOKEN_EXPIRY_MS,
      source: 'campus',
    };

    // Encode as base64 (in production, this should be encrypted)
    const tokenString = btoa(JSON.stringify(payload));
    
    console.log('[Handoff] Token created for user:', currentUser.id);
    return tokenString;
  } catch (error) {
    console.error('[Handoff] Failed to create token:', error);
    return null;
  }
}

/**
 * Decode a handoff token (does not validate)
 */
export function decodeHandoffToken(token: string): HandoffTokenPayload | null {
  try {
    const decoded = atob(token);
    const payload = JSON.parse(decoded) as HandoffTokenPayload;
    return payload;
  } catch (error) {
    console.error('[Handoff] Failed to decode token:', error);
    return null;
  }
}

/**
 * Check if a handoff token is expired
 */
export function isTokenExpired(payload: HandoffTokenPayload): boolean {
  return Date.now() > payload.expiresAt;
}


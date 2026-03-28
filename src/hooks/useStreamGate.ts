/**
 * Stream Gate Hook
 *
 * Manages the Stream app gate modal state.
 * Automatically shows when user taps media content.
 */

import { useEffect } from 'react';
import { create } from 'zustand';
import { setStreamGateHandler } from '@/lib/streamLauncher';
import type { StreamLaunchPayload, MediaType } from '@/lib/streamLauncher';

interface StreamGateState {
  isOpen: boolean;
  payload: StreamLaunchPayload | null;
  mediaTitle?: string;
  mediaType?: MediaType;

  // Actions
  showGate: (payload: StreamLaunchPayload, mediaTitle?: string, mediaType?: MediaType) => void;
  hideGate: () => void;
}

const useStreamGateStore = create<StreamGateState>((set) => ({
  isOpen: false,
  payload: null,
  mediaTitle: undefined,
  mediaType: undefined,

  showGate: (payload, mediaTitle, mediaType) => {
    set({
      isOpen: true,
      payload,
      mediaTitle,
      mediaType,
    });
  },

  hideGate: () => {
    set({
      isOpen: false,
      payload: null,
      mediaTitle: undefined,
      mediaType: undefined,
    });
  },
}));

/**
 * Hook to use the stream gate.
 * Registers the handler on mount so openStream() can trigger the gate.
 */
export function useStreamGate() {
  const store = useStreamGateStore();

  useEffect(() => {
    // Register handler so openStream() can trigger the gate
    setStreamGateHandler((payload, title, type) => {
      console.log('[StreamGate] Showing gate for media');
      store.showGate(payload, title, type);
    });
  }, [store]);

  return store;
}


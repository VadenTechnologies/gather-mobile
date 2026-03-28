/**
 * Group Events Hooks
 * Handles fetching events, event details, and RSVPs
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import Parse from '@/lib/parse';
import { useAuthStore } from '@/store/authStore';
import type { GroupEvent, EventRSVP, RSVPStatus } from '@/types';

interface GroupEventsResponse {
  events: GroupEvent[];
  total: number;
}

interface EventDetailsResponse extends GroupEvent {
  status: string;
}

interface EventRSVPsResponse {
  rsvps: EventRSVP[];
  total: number;
}

/**
 * Get events for a specific group
 */
export function useGroupEvents(groupId: string | undefined, options?: { includesPast?: boolean }) {
  const { church } = useAuthStore();
  const churchId = church?.id;

  return useQuery<GroupEventsResponse>({
    queryKey: ['groupEvents', churchId, groupId, options?.includesPast],
    queryFn: async () => {
      if (!churchId || !groupId) return { events: [], total: 0 };
      try {
        const result = await Parse.Cloud.run('getGroupEvents', {
          churchId,
          groupId,
          limit: 50,
          includesPast: options?.includesPast || false
        });
        return result as GroupEventsResponse;
      } catch (error) {
        console.warn('getGroupEvents error:', error);
        return { events: [], total: 0 };
      }
    },
    enabled: !!churchId && !!groupId,
    staleTime: 30 * 1000,
    retry: false,
  });
}

/**
 * Get details for a specific event
 */
export function useEventDetails(eventId: string | undefined) {
  const { church } = useAuthStore();
  const churchId = church?.id;

  return useQuery<EventDetailsResponse | null>({
    queryKey: ['eventDetails', churchId, eventId],
    queryFn: async () => {
      if (!churchId || !eventId) return null;
      try {
        const result = await Parse.Cloud.run('getEventDetails', { churchId, eventId });
        return result as EventDetailsResponse;
      } catch (error) {
        console.warn('getEventDetails error:', error);
        return null;
      }
    },
    enabled: !!churchId && !!eventId,
    staleTime: 30 * 1000,
    retry: false,
  });
}

/**
 * Get RSVPs for an event
 */
export function useEventRSVPs(eventId: string | undefined, status?: RSVPStatus) {
  const { church } = useAuthStore();
  const churchId = church?.id;

  return useQuery<EventRSVPsResponse>({
    queryKey: ['eventRSVPs', churchId, eventId, status],
    queryFn: async () => {
      if (!churchId || !eventId) return { rsvps: [], total: 0 };
      try {
        const result = await Parse.Cloud.run('getEventRSVPs', {
          churchId,
          eventId,
          status,
          limit: 100
        });
        return result as EventRSVPsResponse;
      } catch (error) {
        console.warn('getEventRSVPs error:', error);
        return { rsvps: [], total: 0 };
      }
    },
    enabled: !!churchId && !!eventId,
    staleTime: 30 * 1000,
    retry: false,
  });
}

/**
 * RSVP to an event
 */
export function useRsvpToEvent() {
  const { church } = useAuthStore();
  const churchId = church?.id;
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ eventId, status }: { eventId: string; status: RSVPStatus }) => {
      if (!churchId) throw new Error('No church selected');
      return await Parse.Cloud.run('rsvpToEvent', { churchId, eventId, status });
    },
    onSuccess: (_data, variables) => {
      // Invalidate event-related queries
      queryClient.invalidateQueries({ queryKey: ['eventDetails', churchId, variables.eventId] });
      queryClient.invalidateQueries({ queryKey: ['eventRSVPs', churchId, variables.eventId] });
      queryClient.invalidateQueries({ queryKey: ['groupEvents', churchId] });
    },
  });
}

/**
 * Refresh group events
 */
export function useRefreshGroupEvents(groupId: string | undefined) {
  const { church } = useAuthStore();
  const churchId = church?.id;
  const queryClient = useQueryClient();

  return () => {
    queryClient.invalidateQueries({ queryKey: ['groupEvents', churchId, groupId] });
  };
}

interface MyRSVPedEvent {
  id: string;
  title: string;
  description?: string;
  posterUrl?: string | null;
  eventDate: string;
  location?: string;
  userRsvpStatus?: 'going' | 'maybe' | 'notGoing' | null;
  group: {
    id: string;
    name: string;
  } | null;
  createdAt: string;
}

interface MyRSVPedEventsResponse {
  events: MyRSVPedEvent[];
  total: number;
}

/**
 * Get all events the current user has RSVPed for (going or maybe)
 */
export function useMyRSVPedEvents(options?: { includePast?: boolean }) {
  const { church } = useAuthStore();
  const churchId = church?.id;

  return useQuery<MyRSVPedEventsResponse>({
    queryKey: ['myRSVPedEvents', churchId, options?.includePast],
    queryFn: async () => {
      if (!churchId) return { events: [], total: 0 };
      try {
        const result = await Parse.Cloud.run('getMyRSVPedEvents', {
          churchId,
          limit: 50,
          includePast: options?.includePast || false
        });
        return result as MyRSVPedEventsResponse;
      } catch (error) {
        console.warn('getMyRSVPedEvents error:', error);
        return { events: [], total: 0 };
      }
    },
    enabled: !!churchId,
    staleTime: 30 * 1000,
    retry: false,
  });
}

/**
 * Refresh my RSVPed events
 */
export function useRefreshMyRSVPedEvents() {
  const { church } = useAuthStore();
  const churchId = church?.id;
  const queryClient = useQueryClient();

  return () => {
    queryClient.invalidateQueries({ queryKey: ['myRSVPedEvents', churchId] });
  };
}


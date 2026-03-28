/**
 * In-App Notifications Hook
 * Manages fetching and marking notifications as read
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import Parse from '@/lib/parse';
import { useAuthStore } from '@/store/authStore';

// Types
export interface NotificationActor {
  id: string;
  firstName: string;
  lastName: string;
  photoUrl?: string;
}

export interface InAppNotification {
  id: string;
  type: 'like' | 'comment' | 'reply' | 'mention' | 'event_reminder';
  targetType: string;
  targetId: string;
  message: string;
  data: Record<string, unknown>;
  isRead: boolean;
  actor: NotificationActor;
  createdAt: string;
}

export interface NotificationsData {
  notifications: InAppNotification[];
  unreadCount: number;
}

/**
 * Get in-app notifications
 */
export function useInAppNotifications(options?: { unreadOnly?: boolean }) {
  const { church } = useAuthStore();
  const churchId = church?.id;

  return useQuery<NotificationsData>({
    queryKey: ['inAppNotifications', churchId, options?.unreadOnly],
    queryFn: async () => {
      const result = await Parse.Cloud.run('getInAppNotifications', {
        churchId,
        unreadOnly: options?.unreadOnly ?? false,
      });
      return result as NotificationsData;
    },
    enabled: !!churchId,
    refetchInterval: 30000, // Refetch every 30 seconds
  });
}

/**
 * Get unread notification count
 */
export function useUnreadNotificationCount() {
  const { church } = useAuthStore();
  const churchId = church?.id;

  return useQuery<{ unreadCount: number }>({
    queryKey: ['unreadNotificationCount', churchId],
    queryFn: async () => {
      const result = await Parse.Cloud.run('getUnreadNotificationCount', {
        churchId,
      });
      return result;
    },
    enabled: !!churchId,
    refetchInterval: 30000, // Refetch every 30 seconds
  });
}

/**
 * Mark notifications as read
 */
export function useMarkNotificationsRead() {
  const queryClient = useQueryClient();
  const { church } = useAuthStore();
  const churchId = church?.id;

  return useMutation({
    mutationFn: async ({
      notificationIds,
      markAll = false,
    }: {
      notificationIds?: string[];
      markAll?: boolean;
    }) => {
      const result = await Parse.Cloud.run('markNotificationsRead', {
        churchId,
        notificationIds,
        markAll,
      });
      return result as { success: boolean; markedCount: number };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inAppNotifications'] });
      queryClient.invalidateQueries({ queryKey: ['unreadNotificationCount'] });
    },
  });
}


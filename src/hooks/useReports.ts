/**
 * Reports Hooks
 * Handles content reporting and moderation
 */

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import Parse from '@/lib/parse';
import { useAuthStore } from '@/store/authStore';

export type ReportTargetType = 'churchPost' | 'groupPost' | 'comment' | 'profile' | 'group' | 'event';
export type ReportReason = 'spam' | 'harassment' | 'inappropriate' | 'misinformation' | 'other';
export type ReportStatus = 'new' | 'reviewing' | 'dismissed' | 'resolved';
export type ReportAction = 'dismiss' | 'warn' | 'remove' | 'ban';

export interface Report {
  id: string;
  targetType: ReportTargetType;
  targetId: string;
  reason: ReportReason;
  details?: string;
  status: ReportStatus;
  reporter: {
    id: string;
    displayName: string;
    photoUrl?: string;
  };
  handledBy?: {
    id: string;
    displayName: string;
    photoUrl?: string;
  };
  handledAt?: string;
  createdAt: string;
}

/**
 * Create a report
 */
export function useCreateReport() {
  const { church } = useAuthStore();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      targetType,
      targetId,
      reason,
      details,
    }: {
      targetType: ReportTargetType;
      targetId: string;
      reason: ReportReason;
      details?: string;
    }) => {
      if (!church?.id) throw new Error('No church selected');

      const result = await Parse.Cloud.run('createReport', {
        churchId: church.id,
        targetType,
        targetId,
        reason,
        details,
      });

      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reportCounts', church?.id] });
    },
  });
}

/**
 * Get reports (admin only)
 */
export function useReports(status: ReportStatus | 'all' = 'new') {
  const { church } = useAuthStore();

  return useQuery({
    queryKey: ['reports', church?.id, status],
    queryFn: async () => {
      if (!church?.id) throw new Error('No church selected');

      const result = await Parse.Cloud.run('getReports', {
        churchId: church.id,
        status,
        limit: 50,
      });

      return result as { reports: Report[]; total: number };
    },
    enabled: !!church?.id,
  });
}

/**
 * Handle a report (admin only)
 */
export function useHandleReport() {
  const { church } = useAuthStore();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      reportId,
      action,
      notes,
    }: {
      reportId: string;
      action: ReportAction;
      notes?: string;
    }) => {
      if (!church?.id) throw new Error('No church selected');

      const result = await Parse.Cloud.run('handleReport', {
        churchId: church.id,
        reportId,
        action,
        notes,
      });

      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reports', church?.id] });
      queryClient.invalidateQueries({ queryKey: ['reportCounts', church?.id] });
    },
  });
}

/**
 * Get report counts (admin only)
 */
export function useReportCounts() {
  const { church } = useAuthStore();

  return useQuery({
    queryKey: ['reportCounts', church?.id],
    queryFn: async () => {
      if (!church?.id) throw new Error('No church selected');

      const result = await Parse.Cloud.run('getReportCounts', {
        churchId: church.id,
      });

      return result as { new: number; reviewing: number; total: number };
    },
    enabled: !!church?.id,
  });
}


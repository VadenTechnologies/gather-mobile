/**
 * Groups Hooks
 * Fetches and manages groups data
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import Parse from '@/lib/parse';
import { useAuthStore } from '@/store/authStore';
import type { Group, GroupPost, GroupMember } from '@/types';

interface MyGroupsResponse {
  groups: Group[];
}

interface BrowseGroupsResponse {
  groups: Group[];
}

interface GroupsFeedResponse {
  posts: GroupPost[];
  total: number;
}

interface GroupPostsResponse {
  posts: GroupPost[];
  total: number;
}

interface GroupMembersResponse {
  members: GroupMember[];
  total: number;
}

interface GroupDetailsResponse {
  id: string;
  name: string;
  description: string;
  status: string;
  memberCount: number;
  leaderCount: number;
  postCount: number;
  createdAt: string;
}

/**
 * Get groups the current user is a member of
 */
export function useMyGroups() {
  const { church } = useAuthStore();
  const churchId = church?.id;

  return useQuery<MyGroupsResponse>({
    queryKey: ['myGroups', churchId],
    queryFn: async () => {
      if (!churchId) return { groups: [] };
      try {
        const result = await Parse.Cloud.run('getMyGroups', { churchId });
        return result as MyGroupsResponse;
      } catch (error) {
        // Return empty on error - user may not have profile yet
        console.warn('getMyGroups error:', error);
        return { groups: [] };
      }
    },
    enabled: !!churchId,
    staleTime: 60 * 1000, // 1 minute
    retry: false, // Don't retry on failure
  });
}

/**
 * Browse available groups (groups user is NOT in)
 */
export function useBrowseGroups() {
  const { church } = useAuthStore();
  const churchId = church?.id;

  return useQuery<BrowseGroupsResponse>({
    queryKey: ['browseGroups', churchId],
    queryFn: async () => {
      if (!churchId) return { groups: [] };
      try {
        const result = await Parse.Cloud.run('browseGroups', { churchId, limit: 50 });
        return result as BrowseGroupsResponse;
      } catch (error) {
        console.warn('browseGroups error:', error);
        return { groups: [] };
      }
    },
    enabled: !!churchId,
    staleTime: 60 * 1000,
    retry: false,
  });
}

/**
 * Get aggregated feed from all groups
 */
export function useGroupsFeed(limit = 20) {
  const { church } = useAuthStore();
  const churchId = church?.id;

  return useQuery<GroupsFeedResponse>({
    queryKey: ['groupsFeed', churchId],
    queryFn: async () => {
      if (!churchId) return { posts: [], total: 0 };
      try {
        const result = await Parse.Cloud.run('getGroupsFeed', { churchId, limit });
        return result as GroupsFeedResponse;
      } catch (error) {
        console.warn('getGroupsFeed error:', error);
        return { posts: [], total: 0 };
      }
    },
    enabled: !!churchId,
    staleTime: 30 * 1000,
    retry: false,
  });
}

/**
 * Get posts for a specific group
 */
export function useGroupPosts(groupId: string | undefined, limit = 20) {
  const { church } = useAuthStore();
  const churchId = church?.id;

  return useQuery<GroupPostsResponse>({
    queryKey: ['groupPosts', churchId, groupId],
    queryFn: async () => {
      if (!churchId || !groupId) return { posts: [], total: 0 };
      try {
        const result = await Parse.Cloud.run('getGroupPosts', { churchId, groupId, limit });
        return result as GroupPostsResponse;
      } catch (error) {
        console.warn('getGroupPosts error:', error);
        return { posts: [], total: 0 };
      }
    },
    enabled: !!churchId && !!groupId,
    staleTime: 30 * 1000,
    retry: false,
  });
}

/**
 * Get details for a specific group
 */
export function useGroupDetails(groupId: string | undefined) {
  const { church } = useAuthStore();
  const churchId = church?.id;

  return useQuery<GroupDetailsResponse | null>({
    queryKey: ['groupDetails', churchId, groupId],
    queryFn: async () => {
      if (!churchId || !groupId) return null;
      try {
        const result = await Parse.Cloud.run('getGroupDetails', { churchId, groupId });
        return result as GroupDetailsResponse;
      } catch (error) {
        console.warn('getGroupDetails error:', error);
        return null;
      }
    },
    enabled: !!churchId && !!groupId,
    staleTime: 60 * 1000,
    retry: false,
  });
}

/**
 * Get members of a specific group
 */
export function useGroupMembers(groupId: string | undefined, limit = 50) {
  const { church } = useAuthStore();
  const churchId = church?.id;

  return useQuery<GroupMembersResponse>({
    queryKey: ['groupMembers', churchId, groupId],
    queryFn: async () => {
      if (!churchId || !groupId) return { members: [], total: 0 };
      try {
        const result = await Parse.Cloud.run('getGroupMembers', { churchId, groupId, limit });
        return result as GroupMembersResponse;
      } catch (error) {
        console.warn('getGroupMembers error:', error);
        return { members: [], total: 0 };
      }
    },
    enabled: !!churchId && !!groupId,
    staleTime: 60 * 1000,
    retry: false,
  });
}

/**
 * Join a group
 */
export function useJoinGroup() {
  const { church } = useAuthStore();
  const churchId = church?.id;
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (groupId: string) => {
      if (!churchId) throw new Error('No church selected');
      return await Parse.Cloud.run('joinGroup', { churchId, groupId });
    },
    onSuccess: () => {
      // Invalidate both my groups and browse groups
      queryClient.invalidateQueries({ queryKey: ['myGroups', churchId] });
      queryClient.invalidateQueries({ queryKey: ['browseGroups', churchId] });
      queryClient.invalidateQueries({ queryKey: ['groupsFeed', churchId] });
    },
  });
}

/**
 * Leave a group
 */
export function useLeaveGroup() {
  const { church } = useAuthStore();
  const churchId = church?.id;
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (groupId: string) => {
      if (!churchId) throw new Error('No church selected');
      return await Parse.Cloud.run('leaveGroup', { churchId, groupId });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['myGroups', churchId] });
      queryClient.invalidateQueries({ queryKey: ['browseGroups', churchId] });
      queryClient.invalidateQueries({ queryKey: ['groupsFeed', churchId] });
    },
  });
}

/**
 * Refresh all groups data
 */
export function useRefreshGroups() {
  const queryClient = useQueryClient();
  const { church } = useAuthStore();

  return async () => {
    await Promise.all([
      queryClient.refetchQueries({ queryKey: ['myGroups', church?.id] }),
      queryClient.refetchQueries({ queryKey: ['browseGroups', church?.id] }),
      queryClient.refetchQueries({ queryKey: ['groupsFeed', church?.id] }),
    ]);
  };
}

// Group Settings types
export interface GroupSettings {
  id: string;
  name: string;
  description: string;
  imageUrl: string | null;
  status: string;
  accessLevel: 'open' | 'approval' | 'invite';
  requiresApproval: boolean;
  allowMemberPosts: boolean;
  allowMemberEvents: boolean;
  notifyOnNewPost: boolean;
  notifyOnNewEvent: boolean;
  notifyOnNewMember: boolean;
}

/**
 * Get group settings (leaders only)
 */
export function useGroupSettings(groupId: string) {
  const { church } = useAuthStore();
  const churchId = church?.id;

  return useQuery<GroupSettings>({
    queryKey: ['groupSettings', churchId, groupId],
    queryFn: async () => {
      const result = await Parse.Cloud.run('getGroupSettings', { churchId, groupId });
      return result;
    },
    enabled: !!churchId && !!groupId,
    retry: false, // Don't retry since leaders-only will fail for non-leaders
  });
}

/**
 * Update group settings (leaders only)
 */
export function useUpdateGroupSettings() {
  const { church } = useAuthStore();
  const churchId = church?.id;
  const queryClient = useQueryClient();

  return useMutation<
    { success: boolean; settings: GroupSettings },
    Error,
    Partial<GroupSettings> & { groupId: string }
  >({
    mutationFn: async (params) => {
      const result = await Parse.Cloud.run('updateGroupSettings', {
        churchId,
        ...params,
      });
      return result;
    },
    onSuccess: (_data, variables) => {
      // Invalidate and refetch settings
      queryClient.invalidateQueries({ queryKey: ['groupSettings', churchId, variables.groupId] });
      // Also refetch group details since name/description may have changed
      queryClient.invalidateQueries({ queryKey: ['groupDetails', churchId, variables.groupId] });
      queryClient.invalidateQueries({ queryKey: ['myGroups', churchId] });
    },
  });
}


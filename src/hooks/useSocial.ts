/**
 * Social hooks for Friends, Family, and Privacy Settings
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import Parse from 'parse';
import type {
  PrivacySettings,
  Friend,
  FriendRequest,
  FamilyData,
  FamilyInvite,
  PublicProfile,
} from '@/types';

const CHURCH_ID = import.meta.env.VITE_CHURCH_ID;

// ============================================
// PRIVACY SETTINGS
// ============================================

export function usePrivacySettings() {
  return useQuery({
    queryKey: ['privacySettings', CHURCH_ID],
    queryFn: async (): Promise<PrivacySettings> => {
      const result = await Parse.Cloud.run('getPrivacySettings', {
        churchId: CHURCH_ID,
      });
      return result;
    },
  });
}

export function useUpdatePrivacySettings() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (settings: Partial<PrivacySettings>) => {
      return await Parse.Cloud.run('updatePrivacySettings', {
        churchId: CHURCH_ID,
        ...settings,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['privacySettings'] });
    },
  });
}

// ============================================
// FRIENDS
// ============================================

export function useFriends() {
  return useQuery({
    queryKey: ['friends', CHURCH_ID],
    queryFn: async (): Promise<{ friends: Friend[]; total: number }> => {
      const result = await Parse.Cloud.run('getFriends', {
        churchId: CHURCH_ID,
        limit: 100,
      });
      return result;
    },
  });
}

export function useFriendCount(profileId?: string) {
  return useQuery({
    queryKey: ['friendCount', CHURCH_ID, profileId],
    queryFn: async (): Promise<number> => {
      const result = await Parse.Cloud.run('getFriendCount', {
        churchId: CHURCH_ID,
        profileId,
      });
      return result.count;
    },
  });
}

export function usePendingFriendRequests() {
  return useQuery({
    queryKey: ['pendingFriendRequests', CHURCH_ID],
    queryFn: async (): Promise<{ requests: FriendRequest[] }> => {
      const result = await Parse.Cloud.run('getPendingFriendRequests', {
        churchId: CHURCH_ID,
      });
      return result;
    },
  });
}

export function useSendFriendRequest() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (recipientProfileId: string) => {
      return await Parse.Cloud.run('sendFriendRequest', {
        churchId: CHURCH_ID,
        recipientProfileId,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['friends'] });
      queryClient.invalidateQueries({ queryKey: ['friendCount'] });
      queryClient.invalidateQueries({ queryKey: ['publicProfile'] });
    },
  });
}

export function useAcceptFriendRequest() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (friendshipId: string) => {
      return await Parse.Cloud.run('acceptFriendRequest', {
        churchId: CHURCH_ID,
        friendshipId,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['friends'] });
      queryClient.invalidateQueries({ queryKey: ['friendCount'] });
      queryClient.invalidateQueries({ queryKey: ['pendingFriendRequests'] });
    },
  });
}

export function useDeclineFriendRequest() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (friendshipId: string) => {
      return await Parse.Cloud.run('declineFriendRequest', {
        churchId: CHURCH_ID,
        friendshipId,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pendingFriendRequests'] });
    },
  });
}

export function useRemoveFriend() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (friendshipId: string) => {
      return await Parse.Cloud.run('removeFriend', {
        churchId: CHURCH_ID,
        friendshipId,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['friends'] });
      queryClient.invalidateQueries({ queryKey: ['friendCount'] });
    },
  });
}

// ============================================
// FAMILY
// ============================================

export function useFamilyMembers() {
  return useQuery({
    queryKey: ['familyMembers', CHURCH_ID],
    queryFn: async (): Promise<FamilyData> => {
      const result = await Parse.Cloud.run('getFamilyMembers', {
        churchId: CHURCH_ID,
      });
      return result;
    },
  });
}

export function usePendingFamilyInvites() {
  return useQuery({
    queryKey: ['pendingFamilyInvites', CHURCH_ID],
    queryFn: async (): Promise<{ invites: FamilyInvite[] }> => {
      const result = await Parse.Cloud.run('getPendingFamilyInvites', {
        churchId: CHURCH_ID,
      });
      return result;
    },
  });
}

export function useInviteFamilyMember() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ email, familyRole }: { email: string; familyRole?: string }) => {
      return await Parse.Cloud.run('inviteFamilyMember', {
        churchId: CHURCH_ID,
        email,
        familyRole,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['familyMembers'] });
    },
  });
}

export function useAcceptFamilyInvite() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (membershipId: string) => {
      return await Parse.Cloud.run('acceptFamilyInvite', {
        churchId: CHURCH_ID,
        membershipId,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['familyMembers'] });
      queryClient.invalidateQueries({ queryKey: ['pendingFamilyInvites'] });
    },
  });
}

export function useDeclineFamilyInvite() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (membershipId: string) => {
      return await Parse.Cloud.run('declineFamilyInvite', {
        churchId: CHURCH_ID,
        membershipId,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pendingFamilyInvites'] });
    },
  });
}

export function useRemoveFamilyMember() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (membershipId: string) => {
      return await Parse.Cloud.run('removeFamilyMember', {
        churchId: CHURCH_ID,
        membershipId,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['familyMembers'] });
    },
  });
}

export function useCancelFamilyEmailInvite() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (inviteId: string) => {
      return await Parse.Cloud.run('cancelFamilyEmailInvite', {
        churchId: CHURCH_ID,
        inviteId,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['familyMembers'] });
    },
  });
}

export function useUpdateFamilyMemberRelationship() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ membershipId, relationshipType }: { membershipId: string; relationshipType: string }) => {
      return await Parse.Cloud.run('updateFamilyMemberRelationship', {
        churchId: CHURCH_ID,
        membershipId,
        relationshipType,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['familyMembers'] });
    },
  });
}

// ============================================
// PUBLIC PROFILE
// ============================================

export function usePublicProfile(profileId: string) {
  return useQuery({
    queryKey: ['publicProfile', CHURCH_ID, profileId],
    queryFn: async (): Promise<PublicProfile> => {
      const result = await Parse.Cloud.run('getPublicProfile', {
        churchId: CHURCH_ID,
        profileId,
      });
      return result;
    },
    enabled: !!profileId,
  });
}


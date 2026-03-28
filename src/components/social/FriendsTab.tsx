/**
 * Friends Tab Component
 * Shows friends list and pending friend requests
 */

import { useState } from 'react';
import { Box, VStack, HStack, Text, Spinner } from '@chakra-ui/react';
import { UsersRound, UserPlus, Check, X, User, Bell } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import {
  useFriends,
  usePendingFriendRequests,
  useAcceptFriendRequest,
  useDeclineFriendRequest,
} from '@/hooks/useSocial';
import type { Friend, FriendRequest } from '@/types';

export default function FriendsTab() {
  const navigate = useNavigate();
  const [showRequests, setShowRequests] = useState(false);
  
  const { data: friendsData, isLoading: loadingFriends } = useFriends();
  const { data: requestsData, isLoading: loadingRequests } = usePendingFriendRequests();
  
  const acceptRequest = useAcceptFriendRequest();
  const declineRequest = useDeclineFriendRequest();

  const friends = friendsData?.friends || [];
  const requests = requestsData?.requests || [];

  const handleAcceptRequest = async (friendshipId: string) => {
    try {
      await acceptRequest.mutateAsync(friendshipId);
    } catch (error) {
      console.error('Failed to accept request:', error);
    }
  };

  const handleDeclineRequest = async (friendshipId: string) => {
    try {
      await declineRequest.mutateAsync(friendshipId);
    } catch (error) {
      console.error('Failed to decline request:', error);
    }
  };

  if (loadingFriends || loadingRequests) {
    return (
      <VStack py={12}>
        <Spinner size="md" color="var(--church-primary)" />
      </VStack>
    );
  }

  return (
    <VStack gap={4} align="stretch">
      {/* Friend Requests Banner */}
      {requests.length > 0 && (
        <Box
          as="button"
          p={4}
          bg="linear-gradient(135deg, var(--church-primary) 0%, var(--church-accent) 100%)"
          borderRadius="xl"
          display="flex"
          alignItems="center"
          justifyContent="space-between"
          onClick={() => setShowRequests(!showRequests)}
        >
          <HStack gap={3}>
            <Bell size={20} color="white" />
            <Text color="white" fontWeight="600" fontSize="sm">
              {requests.length} Friend Request{requests.length > 1 ? 's' : ''}
            </Text>
          </HStack>
          <Text color="rgba(255,255,255,0.8)" fontSize="xs">
            {showRequests ? 'Hide' : 'View'}
          </Text>
        </Box>
      )}

      {/* Friend Requests List */}
      {showRequests && requests.length > 0 && (
        <VStack gap={2} align="stretch">
          {requests.map((request) => (
            <FriendRequestCard
              key={request.id}
              request={request}
              onAccept={() => handleAcceptRequest(request.id)}
              onDecline={() => handleDeclineRequest(request.id)}
              isLoading={acceptRequest.isPending || declineRequest.isPending}
            />
          ))}
        </VStack>
      )}

      {/* Add Friend Button */}
      <Box
        as="button"
        p={4}
        bg="rgba(255, 255, 255, 0.03)"
        borderRadius="xl"
        border="1px dashed rgba(255, 255, 255, 0.15)"
        display="flex"
        alignItems="center"
        justifyContent="center"
        gap={2}
        color="var(--church-primary)"
        fontSize="sm"
        fontWeight="500"
        transition="all 0.2s"
        _hover={{ bg: 'rgba(255, 255, 255, 0.06)' }}
        onClick={() => navigate('/profile/add-friend')}
      >
        <UserPlus size={18} />
        Add Friend
      </Box>

      {/* Friends List */}
      {friends.length === 0 ? (
        <VStack py={8} gap={4}>
          <Box p={4} borderRadius="full" bg="rgba(255, 255, 255, 0.03)">
            <UsersRound size={32} color="rgba(255, 255, 255, 0.3)" />
          </Box>
          <VStack gap={1}>
            <Text color="rgba(255, 255, 255, 0.5)" fontSize="sm" textAlign="center">
              No friends yet
            </Text>
            <Text color="rgba(255, 255, 255, 0.3)" fontSize="xs" textAlign="center" maxW="250px">
              Connect with other church members
            </Text>
          </VStack>
        </VStack>
      ) : (
        friends.map((friend) => (
          <FriendCard
            key={friend.friendshipId}
            friend={friend}
            onViewProfile={() => navigate(`/profile/${friend.id}`)}
          />
        ))
      )}
    </VStack>
  );
}

// Friend Card Component
function FriendCard({ friend, onViewProfile }: { friend: Friend; onViewProfile: () => void }) {
  const displayName = friend.displayName ||
    `${friend.firstName || ''} ${friend.lastName || ''}`.trim() ||
    'Member';

  return (
    <Box
      as="button"
      p={4}
      bg="rgba(255, 255, 255, 0.03)"
      borderRadius="xl"
      border="1px solid rgba(255, 255, 255, 0.06)"
      display="flex"
      alignItems="center"
      gap={3}
      textAlign="left"
      transition="all 0.2s"
      _hover={{ bg: 'rgba(255, 255, 255, 0.05)' }}
      onClick={onViewProfile}
    >
      <Box
        w="48px"
        h="48px"
        borderRadius="full"
        bg="linear-gradient(135deg, var(--church-primary) 0%, var(--church-accent) 100%)"
        display="flex"
        alignItems="center"
        justifyContent="center"
        flexShrink={0}
        overflow="hidden"
      >
        {friend.photoUrl ? (
          <img
            src={friend.photoUrl}
            alt={displayName}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        ) : (
          <User size={24} color="white" />
        )}
      </Box>
      <VStack align="start" gap={0} flex={1}>
        <Text fontSize="sm" fontWeight="600" color="#f5f0eb">
          {displayName}
        </Text>
        <Text fontSize="xs" color="rgba(255, 255, 255, 0.4)">
          Friends since {new Date(friend.friendsSince).toLocaleDateString()}
        </Text>
      </VStack>
    </Box>
  );
}

// Friend Request Card Component
function FriendRequestCard({
  request,
  onAccept,
  onDecline,
  isLoading,
}: {
  request: FriendRequest;
  onAccept: () => void;
  onDecline: () => void;
  isLoading: boolean;
}) {
  const displayName = request.requester.displayName ||
    `${request.requester.firstName || ''} ${request.requester.lastName || ''}`.trim() ||
    'Member';

  return (
    <Box
      p={4}
      bg="rgba(255, 255, 255, 0.03)"
      borderRadius="xl"
      border="1px solid rgba(255, 255, 255, 0.08)"
    >
      <HStack gap={3}>
        <Box
          w="48px"
          h="48px"
          borderRadius="full"
          bg="linear-gradient(135deg, var(--church-primary) 0%, var(--church-accent) 100%)"
          display="flex"
          alignItems="center"
          justifyContent="center"
          flexShrink={0}
          overflow="hidden"
        >
          {request.requester.photoUrl ? (
            <img
              src={request.requester.photoUrl}
              alt={displayName}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          ) : (
            <User size={24} color="white" />
          )}
        </Box>
        <VStack align="start" gap={0} flex={1}>
          <Text fontSize="sm" fontWeight="600" color="#f5f0eb">
            {displayName}
          </Text>
          <Text fontSize="xs" color="rgba(255, 255, 255, 0.4)">
            Sent {new Date(request.createdAt).toLocaleDateString()}
          </Text>
        </VStack>
        <HStack gap={2}>
          <Box
            as="button"
            p={2}
            borderRadius="full"
            bg="var(--church-primary)"
            color="white"
            opacity={isLoading ? 0.5 : 1}
            pointerEvents={isLoading ? 'none' : 'auto'}
            onClick={(e: React.MouseEvent) => {
              e.stopPropagation();
              onAccept();
            }}
          >
            <Check size={18} />
          </Box>
          <Box
            as="button"
            p={2}
            borderRadius="full"
            bg="rgba(255, 255, 255, 0.1)"
            color="rgba(255, 255, 255, 0.6)"
            opacity={isLoading ? 0.5 : 1}
            pointerEvents={isLoading ? 'none' : 'auto'}
            onClick={(e: React.MouseEvent) => {
              e.stopPropagation();
              onDecline();
            }}
          >
            <X size={18} />
          </Box>
        </HStack>
      </HStack>
    </Box>
  );
}


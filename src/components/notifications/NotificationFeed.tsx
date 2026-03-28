/**
 * Notification Feed Component
 * Displays in-app notifications with navigation to targets
 */

import { useNavigate } from 'react-router-dom';
import { Box, VStack, HStack, Text, Spinner } from '@chakra-ui/react';
import { Heart, MessageCircle, Reply, Bell, User, Check } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import {
  useInAppNotifications,
  useMarkNotificationsRead,
  type InAppNotification,
} from '@/hooks/useNotifications';

interface NotificationFeedProps {
  onClose?: () => void;
}

export default function NotificationFeed({ onClose }: NotificationFeedProps) {
  const navigate = useNavigate();
  const { data, isLoading } = useInAppNotifications();
  const markRead = useMarkNotificationsRead();

  const handleNotificationClick = (notification: InAppNotification) => {
    // Mark as read
    if (!notification.isRead) {
      markRead.mutate({ notificationIds: [notification.id] });
    }

    // Navigate to target
    if (notification.targetType === 'churchPost') {
      navigate(`/feed/${notification.targetId}`);
    } else if (notification.targetType === 'groupPost') {
      const groupId = notification.data?.groupId as string;
      if (groupId) {
        navigate(`/groups/${groupId}/posts/${notification.targetId}`);
      }
    } else if (notification.targetType === 'comment') {
      // For replies, navigate to the parent post
      const postType = notification.data?.postType as string;
      const postId = notification.data?.postId as string;
      if (postType === 'churchPost' && postId) {
        navigate(`/feed/${postId}`);
      }
    }

    onClose?.();
  };

  const handleMarkAllRead = () => {
    markRead.mutate({ markAll: true });
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'like':
        return <Heart size={16} fill="var(--church-primary)" color="var(--church-primary)" />;
      case 'comment':
        return <MessageCircle size={16} color="var(--church-primary)" />;
      case 'reply':
        return <Reply size={16} color="var(--church-primary)" />;
      default:
        return <Bell size={16} color="var(--church-primary)" />;
    }
  };

  if (isLoading) {
    return (
      <VStack py={8}>
        <Spinner color="var(--church-primary)" />
      </VStack>
    );
  }

  const notifications = data?.notifications || [];
  const unreadCount = data?.unreadCount || 0;

  return (
    <VStack align="stretch" gap={0} maxH="400px" overflowY="auto">
      {/* Header */}
      <HStack justify="space-between" px={4} py={3} borderBottom="1px solid rgba(255, 255, 255, 0.08)">
        <Text fontSize="md" fontWeight="600" color="#f5f0eb">
          Notifications
        </Text>
        {unreadCount > 0 && (
          <Text
            as="button"
            fontSize="xs"
            color="var(--church-primary)"
            fontWeight="600"
            onClick={handleMarkAllRead}
            _hover={{ textDecoration: 'underline' }}
          >
            <HStack gap={1}>
              <Check size={12} />
              <span>Mark all read</span>
            </HStack>
          </Text>
        )}
      </HStack>

      {/* Empty State */}
      {notifications.length === 0 && (
        <VStack py={8} gap={2}>
          <Bell size={24} color="rgba(255, 255, 255, 0.3)" />
          <Text color="rgba(255, 255, 255, 0.5)" fontSize="sm">
            No notifications yet
          </Text>
        </VStack>
      )}

      {/* Notification List */}
      {notifications.map((notification) => (
        <HStack
          key={notification.id}
          px={4}
          py={3}
          gap={3}
          cursor="pointer"
          bg={notification.isRead ? 'transparent' : 'rgba(var(--church-primary-rgb), 0.05)'}
          borderBottom="1px solid rgba(255, 255, 255, 0.04)"
          transition="all 0.2s"
          _hover={{ bg: 'rgba(255, 255, 255, 0.05)' }}
          onClick={() => handleNotificationClick(notification)}
        >
          {/* Avatar */}
          <Box
            w="40px"
            h="40px"
            borderRadius="full"
            bg="rgba(255, 255, 255, 0.05)"
            display="flex"
            alignItems="center"
            justifyContent="center"
            overflow="hidden"
            flexShrink={0}
            position="relative"
          >
            {notification.actor.photoUrl ? (
              <img
                src={notification.actor.photoUrl}
                alt={`${notification.actor.firstName} ${notification.actor.lastName}`}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            ) : (
              <User size={18} color="rgba(255, 255, 255, 0.5)" />
            )}
            {/* Icon badge */}
            <Box
              position="absolute"
              bottom="-2px"
              right="-2px"
              bg="#1a1a1f"
              borderRadius="full"
              p={1}
            >
              {getIcon(notification.type)}
            </Box>
          </Box>

          {/* Content */}
          <VStack align="start" gap={0.5} flex={1}>
            <Text fontSize="sm" color="#f5f0eb" lineHeight="1.4">
              {notification.message}
            </Text>
            <Text fontSize="xs" color="rgba(255, 255, 255, 0.4)">
              {formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true })}
            </Text>
          </VStack>

          {/* Unread indicator */}
          {!notification.isRead && (
            <Box w="8px" h="8px" borderRadius="full" bg="var(--church-primary)" flexShrink={0} />
          )}
        </HStack>
      ))}
    </VStack>
  );
}


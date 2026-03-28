/**
 * Notification Bell Component
 * Shows unread count badge and opens notification dropdown
 */

import { useState, useRef, useEffect } from 'react';
import { Box, Portal } from '@chakra-ui/react';
import { Bell } from 'lucide-react';
import { useUnreadNotificationCount } from '@/hooks/useNotifications';
import NotificationFeed from './NotificationFeed';

export default function NotificationBell() {
  const [isOpen, setIsOpen] = useState(false);
  const bellRef = useRef<HTMLDivElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const { data } = useUnreadNotificationCount();
  const unreadCount = data?.unreadCount || 0;

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node) &&
        bellRef.current &&
        !bellRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  return (
    <>
      <Box
        ref={bellRef}
        as="button"
        position="relative"
        p={2}
        color="#c4b8aa"
        borderRadius="xl"
        bg="rgba(255, 255, 255, 0.05)"
        border="1px solid rgba(255, 255, 255, 0.08)"
        transition="all 0.2s"
        _hover={{ bg: 'rgba(255, 255, 255, 0.08)', borderColor: 'rgba(255, 255, 255, 0.15)' }}
        onClick={() => setIsOpen(!isOpen)}
      >
        <Bell size={20} />
        {unreadCount > 0 && (
          <Box
            position="absolute"
            top="-2px"
            right="-2px"
            minW="18px"
            h="18px"
            borderRadius="full"
            bg="var(--church-primary)"
            display="flex"
            alignItems="center"
            justifyContent="center"
            fontSize="10px"
            fontWeight="700"
            color="white"
            px={1}
          >
            {unreadCount > 99 ? '99+' : unreadCount}
          </Box>
        )}
      </Box>

      {isOpen && (
        <Portal>
          <Box
            ref={dropdownRef}
            position="fixed"
            top="calc(var(--safe-area-top) + 60px)"
            right="16px"
            w="320px"
            maxW="calc(100vw - 32px)"
            bg="#1a1a1f"
            borderRadius="xl"
            border="1px solid rgba(255, 255, 255, 0.1)"
            boxShadow="0 8px 32px rgba(0, 0, 0, 0.4)"
            overflow="hidden"
            zIndex={1000}
          >
            <NotificationFeed onClose={() => setIsOpen(false)} />
          </Box>
        </Portal>
      )}
    </>
  );
}


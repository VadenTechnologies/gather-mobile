/**
 * App Layout Component
 * Wraps authenticated pages with floating bottom navigation
 */

import { Box } from '@chakra-ui/react';
import { Outlet } from 'react-router-dom';
import BottomNav from './BottomNav';
import PrayerRequestPanel from './PrayerRequestPanel';
import { usePushNotifications } from '@/hooks/usePushNotifications';
import { usePrayerStore } from '@/store/prayerStore';

export default function AppLayout() {
  // Initialize push notifications for authenticated users
  usePushNotifications();

  const { isPrayerPanelOpen, closePrayerPanel } = usePrayerStore();

  return (
    <Box minH="100vh" bg="bg.canvas" pb="100px">
      <Outlet />
      <BottomNav />
      <PrayerRequestPanel isOpen={isPrayerPanelOpen} onClose={closePrayerPanel} />
    </Box>
  );
}


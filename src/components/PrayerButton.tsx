/**
 * Prayer Button Component
 * Hand/prayer icon button for page headers to open prayer request panel
 */

import { Box } from '@chakra-ui/react';
import { HandHeart } from 'lucide-react';
import { usePrayerStore } from '@/store/prayerStore';

interface PrayerButtonProps {
  size?: number;
}

export default function PrayerButton({ size = 18 }: PrayerButtonProps) {
  const { openPrayerPanel } = usePrayerStore();

  return (
    <Box
      as="button"
      p={2}
      color="rgba(255, 255, 255, 0.5)"
      borderRadius="lg"
      transition="all 0.2s"
      _hover={{ color: 'var(--church-primary)', bg: 'rgba(255, 255, 255, 0.05)' }}
      onClick={openPrayerPanel}
      aria-label="Prayer Request"
    >
      <HandHeart size={size} />
    </Box>
  );
}


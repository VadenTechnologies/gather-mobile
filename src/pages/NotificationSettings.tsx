/**
 * Notification Settings Page
 * Toggle push/email notifications and individual topic preferences
 */

import { useState, useEffect } from 'react';
import { Box, VStack, HStack, Text, Spinner, Switch } from '@chakra-ui/react';
import { ChevronLeft, Bell, Mail, MessageSquare, Users, Heart, Radio, Megaphone } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import Parse from 'parse';

interface NotificationPreferences {
  pushEnabled: boolean;
  emailEnabled: boolean;
  quietHours: {
    enabled: boolean;
    start: string;
    end: string;
    timezone: string;
  } | null;
  topics: {
    churchPosts: boolean;
    groupPosts: boolean;
    groupMentions: boolean;
    messages: boolean;
    prayerUpdates: boolean;
    liveStarted: boolean;
    adminAnnouncements: boolean;
  };
}

const DEFAULT_PREFS: NotificationPreferences = {
  pushEnabled: true,
  emailEnabled: false,
  quietHours: null,
  topics: {
    churchPosts: true,
    groupPosts: true,
    groupMentions: true,
    messages: true,
    prayerUpdates: true,
    liveStarted: true,
    adminAnnouncements: true,
  },
};

export default function NotificationSettings() {
  const { church } = useAuthStore();
  const navigate = useNavigate();
  
  const [prefs, setPrefs] = useState<NotificationPreferences>(DEFAULT_PREFS);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  // Load preferences
  useEffect(() => {
    const loadPrefs = async () => {
      if (!church?.id) return;
      try {
        const result = await Parse.Cloud.run('getNotificationPreferences', {
          churchId: church.id,
        });
        if (result.preferences) {
          setPrefs({
            ...DEFAULT_PREFS,
            ...result.preferences,
            topics: { ...DEFAULT_PREFS.topics, ...result.preferences.topics },
          });
        }
      } catch (error) {
        console.error('Failed to load notification preferences:', error);
      } finally {
        setIsLoading(false);
      }
    };
    loadPrefs();
  }, [church?.id]);

  // Save preferences
  const savePrefs = async (newPrefs: NotificationPreferences) => {
    if (!church?.id) return;
    setIsSaving(true);
    try {
      await Parse.Cloud.run('updateNotificationPreferences', {
        churchId: church.id,
        pushEnabled: newPrefs.pushEnabled,
        emailEnabled: newPrefs.emailEnabled,
        quietHours: newPrefs.quietHours,
        topics: newPrefs.topics,
      });
    } catch (error) {
      console.error('Failed to save notification preferences:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const updatePref = (key: keyof NotificationPreferences, value: any) => {
    const newPrefs = { ...prefs, [key]: value };
    setPrefs(newPrefs);
    savePrefs(newPrefs);
  };

  const updateTopic = (key: keyof NotificationPreferences['topics'], value: boolean) => {
    const newPrefs = { ...prefs, topics: { ...prefs.topics, [key]: value } };
    setPrefs(newPrefs);
    savePrefs(newPrefs);
  };

  if (isLoading) {
    return (
      <Box minH="100vh" bg="#0c0a0f" display="flex" alignItems="center" justifyContent="center">
        <VStack gap={4}>
          <Spinner size="lg" color="var(--church-primary)" />
          <Text color="rgba(255, 255, 255, 0.5)" fontSize="sm">Loading preferences...</Text>
        </VStack>
      </Box>
    );
  }

  return (
    <Box minH="100vh" bg="#0c0a0f" position="relative" overflow="hidden">
      {/* Header */}
      <Box pt={14} px={4} pb={3}>
        <HStack justify="space-between" mb={4}>
          <Box
            as="button"
            p={2}
            ml={-2}
            color="rgba(255, 255, 255, 0.6)"
            onClick={() => navigate('/profile/settings')}
          >
            <ChevronLeft size={24} />
          </Box>
          <HStack gap={2}>
            <Text fontSize="lg" fontWeight="600" color="#f5f0eb">
              Notifications
            </Text>
            {isSaving && <Spinner size="xs" color="var(--church-primary)" />}
          </HStack>
          <Box w="40px" />
        </HStack>
      </Box>

      {/* Content */}
      <VStack px={4} gap={6} align="stretch">
        {/* Main Toggles */}
        <VStack gap={2} align="stretch">
          <Text fontSize="xs" color="rgba(255, 255, 255, 0.4)" fontWeight="600" textTransform="uppercase" px={1} mb={1}>
            Channels
          </Text>
          <ToggleItem
            icon={Bell}
            label="Push Notifications"
            description="Receive notifications on your device"
            checked={prefs.pushEnabled}
            onChange={(v) => updatePref('pushEnabled', v)}
          />
          <ToggleItem
            icon={Mail}
            label="Email Notifications"
            description="Receive important updates via email"
            checked={prefs.emailEnabled}
            onChange={(v) => updatePref('emailEnabled', v)}
          />
        </VStack>

        {/* Topic Toggles */}
        <VStack gap={2} align="stretch">
          <Text fontSize="xs" color="rgba(255, 255, 255, 0.4)" fontWeight="600" textTransform="uppercase" px={1} mb={1}>
            Notification Types
          </Text>
          <ToggleItem
            icon={Megaphone}
            label="Church Posts"
            description="Updates and announcements from your church"
            checked={prefs.topics.churchPosts}
            onChange={(v) => updateTopic('churchPosts', v)}
          />
          <ToggleItem
            icon={Users}
            label="Group Posts"
            description="New posts in groups you've joined"
            checked={prefs.topics.groupPosts}
            onChange={(v) => updateTopic('groupPosts', v)}
          />
          <ToggleItem
            icon={MessageSquare}
            label="Messages"
            description="Direct messages and conversations"
            checked={prefs.topics.messages}
            onChange={(v) => updateTopic('messages', v)}
          />
          <ToggleItem
            icon={Heart}
            label="Prayer Updates"
            description="Updates on prayer requests"
            checked={prefs.topics.prayerUpdates}
            onChange={(v) => updateTopic('prayerUpdates', v)}
          />
          <ToggleItem
            icon={Radio}
            label="Live Events"
            description="When your church goes live"
            checked={prefs.topics.liveStarted}
            onChange={(v) => updateTopic('liveStarted', v)}
          />
          <ToggleItem
            icon={Bell}
            label="Admin Announcements"
            description="Important announcements from church leadership"
            checked={prefs.topics.adminAnnouncements}
            onChange={(v) => updateTopic('adminAnnouncements', v)}
          />
        </VStack>
      </VStack>
    </Box>
  );
}

interface ToggleItemProps {
  icon: React.ComponentType<{ size?: number; color?: string }>;
  label: string;
  description: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}

function ToggleItem({ icon: Icon, label, description, checked, onChange }: ToggleItemProps) {
  return (
    <HStack
      p={4}
      bg="rgba(255, 255, 255, 0.03)"
      borderRadius="xl"
      border="1px solid rgba(255, 255, 255, 0.06)"
      gap={3}
    >
      <Box
        p={2}
        borderRadius="lg"
        bg="rgba(255, 255, 255, 0.05)"
        flexShrink={0}
      >
        <Icon size={20} color="rgba(255, 255, 255, 0.6)" />
      </Box>
      <VStack align="start" gap={0} flex={1}>
        <Text fontSize="sm" fontWeight="500" color="#f5f0eb">
          {label}
        </Text>
        <Text fontSize="xs" color="rgba(255, 255, 255, 0.4)">
          {description}
        </Text>
      </VStack>
      <Switch.Root
        checked={checked}
        onCheckedChange={(e) => onChange(e.checked)}
      >
        <Switch.HiddenInput />
        <Switch.Control
          bg={checked ? 'var(--church-primary)' : 'rgba(255, 255, 255, 0.1)'}
          borderRadius="full"
          w="44px"
          h="24px"
          transition="all 0.2s"
        >
          <Switch.Thumb
            bg="white"
            borderRadius="full"
            w="20px"
            h="20px"
            transition="all 0.2s"
          />
        </Switch.Control>
      </Switch.Root>
    </HStack>
  );
}


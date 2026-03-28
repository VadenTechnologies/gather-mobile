/**
 * Group Settings Page
 * Allows group leaders to configure group settings
 */

import { Box, VStack, HStack, Text, Spinner, Input, Textarea } from '@chakra-ui/react';
import { ChevronLeft, Settings, Globe, Lock, UserPlus, MessageSquare, Calendar, Bell, ChevronDown, Check } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useGroupSettings, useUpdateGroupSettings, type GroupSettings as GroupSettingsType } from '@/hooks/useGroups';

const ACCESS_LEVEL_OPTIONS = [
  { value: 'open' as const, label: 'Open', description: 'Anyone can join this group', icon: Globe },
  { value: 'approval' as const, label: 'Requires Approval', description: 'Leaders must approve join requests', icon: UserPlus },
  { value: 'invite' as const, label: 'Invite Only', description: 'Only invited members can join', icon: Lock },
];

export default function GroupSettings() {
  const navigate = useNavigate();
  const { groupId } = useParams();
  const { data: settings, isLoading, error } = useGroupSettings(groupId || '');
  const updateSettings = useUpdateGroupSettings();

  // Local state for editable fields
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [hasChanges, setHasChanges] = useState(false);

  // Sync settings to local state when loaded
  useEffect(() => {
    if (settings) {
      setName(settings.name);
      setDescription(settings.description);
    }
  }, [settings]);

  // Track changes
  useEffect(() => {
    if (settings) {
      setHasChanges(name !== settings.name || description !== settings.description);
    }
  }, [name, description, settings]);

  const handleSaveBasicInfo = async () => {
    if (!groupId || !hasChanges) return;
    try {
      await updateSettings.mutateAsync({ groupId, name, description });
      setHasChanges(false);
    } catch (err) {
      console.error('Failed to save basic info:', err);
    }
  };

  const handleToggle = async (key: keyof GroupSettingsType, value: boolean) => {
    if (!groupId) return;
    try {
      await updateSettings.mutateAsync({ groupId, [key]: value });
    } catch (err) {
      console.error('Failed to update setting:', err);
    }
  };

  const handleAccessLevelChange = async (value: 'open' | 'approval' | 'invite') => {
    if (!groupId) return;
    try {
      await updateSettings.mutateAsync({ groupId, accessLevel: value });
    } catch (err) {
      console.error('Failed to update access level:', err);
    }
  };

  if (error) {
    return (
      <Box minH="100vh" bg="#0c0a0f" pt={14} px={4}>
        <HStack justify="space-between" mb={6}>
          <Box as="button" p={2} ml={-2} color="rgba(255, 255, 255, 0.6)" onClick={() => navigate(-1)}>
            <ChevronLeft size={24} />
          </Box>
          <Text fontSize="lg" fontWeight="600" color="#f5f0eb">Group Settings</Text>
          <Box w="40px" />
        </HStack>
        <VStack py={12} gap={3}>
          <Lock size={40} color="rgba(255, 255, 255, 0.3)" />
          <Text color="rgba(255, 255, 255, 0.5)" textAlign="center">
            Only group leaders can access settings
          </Text>
        </VStack>
      </Box>
    );
  }

  return (
    <Box minH="100vh" bg="#0c0a0f" position="relative" overflow="hidden" pb={20}>
      {/* Ambient glow */}
      <Box
        position="absolute"
        top="-15%"
        left="-10%"
        width="60%"
        height="40%"
        background="radial-gradient(ellipse at center, var(--church-primary) 0%, transparent 60%)"
        opacity={0.08}
        pointerEvents="none"
        filter="blur(40px)"
      />

      {/* Header */}
      <Box pt={14} px={4} pb={3}>
        <HStack justify="space-between" mb={4}>
          <Box as="button" p={2} ml={-2} color="rgba(255, 255, 255, 0.6)" onClick={() => navigate(-1)}>
            <ChevronLeft size={24} />
          </Box>
          <Text fontSize="lg" fontWeight="600" color="#f5f0eb">Group Settings</Text>
          <Box w="40px" />
        </HStack>
      </Box>

      {/* Content */}
      <VStack px={4} gap={4} align="stretch">
        {isLoading ? (
          <VStack py={12}>
            <Spinner size="md" color="var(--church-primary)" />
          </VStack>
        ) : settings ? (
          <>
            {/* Header Card */}
            <Box p={4} bg="rgba(255, 255, 255, 0.03)" borderRadius="xl" border="1px solid rgba(255, 255, 255, 0.06)">
              <HStack gap={3}>
                <Box p={2} borderRadius="full" bg="linear-gradient(135deg, var(--church-primary) 0%, var(--church-accent) 100%)">
                  <Settings size={18} color="white" />
                </Box>
                <VStack align="start" gap={0}>
                  <Text fontSize="md" fontWeight="600" color="#f5f0eb">Group Configuration</Text>
                  <Text fontSize="xs" color="rgba(255, 255, 255, 0.4)">Customize how your group works</Text>
                </VStack>
              </HStack>
            </Box>

            {/* Basic Info Section */}
            <SectionHeader title="Basic Information" />
            <Box p={4} bg="rgba(255, 255, 255, 0.03)" borderRadius="xl" border="1px solid rgba(255, 255, 255, 0.06)">
              <VStack gap={4} align="stretch">
                <Box>
                  <Text fontSize="xs" color="rgba(255, 255, 255, 0.5)" mb={2}>Group Name</Text>
                  <Input value={name} onChange={(e) => setName(e.target.value)} bg="rgba(255, 255, 255, 0.05)" border="1px solid rgba(255, 255, 255, 0.1)" color="#f5f0eb" p={3} _placeholder={{ color: 'rgba(255, 255, 255, 0.3)' }} />
                </Box>
                <Box>
                  <Text fontSize="xs" color="rgba(255, 255, 255, 0.5)" mb={2}>Description</Text>
                  <Textarea value={description} onChange={(e) => setDescription(e.target.value)} bg="rgba(255, 255, 255, 0.05)" border="1px solid rgba(255, 255, 255, 0.1)" color="#f5f0eb" rows={3} p={3} _placeholder={{ color: 'rgba(255, 255, 255, 0.3)' }} />
                </Box>
                {hasChanges && (
                  <Box as="button" py={2} px={4} bg="var(--church-primary)" borderRadius="lg" color="white" fontWeight="600" fontSize="sm" onClick={handleSaveBasicInfo} opacity={updateSettings.isPending ? 0.6 : 1} pointerEvents={updateSettings.isPending ? 'none' : 'auto'}>
                    {updateSettings.isPending ? 'Saving...' : 'Save Changes'}
                  </Box>
                )}
              </VStack>
            </Box>

            {/* Access Level Section */}
            <SectionHeader title="Access Level" />
            <AccessLevelPicker
              value={settings.accessLevel}
              onChange={handleAccessLevelChange}
              isUpdating={updateSettings.isPending}
            />

            {/* Permissions Section */}
            <SectionHeader title="Member Permissions" />
            <ToggleSetting
              icon={<MessageSquare size={18} />}
              title="Allow Member Posts"
              description="Members can create posts in the group"
              value={settings.allowMemberPosts}
              onChange={(v) => handleToggle('allowMemberPosts', v)}
              isUpdating={updateSettings.isPending}
            />
            <ToggleSetting
              icon={<Calendar size={18} />}
              title="Allow Member Events"
              description="Members can create events in the group"
              value={settings.allowMemberEvents}
              onChange={(v) => handleToggle('allowMemberEvents', v)}
              isUpdating={updateSettings.isPending}
            />

            {/* Notifications Section */}
            <SectionHeader title="Leader Notifications" />
            <ToggleSetting
              icon={<Bell size={18} />}
              title="New Post Notifications"
              description="Notify leaders when members post"
              value={settings.notifyOnNewPost}
              onChange={(v) => handleToggle('notifyOnNewPost', v)}
              isUpdating={updateSettings.isPending}
            />
            <ToggleSetting
              icon={<Bell size={18} />}
              title="New Event Notifications"
              description="Notify leaders when events are created"
              value={settings.notifyOnNewEvent}
              onChange={(v) => handleToggle('notifyOnNewEvent', v)}
              isUpdating={updateSettings.isPending}
            />
            <ToggleSetting
              icon={<Bell size={18} />}
              title="New Member Notifications"
              description="Notify leaders when someone joins"
              value={settings.notifyOnNewMember}
              onChange={(v) => handleToggle('notifyOnNewMember', v)}
              isUpdating={updateSettings.isPending}
            />
          </>
        ) : null}
      </VStack>
    </Box>
  );
}

function SectionHeader({ title }: { title: string }) {
  return (
    <Text fontSize="xs" fontWeight="600" color="rgba(255, 255, 255, 0.5)" textTransform="uppercase" letterSpacing="wider" mt={4}>
      {title}
    </Text>
  );
}

interface ToggleSettingProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  value: boolean;
  onChange: (value: boolean) => void;
  isUpdating: boolean;
}

function ToggleSetting({ icon, title, description, value, onChange, isUpdating }: ToggleSettingProps) {
  return (
    <Box
      as="button"
      w="100%"
      p={4}
      bg="rgba(255, 255, 255, 0.03)"
      borderRadius="xl"
      border="1px solid rgba(255, 255, 255, 0.06)"
      onClick={() => !isUpdating && onChange(!value)}
      opacity={isUpdating ? 0.7 : 1}
      cursor={isUpdating ? 'wait' : 'pointer'}
      transition="all 0.2s"
      _hover={{ bg: 'rgba(255, 255, 255, 0.05)' }}
    >
      <HStack justify="space-between">
        <HStack gap={3}>
          <Box color="var(--church-primary)">{icon}</Box>
          <VStack align="start" gap={0}>
            <Text fontSize="sm" fontWeight="500" color="#f5f0eb">{title}</Text>
            <Text fontSize="xs" color="rgba(255, 255, 255, 0.4)">{description}</Text>
          </VStack>
        </HStack>
        {/* Toggle Switch */}
        <Box
          w="44px"
          h="26px"
          borderRadius="full"
          bg={value ? 'var(--church-primary)' : 'rgba(255, 255, 255, 0.15)'}
          position="relative"
          transition="background 0.2s"
        >
          <Box
            position="absolute"
            top="3px"
            left={value ? '21px' : '3px'}
            w="20px"
            h="20px"
            borderRadius="full"
            bg="white"
            transition="left 0.2s"
            boxShadow="0 2px 4px rgba(0,0,0,0.2)"
          />
        </Box>
      </HStack>
    </Box>
  );
}

interface AccessLevelPickerProps {
  value: 'open' | 'approval' | 'invite';
  onChange: (value: 'open' | 'approval' | 'invite') => void;
  isUpdating: boolean;
}

function AccessLevelPicker({ value, onChange, isUpdating }: AccessLevelPickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const selected = ACCESS_LEVEL_OPTIONS.find(o => o.value === value) || ACCESS_LEVEL_OPTIONS[0];
  const Icon = selected.icon;

  return (
    <Box position="relative">
      <Box
        as="button"
        w="100%"
        p={4}
        bg="rgba(255, 255, 255, 0.03)"
        borderRadius="xl"
        border="1px solid rgba(255, 255, 255, 0.06)"
        onClick={() => setIsOpen(!isOpen)}
        opacity={isUpdating ? 0.7 : 1}
      >
        <HStack justify="space-between">
          <HStack gap={3}>
            <Box color="var(--church-primary)"><Icon size={18} /></Box>
            <VStack align="start" gap={0}>
              <Text fontSize="sm" fontWeight="500" color="#f5f0eb">{selected.label}</Text>
              <Text fontSize="xs" color="rgba(255, 255, 255, 0.4)">{selected.description}</Text>
            </VStack>
          </HStack>
          <ChevronDown size={18} color="rgba(255, 255, 255, 0.4)" style={{ transform: isOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
        </HStack>
      </Box>

      {isOpen && (
        <Box
          position="absolute"
          top="100%"
          left={0}
          right={0}
          mt={2}
          bg="#1a1a1a"
          borderRadius="xl"
          border="1px solid rgba(255, 255, 255, 0.1)"
          overflow="hidden"
          zIndex={10}
          boxShadow="0 10px 40px rgba(0,0,0,0.5)"
        >
          {ACCESS_LEVEL_OPTIONS.map((option) => {
            const OptionIcon = option.icon;
            return (
              <Box
                key={option.value}
                as="button"
                w="100%"
                p={4}
                bg={option.value === value ? 'rgba(255, 255, 255, 0.05)' : 'transparent'}
                _hover={{ bg: 'rgba(255, 255, 255, 0.08)' }}
                onClick={() => { onChange(option.value); setIsOpen(false); }}
              >
                <HStack justify="space-between">
                  <HStack gap={3}>
                    <Box color="var(--church-primary)"><OptionIcon size={18} /></Box>
                    <VStack align="start" gap={0}>
                      <Text fontSize="sm" fontWeight="500" color="#f5f0eb">{option.label}</Text>
                      <Text fontSize="xs" color="rgba(255, 255, 255, 0.4)">{option.description}</Text>
                    </VStack>
                  </HStack>
                  {option.value === value && <Check size={18} color="var(--church-primary)" />}
                </HStack>
              </Box>
            );
          })}
        </Box>
      )}
    </Box>
  );
}


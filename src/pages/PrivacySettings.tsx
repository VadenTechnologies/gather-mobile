/**
 * Privacy Settings Page
 * Control who can see your profile, message you, and view your content
 */

import { Box, VStack, HStack, Text, Spinner } from '@chakra-ui/react';
import { ChevronLeft, Shield, Eye, MessageCircle, Users, FileText, ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { usePrivacySettings, useUpdatePrivacySettings } from '@/hooks/useSocial';
import type { PrivacyVisibility, PrivacyWhoCanAccess } from '@/types';

const VISIBILITY_OPTIONS: { value: PrivacyVisibility; label: string; description: string }[] = [
  { value: 'public', label: 'Everyone', description: 'All church members can see' },
  { value: 'friends', label: 'Friends Only', description: 'Only your friends can see' },
  { value: 'family', label: 'Family Only', description: 'Only family members can see' },
  { value: 'private', label: 'Only Me', description: 'Hidden from everyone' },
];

const ACCESS_OPTIONS: { value: PrivacyWhoCanAccess; label: string; description: string }[] = [
  { value: 'everyone', label: 'Everyone', description: 'All church members' },
  { value: 'friends', label: 'Friends Only', description: 'Only your friends' },
  { value: 'family', label: 'Family Only', description: 'Only family members' },
  { value: 'none', label: 'No One', description: 'Disabled for everyone' },
];

export default function PrivacySettings() {
  const navigate = useNavigate();
  const { data: settings, isLoading } = usePrivacySettings();
  const updateSettings = useUpdatePrivacySettings();

  const handleUpdate = async (key: string, value: string) => {
    try {
      await updateSettings.mutateAsync({ [key]: value });
    } catch (error) {
      console.error('Failed to update privacy setting:', error);
    }
  };

  return (
    <Box minH="100vh" bg="#0c0a0f" position="relative" overflow="hidden">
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
          <Box
            as="button"
            p={2}
            ml={-2}
            color="rgba(255, 255, 255, 0.6)"
            onClick={() => navigate('/profile/settings')}
          >
            <ChevronLeft size={24} />
          </Box>
          <Text fontSize="lg" fontWeight="600" color="#f5f0eb">
            Privacy Settings
          </Text>
          <Box w="40px" />
        </HStack>
      </Box>

      {/* Content */}
      <VStack px={4} gap={4} align="stretch">
        {isLoading ? (
          <VStack py={12}>
            <Spinner size="md" color="var(--church-primary)" />
          </VStack>
        ) : (
          <>
            {/* Header Card */}
            <Box
              p={4}
              bg="rgba(255, 255, 255, 0.03)"
              borderRadius="xl"
              border="1px solid rgba(255, 255, 255, 0.06)"
            >
              <HStack gap={3}>
                <Box
                  p={2}
                  borderRadius="full"
                  bg="linear-gradient(135deg, var(--church-primary) 0%, var(--church-accent) 100%)"
                >
                  <Shield size={18} color="white" />
                </Box>
                <VStack align="start" gap={0}>
                  <Text fontSize="md" fontWeight="600" color="#f5f0eb">
                    Control Your Privacy
                  </Text>
                  <Text fontSize="xs" color="rgba(255, 255, 255, 0.4)">
                    Choose who can see your information
                  </Text>
                </VStack>
              </HStack>
            </Box>

            {/* Profile Visibility */}
            <PrivacyOption
              icon={<Eye size={18} />}
              title="Profile Visibility"
              description="Who can view your profile"
              value={settings?.profileVisibility || 'public'}
              options={VISIBILITY_OPTIONS}
              onChange={(value) => handleUpdate('profileVisibility', value)}
              isUpdating={updateSettings.isPending}
            />

            {/* Who Can Message */}
            <PrivacyOption
              icon={<MessageCircle size={18} />}
              title="Who Can Message Me"
              description="Who can send you direct messages"
              value={settings?.whoCanMessage || 'everyone'}
              options={ACCESS_OPTIONS}
              onChange={(value) => handleUpdate('whoCanMessage', value)}
              isUpdating={updateSettings.isPending}
            />

            {/* Who Can See Groups */}
            <PrivacyOption
              icon={<Users size={18} />}
              title="Group Membership"
              description="Who can see your group memberships"
              value={settings?.whoCanSeeGroups || 'everyone'}
              options={ACCESS_OPTIONS}
              onChange={(value) => handleUpdate('whoCanSeeGroups', value)}
              isUpdating={updateSettings.isPending}
            />

            {/* Who Can See Posts */}
            <PrivacyOption
              icon={<FileText size={18} />}
              title="Posts & Activity"
              description="Who can see your posts and activity"
              value={settings?.whoCanSeePosts || 'everyone'}
              options={ACCESS_OPTIONS}
              onChange={(value) => handleUpdate('whoCanSeePosts', value)}
              isUpdating={updateSettings.isPending}
            />
          </>
        )}
      </VStack>
    </Box>
  );
}

interface PrivacyOptionProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  value: string;
  options: { value: string; label: string; description: string }[];
  onChange: (value: string) => void;
  isUpdating: boolean;
}

function PrivacyOption({ icon, title, description, value, options, onChange, isUpdating }: PrivacyOptionProps) {
  const [isOpen, setIsOpen] = useState(false);
  const selectedOption = options.find(o => o.value === value) || options[0];

  return (
    <Box position="relative">
      <Box
        as="button"
        w="100%"
        p={4}
        bg="rgba(255, 255, 255, 0.03)"
        borderRadius="xl"
        border="1px solid rgba(255, 255, 255, 0.06)"
        display="flex"
        alignItems="center"
        gap={3}
        onClick={() => setIsOpen(!isOpen)}
        opacity={isUpdating ? 0.5 : 1}
        pointerEvents={isUpdating ? 'none' : 'auto'}
      >
        <Box p={2} borderRadius="lg" bg="rgba(255, 255, 255, 0.05)" color="rgba(255, 255, 255, 0.6)">
          {icon}
        </Box>
        <VStack align="start" gap={0} flex={1}>
          <Text fontSize="sm" fontWeight="500" color="#f5f0eb">
            {title}
          </Text>
          <Text fontSize="xs" color="rgba(255, 255, 255, 0.4)">
            {description}
          </Text>
        </VStack>
        <HStack gap={2}>
          <Text fontSize="xs" color="var(--church-primary)" fontWeight="500">
            {selectedOption.label}
          </Text>
          <ChevronDown
            size={16}
            color="rgba(255, 255, 255, 0.4)"
            style={{ transform: isOpen ? 'rotate(180deg)' : 'rotate(0)', transition: 'transform 0.2s' }}
          />
        </HStack>
      </Box>

      {isOpen && (
        <Box
          position="absolute"
          top="100%"
          left={0}
          right={0}
          mt={1}
          bg="#1a1a1a"
          borderRadius="xl"
          border="1px solid rgba(255, 255, 255, 0.1)"
          overflow="hidden"
          zIndex={10}
          boxShadow="0 10px 40px rgba(0, 0, 0, 0.5)"
        >
          {options.map((option) => (
            <Box
              key={option.value}
              as="button"
              w="100%"
              p={3}
              px={4}
              display="flex"
              alignItems="center"
              justifyContent="space-between"
              bg={option.value === value ? 'rgba(255, 255, 255, 0.05)' : 'transparent'}
              _hover={{ bg: 'rgba(255, 255, 255, 0.03)' }}
              onClick={() => {
                onChange(option.value);
                setIsOpen(false);
              }}
            >
              <VStack align="start" gap={0}>
                <Text fontSize="sm" fontWeight="500" color="#f5f0eb">
                  {option.label}
                </Text>
                <Text fontSize="xs" color="rgba(255, 255, 255, 0.4)">
                  {option.description}
                </Text>
              </VStack>
              {option.value === value && (
                <Box w={2} h={2} borderRadius="full" bg="var(--church-primary)" />
              )}
            </Box>
          ))}
        </Box>
      )}
    </Box>
  );
}

